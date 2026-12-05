import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  FileEdit,
  ImagePlus,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { AdminContentEditor } from '../components/admin/AdminContentEditor';
import { AdminEnquiries } from '../components/admin/AdminEnquiries';
import { AdminMediaManager } from '../components/admin/AdminMediaManager';
import { AdminOverview, type AdminTab } from '../components/admin/AdminOverview';
import { AdminServicesTech } from '../components/admin/AdminServicesTech';
import { AdminUsersSettings } from '../components/admin/AdminUsersSettings';
import { TechvantaLogo } from '../components/TechvantaLogo';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import type { AdminOverviewData, ContactEnquiryItem } from '../types/site';

const ADMIN_NAV: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Contact Enquiries', icon: MessageSquare },
  { id: 'content', label: 'Website Content', icon: FileEdit },
  { id: 'services-tech', label: 'Services & Tech', icon: Layers },
  { id: 'media', label: 'Media & Logo', icon: ImagePlus },
  { id: 'users-settings', label: 'Users & Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const { user, loading: authLoading, authFetch, logout } = useAuth();
  const { site } = useSite();
  const { navigate } = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<ContactEnquiryItem | null>(null);

  const loadOverview = async () => {
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const data = (await res.json()) as AdminOverviewData;
        setOverview(data);
      }
    } finally {
      setLoadingOverview(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { replace: true });
    } else if (user && user.role === 'admin') {
      loadOverview();
    }
  }, [user, authLoading]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#040A17] text-slate-300 flex items-center justify-center text-sm">
        Verifying administrator session...
      </div>
    );
  }

  // Hard client-side protection mirror (backend APIs also enforce requireAdmin 403)
  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#040A17] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-[#0A1326] p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">Administrator Access Required</h1>
            <p className="text-sm text-slate-400">
              Your account ({user.email}) has standard user privileges and is not authorised to
              access the Techvanta Solutions Admin Panel.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
            >
              Go to My Account
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 rounded-lg border border-white/15 text-slate-200 hover:bg-white/5 text-sm font-semibold cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentTabMeta = ADMIN_NAV.find((n) => n.id === activeTab)!;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#040A17] text-slate-200 border-r border-white/10 shrink-0">
        <div className="h-20 px-4 flex items-center border-b border-white/10">
          <TechvantaLogo
            size="sidebar"
            showTagline={false}
            customLogoUrl={site?.settings?.logoUrl}
            companyName={site?.settings?.companyName || 'Techvanta Solutions'}
          />
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'enquiries' && overview && overview.newEnquiries > 0 && (
                  <span className="text-xs font-mono tabular-nums text-blue-200">
                    {overview.newEnquiries}
                  </span>
                )}
                {item.id === 'users-settings' && overview && (
                  <span className="text-xs font-mono tabular-nums text-blue-200">
                    {overview.totalUsers}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="px-2">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/', { replace: true });
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-[#040A17] text-slate-200 flex flex-col z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <TechvantaLogo
                size="sidebar"
                showTagline={false}
                customLogoUrl={site?.settings?.logoUrl}
                companyName={site?.settings?.companyName || 'Techvanta Solutions'}
              />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'users-settings' && overview && (
                      <span className="text-xs font-mono tabular-nums text-blue-200">
                        {overview.totalUsers}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400">Admin</span>
              <span className="text-slate-300">/</span>
              <h1 className="font-bold text-slate-950 truncate">{currentTabMeta.label}</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Public Website
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverview
              overview={overview}
              loading={loadingOverview}
              onNavigateTab={setActiveTab}
              onSelectEnquiry={(enq) => setSelectedEnquiry(enq)}
            />
          )}

          {activeTab === 'enquiries' && (
            <AdminEnquiries
              initialSelected={selectedEnquiry}
              onClearInitialSelected={() => setSelectedEnquiry(null)}
              onChanged={loadOverview}
            />
          )}

          {activeTab === 'content' && <AdminContentEditor />}

          {activeTab === 'services-tech' && (
            <AdminServicesTech onChanged={loadOverview} />
          )}

          {activeTab === 'media' && <AdminMediaManager />}

          {activeTab === 'users-settings' && (
            <AdminUsersSettings onChanged={loadOverview} />
          )}
        </main>
      </div>
    </div>
  );
}
