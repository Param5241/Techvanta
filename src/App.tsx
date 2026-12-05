import React from 'react';
import { MotionConfig } from 'motion/react';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { SiteProvider } from './context/SiteContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ContactPage } from './pages/ContactPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ServicesPage } from './pages/ServicesPage';
import { TechnologiesPage } from './pages/TechnologiesPage';

function AppRoutes() {
  const { pathname } = useRouter();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040A17] text-slate-300 flex items-center justify-center text-sm">
        Initializing Techvanta workspace...
      </div>
    );
  }

  // Unauthenticated visitors always start on the standalone futuristic auth portal
  if (!user) {
    if (pathname === '/register') {
      return <RegisterPage />;
    }
    if (pathname === '/forgot-password') {
      return <ForgotPasswordPage />;
    }
    return <LoginPage />;
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminDashboardPage />;
  }

  if (pathname === '/login') {
    return <LoginPage />;
  }
  if (pathname === '/register') {
    return <RegisterPage />;
  }
  if (pathname === '/forgot-password') {
    return <ForgotPasswordPage />;
  }

  const renderPublicPage = () => {
    switch (pathname) {
      case '/':
        return <HomePage />;
      case '/about':
        return <AboutPage />;
      case '/services':
        return <ServicesPage />;
      case '/technologies':
        return <TechnologiesPage />;
      case '/contact':
        return <ContactPage />;
      case '/account':
        return <AccountPage />;
      default:
        return <HomePage />;
    }
  };

  return <PublicLayout>{renderPublicPage()}</PublicLayout>;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <SiteProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </SiteProvider>
      </RouterProvider>
    </MotionConfig>
  );
}
