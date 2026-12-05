import React, { useState } from 'react';
import { ArrowUpRight, LogOut, Mail, MapPin, Menu, Shield, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import { TechvantaLogo } from './TechvantaLogo';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Technologies', path: '/technologies' },
  { label: 'Contact', path: '/contact' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { pathname, navigate } = useRouter();
  const { site } = useSite();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const settings = site?.settings;
  const logoUrl = settings?.logoUrl || '/assets/aistudio/Logo_2d6dc28f.png';
  const companyName = settings?.companyName || 'Techvanta Solutions';

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#040A17] text-slate-100">
      {/* Strict 3-Zone Top Bar (No Login button on website) */}
      <header className="sticky top-0 z-40 bg-[#040A17]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Lockup */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="flex items-center shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
          >
            <TechvantaLogo
              size="header"
              showTagline
              customLogoUrl={logoUrl}
              companyName={companyName}
              tagline={settings?.tagline || 'Innovate. Develop. Transform.'}
            />
          </a>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => {
              const active = pathname === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-white border-blue-500'
                      : 'text-slate-300 border-transparent hover:text-white hover:border-blue-500/50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {user?.role === 'admin' ? (
              <button
                type="button"
                onClick={() => handleNav('/admin')}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 border border-white/15 bg-white/5 hover:bg-white/10 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/10 text-slate-200 hover:bg-white/5 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#060F22] px-4 py-4 space-y-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`block px-3 py-3 rounded-lg text-sm font-medium ${
                    active
                      ? 'bg-blue-600/20 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-3 border-t border-white/10 space-y-2">
              {user?.role === 'admin' ? (
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium cursor-pointer"
                >
                  Admin Panel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/account')}
                  className="w-full py-2.5 px-4 rounded-lg border border-white/15 bg-white/5 text-white text-sm font-medium cursor-pointer"
                >
                  My Account
                </button>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 rounded-lg border border-white/10 text-slate-300 hover:text-white text-sm font-medium cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet Corporate Footer */}
      <footer className="border-t border-white/10 bg-[#030712] text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <TechvantaLogo
                size="footer"
                showTagline
                customLogoUrl={logoUrl}
                companyName={companyName}
                tagline={settings?.tagline || 'Innovate. Develop. Transform.'}
              />
              <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                {settings?.footerSummary ||
                  'Enterprise software engineering, web & mobile platforms, cloud DevOps, QA automation, and network systems from Ahmedabad, Gujarat.'}
              </p>
              <p className="text-xs text-blue-400 font-medium tracking-wide">
                {settings?.tagline || 'Innovate. Develop. Transform.'}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white">Navigation</h3>
              <ul className="space-y-2 text-sm">
                {NAV_LINKS.map((item) => (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.path);
                      }}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={user?.role === 'admin' ? '/admin' : '/account'}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(user?.role === 'admin' ? '/admin' : '/account');
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {user?.role === 'admin' ? 'Admin Panel' : 'My Account'}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">Ahmedabad Office</h3>
              <div className="space-y-2.5 text-sm text-slate-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    {settings?.address ||
                      'SG Highway, Prahlad Nagar, Ahmedabad, Gujarat 380015, India'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <a
                    href={`mailto:${settings?.contactEmail || 'techvantasolutions1@gmail.com'}`}
                    className="hover:text-white transition-colors"
                  >
                    {settings?.contactEmail || 'techvantasolutions1@gmail.com'}
                  </a>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
                {settings?.linkedinUrl && (
                  <a
                    href={settings.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    LinkedIn
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {settings?.githubUrl && (
                  <a
                    href={settings.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    GitHub
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {settings?.twitterUrl && (
                  <a
                    href={settings.twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    X / Twitter
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              {settings?.footerCopyright || '© 2026 Techvanta Solutions. All rights reserved.'}
            </p>
            <p>Ahmedabad, Gujarat, India · Innovate. Develop. Transform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
