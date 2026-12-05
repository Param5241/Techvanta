import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, LogOut, Save, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';
import { useSite } from '../../context/SiteContext';
import type { AdminUserItem, UserRole, WebsiteSettingsData } from '../../types/site';

interface AdminUsersSettingsProps {
  onChanged: () => void;
}

export function AdminUsersSettings({ onChanged }: AdminUsersSettingsProps) {
  const { user: currentUser, authFetch, refreshUser, logout } = useAuth();
  const { refreshSite } = useSite();
  const { navigate } = useRouter();

  const [subTab, setSubTab] = useState<'users' | 'settings' | 'security'>('users');
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [settings, setSettings] = useState<WebsiteSettingsData | null>(null);
  const [allowlist, setAllowlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // User Password Reset Modal
  const [resetTarget, setResetTarget] = useState<AdminUserItem | null>(null);
  const [tempPassword, setTempPassword] = useState('');

  // Admin Profile & Password
  const [adminName, setAdminName] = useState(currentUser?.name || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [uRes, sRes] = await Promise.all([
        authFetch('/api/admin/users'),
        authFetch('/api/admin/settings'),
      ]);
      const uData = await uRes.json();
      const sData = await sRes.json();
      if (uRes.ok) setUsersList(uData.users || []);
      if (sRes.ok) {
        setSettings(sData.settings);
        setAllowlist(sData.allowlist || []);
      }
    } catch {
      setError('Unable to load user and settings data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (currentUser) setAdminName(currentUser.name);
  }, [currentUser]);

  const handleToggleActive = async (target: AdminUserItem) => {
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !target.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');
      setUsersList((prev) => prev.map((u) => (u.id === target.id ? { ...u, ...data.user } : u)));
      onChanged();
      setNotice(
        `${target.email} is now ${data.user.isActive ? 'active' : 'deactivated'}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleRoleChange = async (target: AdminUserItem, nextRole: UserRole) => {
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/users/${target.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to assign role.');
      setUsersList((prev) => prev.map((u) => (u.id === target.id ? { ...u, ...data.user } : u)));
      setNotice(`Role for ${target.email} updated to ${nextRole}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role update failed.');
    }
  };

  const handleResetUserPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/users/${resetTarget.id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword: tempPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reset password.');
      setResetTarget(null);
      setTempPassword('');
      await loadAll();
      setNotice(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save settings.');
      setSettings(data.settings);
      await refreshSite();
      setNotice('Website branding, contact details, footer, and SEO settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Settings save failed.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: adminName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Profile update failed.');
      await refreshUser();
      setNotice('Administrator display name updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profile update failed.');
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not change password.');
      setCurrentPw('');
      setNewPw('');
      await refreshUser();
      setNotice('Administrator password updated securely.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setSubTab('users')}
          className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            subTab === 'users'
              ? 'bg-white text-slate-950 shadow-sm'
              : 'text-slate-600 hover:text-slate-950'
          }`}
        >
          User Management ({usersList.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('settings')}
          className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            subTab === 'settings'
              ? 'bg-white text-slate-950 shadow-sm'
              : 'text-slate-600 hover:text-slate-950'
          }`}
        >
          Site Branding & SEO
        </button>
        <button
          type="button"
          onClick={() => setSubTab('security')}
          className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
            subTab === 'security'
              ? 'bg-white text-slate-950 shadow-sm'
              : 'text-slate-600 hover:text-slate-950'
          }`}
        >
          Admin Profile & Security
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-2.5 text-sm text-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* 1. User Management */}
      {subTab === 'users' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs font-medium text-slate-500">Total Registered</p>
              <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums">
                {usersList.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs font-medium text-slate-500">Standard Users</p>
              <p className="mt-1 text-2xl font-bold text-blue-700 tabular-nums">
                {usersList.filter((u) => u.role === 'user').length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs font-medium text-slate-500">Administrators</p>
              <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums">
                {usersList.filter((u) => u.role === 'admin').length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs font-medium text-slate-500">Active</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                {usersList.filter((u) => u.isActive).length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs font-medium text-slate-500">Deactivated</p>
              <p className="mt-1 text-2xl font-bold text-red-600 tabular-nums">
                {usersList.filter((u) => !u.isActive).length}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {loading ? (
              <div className="p-8 h-48 animate-pulse bg-slate-50" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">User</th>
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {usersList.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-5">
                          <p className="font-semibold text-slate-900">
                            {u.name} {isSelf && <span className="text-xs text-blue-600">(You)</span>}
                          </p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                          {u.hasPendingReset && (
                            <p className="text-xs font-medium text-amber-700 mt-0.5">
                              Password reset requested
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 capitalize">
                          {u.authProvider}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            disabled={isSelf}
                            aria-label={`Role for ${u.email}`}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                            className="rounded-md border border-slate-300 bg-white disabled:bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800"
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">
                          <span className={u.isActive ? 'text-emerald-700' : 'text-red-600'}>
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(u);
                              setTempPassword('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            <KeyRound className="w-3 h-3" />
                            Reset PW
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleActive(u)}
                            className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-xs font-medium text-slate-700 cursor-pointer"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          </div>
        </div>
      )}

      {/* 2. Site Branding, Contact, Footer & SEO */}
      {subTab === 'settings' && settings && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company Name</label>
              <input
                type="text"
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Brand Tagline
              </label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Logo Image URL
              </label>
              <input
                type="text"
                value={settings.logoUrl}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={settings.linkedinUrl}
                onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Office Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                value={settings.githubUrl}
                onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Footer Summary
              </label>
              <textarea
                rows={2}
                value={settings.footerSummary}
                onChange={(e) => setSettings({ ...settings, footerSummary: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Footer Copyright Line
              </label>
              <input
                type="text"
                value={settings.footerCopyright}
                onChange={(e) => setSettings({ ...settings, footerCopyright: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SEO Title</label>
              <input
                type="text"
                value={settings.seoTitle}
                onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={settings.seoDescription}
                onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savingSettings ? 'Saving Settings...' : 'Save Website Settings'}
            </button>
          </div>
        </form>
      )}

      {/* 3. Admin Profile & Security */}
      {subTab === 'security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form
              onSubmit={handleSaveAdminProfile}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-950">Administrator Profile</h3>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Administrator Email
                </label>
                <input
                  type="text"
                  disabled
                  value={currentUser?.email || ''}
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Update Profile
              </button>
            </form>

            <form
              onSubmit={handleChangeAdminPassword}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <h3 className="text-base font-bold text-slate-950">
                Change / Enable Email Password
              </h3>
              {currentUser?.authProvider !== 'google' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                Save Password
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Verified Administrator Allowlist
              </div>
              <p className="text-xs text-slate-500">
                Google-verified initial admin allowlist:{' '}
                <span className="font-mono text-slate-700">{allowlist.join(', ')}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              Log Out of Admin
            </button>
          </div>
        </div>
      )}

      {/* User Password Reset Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleResetUserPassword}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-950">
                Set Password for {resetTarget.email}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                New Temporary Password (min 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
