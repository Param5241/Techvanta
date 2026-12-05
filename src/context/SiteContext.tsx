import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicSitePayload } from '../types/site';

interface SiteContextValue {
  site: PublicSitePayload | null;
  loading: boolean;
  error: string | null;
  refreshSite: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<PublicSitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSite = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/site');
      if (!res.ok) {
        throw new Error('Failed to load website configuration.');
      }
      const data = (await res.json()) as PublicSitePayload;
      setSite(data);

      // Sync SEO title and meta description dynamically from admin settings
      if (data.settings?.seoTitle) {
        document.title = data.settings.seoTitle;
      }
      if (data.settings?.seoDescription) {
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
          metaDesc.setAttribute('content', data.settings.seoDescription);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ site, loading, error, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
