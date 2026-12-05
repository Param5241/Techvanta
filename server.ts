import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { Request, Response } from 'express';
import { and, asc, desc, eq, isNotNull } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  contactEnquiries,
  mediaAssets,
  passwordResets,
  roles,
  services,
  technologies,
  users,
  websiteContent,
  websiteSettings,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  getAdminAllowlist,
  getEnvAdminConfig,
  hashPassword,
  hashResetToken,
  isAllowlistedAdminEmail,
  signSessionToken,
  verifyPassword,
  verifyTimingSafeString,
} from './src/lib/session.ts';
import { AuthRequest, requireAdmin, requireAuth } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', true);
app.use(express.json({ limit: '6mb' }));

// Security headers for iframe & API safety
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const VALID_ENQUIRY_STATUSES = new Set(['New', 'In Progress', 'Completed']);

function sanitizeUrl(value: unknown, allowRelative = true): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (allowRelative && trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? '' : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function csvSafeCell(val: string): string {
  const str = String(val ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function validateImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

// ==========================================
// PUBLIC WEBSITE API
// ==========================================

app.get('/api/site', async (_req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const [settingsRow] = await db.select().from(websiteSettings).limit(1);
    const contentRows = await db.select().from(websiteContent);
    const serviceRows = await db
      .select()
      .from(services)
      .where(eq(services.isVisible, true))
      .orderBy(asc(services.sortOrder), asc(services.id));
    const techRows = await db
      .select()
      .from(technologies)
      .where(eq(technologies.isVisible, true))
      .orderBy(asc(technologies.category), asc(technologies.sortOrder), asc(technologies.id));

    const contentMap: Record<string, typeof contentRows[number]> = {};
    for (const row of contentRows) {
      contentMap[row.sectionKey] = row;
    }

    return res.json({
      settings: settingsRow,
      content: contentMap,
      services: serviceRows,
      technologies: techRows,
    });
  } catch (err) {
    console.error('Failed to load site data:', err);
    return res.status(500).json({ error: 'Unable to load website data.' });
  }
});

app.get('/api/media/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }
    const [asset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id));
    if (!asset || !ALLOWED_IMAGE_MIME.has(asset.mimeType)) {
      return res.status(404).json({ error: 'Media asset not found.' });
    }
    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(buffer);
  } catch (err) {
    console.error('Failed to serve media:', err);
    return res.status(500).json({ error: 'Unable to load media.' });
  }
});

app.post('/api/enquiries', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const { name, email, phone, subject, message } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({ error: 'Please provide your full name (2–120 characters).' });
    }
    if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 180) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (cleanPhone.length < 7 || cleanPhone.length > 25) {
      return res.status(400).json({ error: 'Please provide a valid phone number.' });
    }
    if (cleanSubject.length < 3 || cleanSubject.length > 180) {
      return res.status(400).json({ error: 'Please enter a subject (3–180 characters).' });
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
      return res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
    }

    const [created] = await db
      .insert(contactEnquiries)
      .values({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
        status: 'New',
        adminNotes: '',
      })
      .returning({
        id: contactEnquiries.id,
        createdAt: contactEnquiries.createdAt,
      });

    return res.status(201).json({
      message: 'Thank you for contacting Techvanta Solutions. Our engineering team will respond shortly.',
      enquiryId: created.id,
      createdAt: created.createdAt,
    });
  } catch (err) {
    console.error('Failed to save enquiry:', err);
    return res.status(500).json({ error: 'Could not submit your enquiry. Please try again.' });
  }
});

// ==========================================
// AUTHENTICATION API
// ==========================================

app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const { name, email, password } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
    }
    if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 180) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    // Security safeguard: Public registration NEVER creates an administrator
    // and never allows claiming an allowlisted admin email without verified Google OAuth.
    if (isAllowlistedAdminEmail(cleanEmail)) {
      return res.status(403).json({
        error:
          'This email is reserved for verified administrator Google Sign-In. Please sign in with Google.',
      });
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, cleanEmail));
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const [userRole] = await db.select().from(roles).where(eq(roles.name, 'user'));
    if (!userRole) {
      return res.status(500).json({ error: 'User role configuration missing.' });
    }

    const uid = `local_${crypto.randomUUID()}`;
    const passwordHash = hashPassword(rawPassword);

    const [created] = await db
      .insert(users)
      .values({
        uid,
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        authProvider: 'email',
        roleId: userRole.id,
        role: 'user',
        isActive: true,
        lastLoginAt: new Date(),
      })
      .returning();

    const token = signSessionToken({
      userId: created.id,
      uid: created.uid,
      email: created.email,
    });

    return res.status(201).json({
      token,
      user: {
        id: created.id,
        uid: created.uid,
        name: created.name,
        email: created.email,
        role: 'user',
        authProvider: created.authProvider,
        isActive: created.isActive,
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

app.get('/api/auth/admin-bootstrap-status', async (_req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const envAdmin = getEnvAdminConfig();
    if (envAdmin) {
      return res.json({ needsSetup: false, envConfigured: true });
    }
    const existingPasswordAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, 'admin'), isNotNull(users.passwordHash)))
      .limit(1);
    return res.json({
      needsSetup: existingPasswordAdmins.length === 0,
      envConfigured: false,
    });
  } catch (err) {
    console.error('Bootstrap status error:', err);
    return res.status(500).json({ error: 'Unable to check setup status.' });
  }
});

app.post('/api/auth/admin-bootstrap', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    if (getEnvAdminConfig()) {
      return res.status(403).json({
        error: 'Administrator credentials are configured via server environment variables.',
      });
    }

    const existingPasswordAdmins = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, 'admin'), isNotNull(users.passwordHash)))
      .limit(1);
    if (existingPasswordAdmins.length > 0) {
      return res.status(403).json({
        error: 'An administrator password account has already been claimed.',
      });
    }

    const { name, email, password } = req.body ?? {};
    const cleanName = typeof name === 'string' && name.trim().length >= 2 ? name.trim() : 'Administrator';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 180) {
      return res.status(400).json({
        error: 'Please enter a valid single-@ email address (e.g. admin@technovasolutions.com).',
      });
    }
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    const [adminRole] = await db.select().from(roles).where(eq(roles.name, 'admin'));
    if (!adminRole) {
      return res.status(500).json({ error: 'Admin role configuration missing.' });
    }

    const passwordHash = hashPassword(rawPassword);
    const [existingByEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail));

    let adminUser;
    if (existingByEmail) {
      const [updated] = await db
        .update(users)
        .set({
          name: cleanName,
          passwordHash,
          authProvider: existingByEmail.authProvider === 'google' ? 'both' : 'email',
          role: 'admin',
          roleId: adminRole.id,
          isActive: true,
          lastLoginAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingByEmail.id))
        .returning();
      adminUser = updated;
    } else {
      const [inserted] = await db
        .insert(users)
        .values({
          uid: `admin_${crypto.randomUUID()}`,
          name: cleanName,
          email: cleanEmail,
          passwordHash,
          authProvider: 'email',
          role: 'admin',
          roleId: adminRole.id,
          isActive: true,
          lastLoginAt: new Date(),
        })
        .returning();
      adminUser = inserted;
    }

    const token = signSessionToken({
      userId: adminUser.id,
      uid: adminUser.uid,
      email: adminUser.email,
    });

    return res.status(201).json({
      token,
      user: {
        id: adminUser.id,
        uid: adminUser.uid,
        name: adminUser.name,
        email: adminUser.email,
        role: 'admin',
        authProvider: adminUser.authProvider,
        isActive: adminUser.isActive,
      },
    });
  } catch (err) {
    console.error('Admin bootstrap error:', err);
    return res.status(500).json({ error: 'Unable to configure administrator account.' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const { email, password } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!EMAIL_RE.test(cleanEmail) || !rawPassword) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    // 1. Check environment-configured admin override (takes precedence over DB fallback)
    const envAdmin = getEnvAdminConfig();
    if (
      envAdmin &&
      verifyTimingSafeString(cleanEmail, envAdmin.email) &&
      verifyTimingSafeString(rawPassword, envAdmin.password)
    ) {
      const [adminRole] = await db.select().from(roles).where(eq(roles.name, 'admin'));
      if (!adminRole) {
        return res.status(500).json({ error: 'Admin role configuration missing.' });
      }
      const [existingEnvAdmin] = await db
        .select()
        .from(users)
        .where(eq(users.email, cleanEmail));

      let adminRecord;
      if (existingEnvAdmin) {
        const [updated] = await db
          .update(users)
          .set({
            role: 'admin',
            roleId: adminRole.id,
            isActive: true,
            lastLoginAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, existingEnvAdmin.id))
          .returning();
        adminRecord = updated;
      } else {
        const [inserted] = await db
          .insert(users)
          .values({
            uid: `admin_env_${crypto.randomUUID()}`,
            name: 'Administrator',
            email: cleanEmail,
            authProvider: 'email',
            role: 'admin',
            roleId: adminRole.id,
            isActive: true,
            lastLoginAt: new Date(),
          })
          .returning();
        adminRecord = inserted;
      }

      const token = signSessionToken({
        userId: adminRecord.id,
        uid: adminRecord.uid,
        email: adminRecord.email,
      });

      return res.json({
        token,
        user: {
          id: adminRecord.id,
          uid: adminRecord.uid,
          name: adminRecord.name,
          email: adminRecord.email,
          role: 'admin',
          authProvider: adminRecord.authProvider,
          isActive: adminRecord.isActive,
        },
      });
    }

    const [found] = await db
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail));

    if (!found) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!found.isActive) {
      return res.status(403).json({
        error: 'Your account has been deactivated. Contact an administrator.',
      });
    }

    if (!found.passwordHash) {
      return res.status(401).json({
        error:
          'This account uses Google Sign-In. Please click "Continue with Google" to sign in.',
      });
    }

    if (!verifyPassword(rawPassword, found.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    await db
      .update(users)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, found.id));

    const token = signSessionToken({
      userId: found.id,
      uid: found.uid,
      email: found.email,
    });

    return res.json({
      token,
      user: {
        id: found.id,
        uid: found.uid,
        name: found.name,
        email: found.email,
        role: found.role === 'admin' ? 'admin' : 'user',
        authProvider: found.authProvider,
        isActive: found.isActive,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.post('/api/auth/google', requireAuth, async (req: AuthRequest, res: Response) => {
  return res.json({ user: req.authUser });
});

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
  return res.json({ user: req.authUser });
});

app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const { email } = req.body ?? {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const [found] = await db
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail));

    if (found && found.isActive) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashResetToken(rawToken);
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60);

      await db.insert(passwordResets).values({
        userId: found.id,
        tokenHash,
        status: 'pending',
        expiresAt,
      });
    }

    return res.json({
      message:
        'If an account is registered for that email address, a password reset request has been logged for administrator verification and delivery.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Could not process password reset request.' });
  }
});

app.patch('/api/auth/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const cleanName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({ error: 'Name must be between 2 and 100 characters.' });
    }

    const [updated] = await db
      .update(users)
      .set({ name: cleanName, updatedAt: new Date() })
      .where(eq(users.id, req.authUser!.id))
      .returning();

    return res.json({
      user: {
        id: updated.id,
        uid: updated.uid,
        name: updated.name,
        email: updated.email,
        role: updated.role === 'admin' ? 'admin' : 'user',
        authProvider: updated.authProvider,
        isActive: updated.isActive,
      },
    });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ error: 'Could not update profile.' });
  }
});

app.post('/api/auth/change-password', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body ?? {};
    const cleanNew = typeof newPassword === 'string' ? newPassword : '';
    if (cleanNew.length < 8 || cleanNew.length > 128) {
      return res.status(400).json({ error: 'New password must be 8–128 characters.' });
    }

    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, req.authUser!.id));
    if (!dbUser) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    if (dbUser.passwordHash) {
      const cleanCurrent = typeof currentPassword === 'string' ? currentPassword : '';
      if (!cleanCurrent || !verifyPassword(cleanCurrent, dbUser.passwordHash)) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }
    }

    const nextHash = hashPassword(cleanNew);
    const nextProvider = dbUser.authProvider === 'google' ? 'both' : dbUser.authProvider;

    await db
      .update(users)
      .set({
        passwordHash: nextHash,
        authProvider: nextProvider,
        updatedAt: new Date(),
      })
      .where(eq(users.id, dbUser.id));

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ error: 'Could not update password.' });
  }
});

// ==========================================
// ADMIN PROTECTED API (requireAuth + requireAdmin)
// ==========================================

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const allEnquiries = await db
      .select()
      .from(contactEnquiries)
      .orderBy(desc(contactEnquiries.createdAt));
    const allUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        authProvider: users.authProvider,
        isActive: users.isActive,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
    const allServices = await db.select().from(services);
    const allTech = await db.select().from(technologies);
    const pendingResets = await db
      .select()
      .from(passwordResets)
      .where(eq(passwordResets.status, 'pending'));

    return res.json({
      totalEnquiries: allEnquiries.length,
      newEnquiries: allEnquiries.filter((e) => e.status === 'New').length,
      inProgressEnquiries: allEnquiries.filter((e) => e.status === 'In Progress').length,
      completedEnquiries: allEnquiries.filter((e) => e.status === 'Completed').length,
      totalUsers: allUsers.length,
      activeUsers: allUsers.filter((u) => u.isActive).length,
      inactiveUsers: allUsers.filter((u) => !u.isActive).length,
      standardUsers: allUsers.filter((u) => u.role === 'user').length,
      adminUsers: allUsers.filter((u) => u.role === 'admin').length,
      googleUsers: allUsers.filter((u) => u.authProvider === 'google' || u.authProvider === 'both').length,
      emailUsers: allUsers.filter((u) => u.authProvider === 'email' || u.authProvider === 'both').length,
      totalServices: allServices.length,
      totalTechnologies: allTech.length,
      pendingPasswordResets: pendingResets.length,
      recentEnquiries: allEnquiries.slice(0, 5),
      recentUsers: allUsers.slice(0, 6),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ error: 'Unable to load admin overview.' });
  }
});

app.get('/api/admin/content', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db.select().from(websiteContent);
    return res.json({ sections: rows });
  } catch (err) {
    console.error('Admin get content error:', err);
    return res.status(500).json({ error: 'Unable to fetch website content.' });
  }
});

app.put('/api/admin/content/:sectionKey', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const sectionKey = String(req.params.sectionKey || '').trim();
    if (!sectionKey || !/^[a-z0-9_]+$/.test(sectionKey)) {
      return res.status(400).json({ error: 'Invalid section key.' });
    }

    const { title, subtitle, body, ctaLabel, ctaLink, imageUrl, extraData } = req.body ?? {};
    const safeImageUrl = sanitizeUrl(imageUrl, true);
    const safeCtaLink = sanitizeUrl(ctaLink, true);

    const payload = {
      title: typeof title === 'string' ? title.trim() : '',
      subtitle: typeof subtitle === 'string' ? subtitle.trim() : '',
      body: typeof body === 'string' ? body.trim() : '',
      ctaLabel: typeof ctaLabel === 'string' ? ctaLabel.trim() : '',
      ctaLink: safeCtaLink || '/contact',
      imageUrl: safeImageUrl,
      extraData:
        extraData && typeof extraData === 'object' && !Array.isArray(extraData)
          ? (extraData as Record<string, unknown>)
          : {},
      updatedAt: new Date(),
    };

    const [updated] = await db
      .insert(websiteContent)
      .values({ sectionKey, ...payload })
      .onConflictDoUpdate({
        target: websiteContent.sectionKey,
        set: payload,
      })
      .returning();

    return res.json({ section: updated });
  } catch (err) {
    console.error('Admin update content error:', err);
    return res.status(500).json({ error: 'Unable to update website section.' });
  }
});

app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const [settingsRow] = await db.select().from(websiteSettings).limit(1);
    return res.json({
      settings: settingsRow,
      allowlist: Array.from(getAdminAllowlist()),
    });
  } catch (err) {
    console.error('Admin get settings error:', err);
    return res.status(500).json({ error: 'Unable to load website settings.' });
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body ?? {};
    const [existing] = await db.select().from(websiteSettings).limit(1);
    if (!existing) {
      return res.status(404).json({ error: 'Settings record missing.' });
    }

    const contactEmail =
      typeof body.contactEmail === 'string' && EMAIL_RE.test(body.contactEmail.trim())
        ? body.contactEmail.trim()
        : existing.contactEmail;

    const [updated] = await db
      .update(websiteSettings)
      .set({
        companyName:
          typeof body.companyName === 'string' && body.companyName.trim()
            ? body.companyName.trim()
            : existing.companyName,
        tagline:
          typeof body.tagline === 'string' ? body.tagline.trim() : existing.tagline,
        logoUrl:
          sanitizeUrl(body.logoUrl, true) || existing.logoUrl,
        contactEmail,
        contactPhone:
          typeof body.contactPhone === 'string' ? body.contactPhone.trim() : existing.contactPhone,
        address:
          typeof body.address === 'string' ? body.address.trim() : existing.address,
        linkedinUrl:
          typeof body.linkedinUrl === 'string'
            ? sanitizeUrl(body.linkedinUrl, false)
            : existing.linkedinUrl,
        githubUrl:
          typeof body.githubUrl === 'string'
            ? sanitizeUrl(body.githubUrl, false)
            : existing.githubUrl,
        twitterUrl:
          typeof body.twitterUrl === 'string'
            ? sanitizeUrl(body.twitterUrl, false)
            : existing.twitterUrl,
        footerCopyright:
          typeof body.footerCopyright === 'string'
            ? body.footerCopyright.trim()
            : existing.footerCopyright,
        footerSummary:
          typeof body.footerSummary === 'string'
            ? body.footerSummary.trim()
            : existing.footerSummary,
        seoTitle:
          typeof body.seoTitle === 'string' && body.seoTitle.trim()
            ? body.seoTitle.trim()
            : existing.seoTitle,
        seoDescription:
          typeof body.seoDescription === 'string'
            ? body.seoDescription.trim()
            : existing.seoDescription,
        updatedAt: new Date(),
      })
      .where(eq(websiteSettings.id, existing.id))
      .returning();

    return res.json({ settings: updated });
  } catch (err) {
    console.error('Admin update settings error:', err);
    return res.status(500).json({ error: 'Unable to update website settings.' });
  }
});

// Services CRUD
app.get('/api/admin/services', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(services)
      .orderBy(asc(services.sortOrder), asc(services.id));
    return res.json({ services: rows });
  } catch (err) {
    console.error('Admin get services error:', err);
    return res.status(500).json({ error: 'Unable to fetch services.' });
  }
});

app.post('/api/admin/services', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { title, icon, shortDescription, fullDescription, deliverables, sortOrder, isVisible } =
      req.body ?? {};
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const cleanShort = typeof shortDescription === 'string' ? shortDescription.trim() : '';
    if (cleanTitle.length < 2 || cleanShort.length < 5) {
      return res.status(400).json({ error: 'Service title and short description are required.' });
    }

    const baseSlug = slugify(cleanTitle) || `service-${Date.now()}`;
    const existingSlug = await db
      .select({ id: services.id })
      .from(services)
      .where(eq(services.slug, baseSlug));
    const uniqueSlug = existingSlug.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const cleanDeliverables = Array.isArray(deliverables)
      ? deliverables.map((d) => String(d).trim()).filter(Boolean)
      : [];

    const [created] = await db
      .insert(services)
      .values({
        slug: uniqueSlug,
        title: cleanTitle,
        icon: typeof icon === 'string' && icon.trim() ? icon.trim() : 'Code2',
        shortDescription: cleanShort,
        fullDescription:
          typeof fullDescription === 'string' && fullDescription.trim()
            ? fullDescription.trim()
            : cleanShort,
        deliverables: cleanDeliverables,
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 99,
        isVisible: typeof isVisible === 'boolean' ? isVisible : true,
      })
      .returning();

    return res.status(201).json({ service: created });
  } catch (err) {
    console.error('Admin create service error:', err);
    return res.status(500).json({ error: 'Unable to create service.' });
  }
});

app.put('/api/admin/services/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid service ID.' });
    }

    const { title, icon, shortDescription, fullDescription, deliverables, sortOrder, isVisible } =
      req.body ?? {};
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const cleanShort = typeof shortDescription === 'string' ? shortDescription.trim() : '';
    if (cleanTitle.length < 2 || cleanShort.length < 5) {
      return res.status(400).json({ error: 'Service title and short description are required.' });
    }

    const cleanDeliverables = Array.isArray(deliverables)
      ? deliverables.map((d) => String(d).trim()).filter(Boolean)
      : [];

    const [updated] = await db
      .update(services)
      .set({
        title: cleanTitle,
        icon: typeof icon === 'string' && icon.trim() ? icon.trim() : 'Code2',
        shortDescription: cleanShort,
        fullDescription:
          typeof fullDescription === 'string' && fullDescription.trim()
            ? fullDescription.trim()
            : cleanShort,
        deliverables: cleanDeliverables,
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
        isVisible: typeof isVisible === 'boolean' ? isVisible : true,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    return res.json({ service: updated });
  } catch (err) {
    console.error('Admin update service error:', err);
    return res.status(500).json({ error: 'Unable to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid service ID.' });
    }
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, id))
      .returning({ id: services.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    return res.json({ deletedId: deleted.id });
  } catch (err) {
    console.error('Admin delete service error:', err);
    return res.status(500).json({ error: 'Unable to delete service.' });
  }
});

// Technologies CRUD
app.get('/api/admin/technologies', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(technologies)
      .orderBy(asc(technologies.category), asc(technologies.sortOrder), asc(technologies.id));
    return res.json({ technologies: rows });
  } catch (err) {
    console.error('Admin get technologies error:', err);
    return res.status(500).json({ error: 'Unable to fetch technologies.' });
  }
});

app.post('/api/admin/technologies', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { name, category, description, sortOrder, isVisible } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanCategory = typeof category === 'string' ? category.trim() : '';
    if (cleanName.length < 1 || cleanCategory.length < 2) {
      return res.status(400).json({ error: 'Technology name and category are required.' });
    }

    const [created] = await db
      .insert(technologies)
      .values({
        name: cleanName,
        category: cleanCategory,
        description: typeof description === 'string' ? description.trim() : '',
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 10,
        isVisible: typeof isVisible === 'boolean' ? isVisible : true,
      })
      .returning();

    return res.status(201).json({ technology: created });
  } catch (err) {
    console.error('Admin create technology error:', err);
    return res.status(500).json({ error: 'Unable to add technology.' });
  }
});

app.put('/api/admin/technologies/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid technology ID.' });
    }

    const { name, category, description, sortOrder, isVisible } = req.body ?? {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanCategory = typeof category === 'string' ? category.trim() : '';
    if (cleanName.length < 1 || cleanCategory.length < 2) {
      return res.status(400).json({ error: 'Technology name and category are required.' });
    }

    const [updated] = await db
      .update(technologies)
      .set({
        name: cleanName,
        category: cleanCategory,
        description: typeof description === 'string' ? description.trim() : '',
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
        isVisible: typeof isVisible === 'boolean' ? isVisible : true,
      })
      .where(eq(technologies.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Technology not found.' });
    }
    return res.json({ technology: updated });
  } catch (err) {
    console.error('Admin update technology error:', err);
    return res.status(500).json({ error: 'Unable to update technology.' });
  }
});

app.delete('/api/admin/technologies/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid technology ID.' });
    }
    const [deleted] = await db
      .delete(technologies)
      .where(eq(technologies.id, id))
      .returning({ id: technologies.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Technology not found.' });
    }
    return res.json({ deletedId: deleted.id });
  } catch (err) {
    console.error('Admin delete technology error:', err);
    return res.status(500).json({ error: 'Unable to delete technology.' });
  }
});

// Enquiries Management
app.get('/api/admin/enquiries', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(contactEnquiries)
      .orderBy(desc(contactEnquiries.createdAt));
    return res.json({ enquiries: rows });
  } catch (err) {
    console.error('Admin get enquiries error:', err);
    return res.status(500).json({ error: 'Unable to fetch enquiries.' });
  }
});

app.get('/api/admin/enquiries/export.csv', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(contactEnquiries)
      .orderBy(desc(contactEnquiries.createdAt));

    const headers = ['ID', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'Admin Notes', 'Created At'];
    const lines = [
      headers.map(csvSafeCell).join(','),
      ...rows.map((r) =>
        [
          String(r.id),
          r.name,
          r.email,
          r.phone,
          r.subject,
          r.message,
          r.status,
          r.adminNotes,
          r.createdAt ? new Date(r.createdAt).toISOString() : '',
        ]
          .map(csvSafeCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="techvanta-enquiries.csv"');
    return res.send(lines.join('\n'));
  } catch (err) {
    console.error('CSV export error:', err);
    return res.status(500).json({ error: 'Unable to export enquiries.' });
  }
});

app.patch('/api/admin/enquiries/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid enquiry ID.' });
    }

    const { status, adminNotes } = req.body ?? {};
    const updateData: Partial<typeof contactEnquiries.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof status === 'string') {
      if (!VALID_ENQUIRY_STATUSES.has(status)) {
        return res.status(400).json({ error: 'Status must be New, In Progress, or Completed.' });
      }
      updateData.status = status;
    }

    if (typeof adminNotes === 'string') {
      updateData.adminNotes = adminNotes.trim().slice(0, 2000);
    }

    const [updated] = await db
      .update(contactEnquiries)
      .set(updateData)
      .where(eq(contactEnquiries.id, id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    return res.json({ enquiry: updated });
  } catch (err) {
    console.error('Admin update enquiry error:', err);
    return res.status(500).json({ error: 'Unable to update enquiry.' });
  }
});

app.delete('/api/admin/enquiries/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid enquiry ID.' });
    }
    const [deleted] = await db
      .delete(contactEnquiries)
      .where(eq(contactEnquiries.id, id))
      .returning({ id: contactEnquiries.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    return res.json({ deletedId: deleted.id });
  } catch (err) {
    console.error('Admin delete enquiry error:', err);
    return res.status(500).json({ error: 'Unable to delete enquiry.' });
  }
});

// User Management
app.get('/api/admin/users', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        uid: users.uid,
        name: users.name,
        email: users.email,
        role: users.role,
        authProvider: users.authProvider,
        isActive: users.isActive,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));

    const pendingResets = await db
      .select({ userId: passwordResets.userId })
      .from(passwordResets)
      .where(eq(passwordResets.status, 'pending'));

    const pendingUserIds = new Set(pendingResets.map((r) => r.userId));

    return res.json({
      users: allUsers.map((u) => ({
        ...u,
        hasPendingReset: pendingUserIds.has(u.id),
      })),
    });
  } catch (err) {
    console.error('Admin get users error:', err);
    return res.status(500).json({ error: 'Unable to fetch users.' });
  }
});

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }

    const { role, isActive } = req.body ?? {};
    const [target] = await db.select().from(users).where(eq(users.id, id));
    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (target.id === req.authUser!.id) {
      if (role === 'user' || isActive === false) {
        return res.status(400).json({
          error: 'You cannot demote or deactivate your own active administrator account.',
        });
      }
    }

    const updates: Partial<typeof users.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (typeof isActive === 'boolean') {
      updates.isActive = isActive;
    }

    if (role === 'admin' || role === 'user') {
      const [roleRow] = await db.select().from(roles).where(eq(roles.name, role));
      if (!roleRow) {
        return res.status(500).json({ error: 'Role configuration missing.' });
      }
      updates.role = role;
      updates.roleId = roleRow.id;
    }

    const [updated] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        uid: users.uid,
        name: users.name,
        email: users.email,
        role: users.role,
        authProvider: users.authProvider,
        isActive: users.isActive,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      });

    return res.json({ user: updated });
  } catch (err) {
    console.error('Admin update user error:', err);
    return res.status(500).json({ error: 'Unable to update user account.' });
  }
});

app.post('/api/admin/users/:id/reset-password', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const cleanNew = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    if (cleanNew.length < 8 || cleanNew.length > 128) {
      return res.status(400).json({ error: 'Temporary password must be 8–128 characters.' });
    }

    const [target] = await db.select().from(users).where(eq(users.id, id));
    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }

    await db
      .update(users)
      .set({
        passwordHash: hashPassword(cleanNew),
        authProvider: target.authProvider === 'google' ? 'both' : target.authProvider,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));

    await db
      .update(passwordResets)
      .set({ status: 'used' })
      .where(eq(passwordResets.userId, id));

    return res.json({ message: 'User password updated and pending reset requests cleared.' });
  } catch (err) {
    console.error('Admin reset user password error:', err);
    return res.status(500).json({ error: 'Unable to reset user password.' });
  }
});

// Media Upload & Management
app.get('/api/admin/media', requireAuth, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await db
      .select({
        id: mediaAssets.id,
        filename: mediaAssets.filename,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        category: mediaAssets.category,
        createdAt: mediaAssets.createdAt,
      })
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt));

    return res.json({
      assets: rows.map((r) => ({
        ...r,
        url: `/api/media/${r.id}`,
      })),
    });
  } catch (err) {
    console.error('Admin get media error:', err);
    return res.status(500).json({ error: 'Unable to load media library.' });
  }
});

app.post('/api/admin/media', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { filename, mimeType, dataBase64, category } = req.body ?? {};
    const cleanFilename =
      typeof filename === 'string'
        ? filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120)
        : 'upload.png';
    const cleanMime = typeof mimeType === 'string' ? mimeType.trim().toLowerCase() : '';
    const cleanBase64 = typeof dataBase64 === 'string' ? dataBase64.replace(/^data:[^;]+;base64,/, '') : '';

    if (!ALLOWED_IMAGE_MIME.has(cleanMime)) {
      return res.status(400).json({ error: 'Only PNG, JPEG, and WebP images are permitted.' });
    }
    if (!cleanBase64) {
      return res.status(400).json({ error: 'Image payload is required.' });
    }

    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image size must be under 3 MB.' });
    }
    if (!validateImageSignature(buffer, cleanMime)) {
      return res.status(400).json({ error: 'File contents do not match the declared image format.' });
    }

    const [created] = await db
      .insert(mediaAssets)
      .values({
        filename: cleanFilename,
        mimeType: cleanMime,
        sizeBytes: buffer.length,
        dataBase64: buffer.toString('base64'),
        category: typeof category === 'string' && category.trim() ? category.trim() : 'website',
        uploadedBy: req.authUser!.id,
      })
      .returning({
        id: mediaAssets.id,
        filename: mediaAssets.filename,
        mimeType: mediaAssets.mimeType,
        sizeBytes: mediaAssets.sizeBytes,
        category: mediaAssets.category,
        createdAt: mediaAssets.createdAt,
      });

    return res.status(201).json({
      asset: {
        ...created,
        url: `/api/media/${created.id}`,
      },
    });
  } catch (err) {
    console.error('Admin media upload error:', err);
    return res.status(500).json({ error: 'Unable to upload image.' });
  }
});

app.delete('/api/admin/media/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid media ID.' });
    }
    const [deleted] = await db
      .delete(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .returning({ id: mediaAssets.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Media asset not found.' });
    }
    return res.json({ deletedId: deleted.id });
  } catch (err) {
    console.error('Admin media delete error:', err);
    return res.status(500).json({ error: 'Unable to delete media asset.' });
  }
});

// ==========================================
// VITE / STATIC SPA SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Techvanta Solutions server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
