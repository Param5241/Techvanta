import { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { roles, users } from '../db/schema.ts';
import { ensureSeeded } from '../db/seed.ts';
import { adminAuth } from '../lib/firebase-admin.ts';
import { isAllowlistedAdminEmail, verifySessionToken } from '../lib/session.ts';

export interface AuthenticatedUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  authProvider: string;
  isActive: boolean;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
}

async function getRoleIdByName(roleName: 'admin' | 'user'): Promise<number> {
  const [found] = await db.select().from(roles).where(eq(roles.name, roleName));
  if (found) return found.id;
  await ensureSeeded();
  const [afterSeed] = await db.select().from(roles).where(eq(roles.name, roleName));
  if (!afterSeed) {
    throw new Error(`Role "${roleName}" missing from user_roles table.`);
  }
  return afterSeed.id;
}

export async function syncFirebaseUser(params: {
  uid: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}) {
  await ensureSeeded();
  const normalizedEmail = params.email.trim().toLowerCase();
  const isVerifiedAdmin = params.emailVerified && isAllowlistedAdminEmail(normalizedEmail);
  const targetRole: 'admin' | 'user' = isVerifiedAdmin ? 'admin' : 'user';

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail));

  if (existing) {
    const resolvedRole: 'admin' | 'user' =
      existing.role === 'admin' || isVerifiedAdmin ? 'admin' : 'user';
    const roleId = await getRoleIdByName(resolvedRole);
    const nextProvider =
      existing.authProvider === 'email' ? 'both' : existing.authProvider;
    const [updated] = await db
      .update(users)
      .set({
        uid: params.uid,
        name: existing.name || params.name || normalizedEmail.split('@')[0],
        role: resolvedRole,
        roleId,
        authProvider: nextProvider,
        lastLoginAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing.id))
      .returning();
    return updated;
  }

  const roleId = await getRoleIdByName(targetRole);
  const [created] = await db
    .insert(users)
    .values({
      uid: params.uid,
      email: normalizedEmail,
      name: params.name?.trim() || normalizedEmail.split('@')[0],
      authProvider: 'google',
      role: targetRole,
      roleId,
      isActive: true,
      lastLoginAt: new Date(),
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email: normalizedEmail,
        lastLoginAt: new Date(),
        updatedAt: new Date(),
      },
    })
    .returning();

  return created;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    await ensureSeeded();
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    // 1. Check custom HMAC session token
    const session = verifySessionToken(token);
    if (session) {
      const [dbUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.userId));
      if (!dbUser) {
        return res.status(401).json({ error: 'Session account no longer exists.' });
      }
      if (!dbUser.isActive) {
        return res.status(403).json({
          error: 'This account has been deactivated. Contact an administrator.',
        });
      }
      req.authUser = {
        id: dbUser.id,
        uid: dbUser.uid,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role === 'admin' ? 'admin' : 'user',
        authProvider: dbUser.authProvider,
        isActive: dbUser.isActive,
      };
      return next();
    }

    // 2. Otherwise verify Firebase ID token
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email) {
      return res.status(401).json({ error: 'Verified email address required.' });
    }

    const synced = await syncFirebaseUser({
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: Boolean(decoded.email_verified),
      name: decoded.name,
    });

    if (!synced.isActive) {
      return res.status(403).json({
        error: 'This account has been deactivated. Contact an administrator.',
      });
    }

    req.authUser = {
      id: synced.id,
      uid: synced.uid,
      name: synced.name,
      email: synced.email,
      role: synced.role === 'admin' ? 'admin' : 'user',
      authProvider: synced.authProvider,
      isActive: synced.isActive,
    };
    return next();
  } catch (err) {
    console.error('Authentication error:', err);
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.authUser) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.authUser.role !== 'admin') {
    return res.status(403).json({
      error: 'Administrator access required. Standard user accounts cannot access this resource.',
    });
  }
  return next();
};
