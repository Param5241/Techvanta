import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, User } from 'lucide-react';
import { FuturisticAuthShell } from '../components/FuturisticAuthShell';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';

export function LoginPage() {
  const { user, loginWithEmail, loginWithGoogle, refreshUser } = useAuth();
  const { navigate } = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // First-run admin password setup when no ADMIN_PASSWORD env or claimed hash exists
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [setupName, setSetupName] = useState('Techvanta Administrator');
  const [setupEmail, setSetupEmail] = useState('admin@technovasolutions.com');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    fetch('/api/auth/admin-bootstrap-status')
      .then((r) => r.json())
      .then((d) => {
        if (d?.needsSetup) {
          setNeedsAdminSetup(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await loginWithEmail(email.trim(), password);
      navigate(signedIn.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleSubmitting(true);
    try {
      const signedIn = await loginWithGoogle();
      navigate(signedIn.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleAdminBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(setupEmail.trim())) {
      setError('Please enter a valid email address with a single @ symbol.');
      return;
    }
    if (setupPassword.length < 8) {
      setError('Administrator password must be at least 8 characters.');
      return;
    }

    setSetupSubmitting(true);
    try {
      const res = await fetch('/api/auth/admin-bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: setupName.trim(),
          email: setupEmail.trim(),
          password: setupPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not set up administrator account.');
      }
      const signedIn = await loginWithEmail(setupEmail.trim(), setupPassword);
      await refreshUser();
      navigate(signedIn.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Administrator setup failed.');
    } finally {
      setSetupSubmitting(false);
    }
  };

  return (
    <FuturisticAuthShell>
      <div className="space-y-6">
        {/* Segmented Auth Mode Switcher */}
        {!showAdminSetup && (
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#050C1C] border border-white/10">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="relative py-2 px-3 rounded-lg text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <motion.span
                layoutId="auth-mode-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-lg bg-blue-600"
              />
              <span className="relative z-10">Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="relative py-2 px-3 rounded-lg text-sm font-medium text-slate-300 hover:text-white whitespace-nowrap cursor-pointer transition-colors"
            >
              <span className="relative z-10">Create Account</span>
            </button>
          </div>
        )}

        {showAdminSetup && (
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-white tracking-tight">
              First-Time Admin Setup
            </h1>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {showAdminSetup ? (
          <form onSubmit={handleAdminBootstrap} className="space-y-4" noValidate>
            <div>
              <label htmlFor="setup-name" className="block text-sm font-medium text-slate-300 mb-1.5">
                Administrator Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="setup-name"
                  type="text"
                  required
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#050C1C] pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="setup-email" className="block text-sm font-medium text-slate-300 mb-1.5">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="setup-email"
                  type="email"
                  required
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  placeholder="admin@technovasolutions.com"
                  className="w-full rounded-lg border border-white/15 bg-[#050C1C] pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="setup-password" className="block text-sm font-medium text-slate-300 mb-1.5">
                Choose Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="setup-password"
                  type="password"
                  required
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full rounded-lg border border-white/15 bg-[#050C1C] pl-10 pr-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={setupSubmitting}
              whileTap={{ scale: 0.985 }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 py-2.5 px-4 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              {setupSubmitting ? 'Saving & Signing In...' : 'Set Admin Credentials & Sign In'}
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setShowAdminSetup(false);
              }}
              className="w-full text-center text-xs font-medium text-slate-400 hover:text-white cursor-pointer pt-1"
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <>
            <motion.button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleSubmitting || submitting}
              whileTap={{ scale: 0.985 }}
              className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white text-slate-950 hover:bg-slate-100 disabled:opacity-60 py-2.5 px-4 text-sm font-semibold transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              {googleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
            </motion.button>

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-white/10" />
              <span className="mx-3 text-xs text-slate-400">or sign in with email</span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-white/15 bg-[#050C1C] pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-slate-300">
                    Password
                  </label>
                  <a
                    href="/forgot-password"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/forgot-password');
                    }}
                    className="text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-white/15 bg-[#050C1C] pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={submitting || googleSubmitting}
                whileTap={{ scale: 0.985 }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 py-2.5 px-4 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                {submitting ? 'Authenticating...' : 'Enter Platform'}
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </form>

            {needsAdminSetup && (
              <div className="pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setShowAdminSetup(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-blue-500/30 bg-blue-600/10 hover:bg-blue-600/20 text-xs font-medium text-blue-300 cursor-pointer transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  First-Time Admin Setup (Claim Email & Password)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </FuturisticAuthShell>
  );
}
