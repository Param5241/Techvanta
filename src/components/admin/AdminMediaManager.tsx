import React, { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import type { MediaAssetItem } from '../../types/site';
import { TechvantaLogo } from '../TechvantaLogo';

export function AdminMediaManager() {
  const { authFetch } = useAuth();
  const { site, refreshSite } = useSite();

  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAssets = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/media');
      const data = await res.json();
      if (res.ok) setAssets(data.assets || []);
    } catch {
      setError('Unable to load media assets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setNotice(null);

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please select a PNG, JPEG, or WebP image file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be smaller than 3 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });

      const res = await authFetch('/api/admin/media', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64: dataUrl,
          category: 'website',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      await loadAssets();
      setNotice(`Uploaded "${file.name}" successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const assignAsLogo = async (url: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ logoUrl: url }),
      });
      if (!res.ok) throw new Error('Could not update logo.');
      await refreshSite();
      setNotice('Updated website logo.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const assignToSection = async (
    sectionKey: 'hero' | 'about' | 'tech_showcase',
    url: string,
    label: string
  ) => {
    setError(null);
    setNotice(null);
    try {
      const existing = site?.content?.[sectionKey];
      const res = await authFetch(`/api/admin/content/${sectionKey}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: existing?.title || '',
          subtitle: existing?.subtitle || '',
          body: existing?.body || '',
          ctaLabel: existing?.ctaLabel || '',
          ctaLink: existing?.ctaLink || '/contact',
          imageUrl: url,
          extraData: existing?.extraData || {},
        }),
      });
      if (!res.ok) throw new Error('Could not assign image.');
      await refreshSite();
      setNotice(`Assigned image to ${label}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assignment failed.');
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/media/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setAssets((prev) => prev.filter((a) => a.id !== id));
      setNotice('Image removed from media library.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-950">Website Images & Brand Logo</h2>
          <p className="text-xs text-slate-500">
            Upload PNG, JPEG, or WebP assets (max 3 MB) to replace the brand logo, hero visual, or
            section photography.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload Image'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileUpload}
            disabled={uploading}
            className="sr-only"
          />
        </label>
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

      {/* Default Brand Logo Quick Restore */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="min-w-[180px] h-16 rounded-lg bg-[#040A17] px-3 py-2 flex items-center justify-center shrink-0">
            <TechvantaLogo
              size="sidebar"
              showTagline
              customLogoUrl={site?.settings?.logoUrl}
              companyName={site?.settings?.companyName || 'Techvanta Solutions'}
            />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Active Website Logo</p>
            <p className="text-xs font-mono text-slate-500 truncate max-w-md">
              {site?.settings?.logoUrl &&
              site.settings.logoUrl !== '/assets/aistudio/Logo_2d6dc28f.png'
                ? site.settings.logoUrl
                : 'Animated Techvanta Vector Logo'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => assignAsLogo('/assets/aistudio/Logo_2d6dc28f.png')}
          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
        >
          Restore Default Techvanta Logo
        </button>
      </div>

      {/* Section Image Assignments */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Active Website Section Visuals</p>
          <p className="text-xs text-slate-500">
            Assign any uploaded image below to override a section visual, or reset to the interactive blueprint design.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            [
              { key: 'hero', label: 'Homepage Hero' },
              { key: 'tech_showcase', label: 'Technology Showcase' },
              { key: 'about', label: 'About Us' },
            ] as const
          ).map((item) => {
            const currentUrl = site?.content?.[item.key]?.imageUrl || '';
            return (
              <div
                key={item.key}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">{item.label}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {currentUrl ? currentUrl : 'Interactive Blueprint Design'}
                  </p>
                </div>
                {currentUrl && (
                  <button
                    type="button"
                    onClick={() => assignToSection(item.key, '', `${item.label} interactive design`)}
                    className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer shrink-0"
                  >
                    Reset
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Media Library Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-56 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">No custom uploaded images yet</p>
          <p className="text-xs text-slate-500">
            Upload an image above to use it as your website logo, hero banner, or About Us photo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div className="h-40 bg-slate-900 overflow-hidden">
                <img
                  src={asset.url}
                  alt={asset.filename}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {asset.filename}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {Math.round(asset.sizeBytes / 1024)} KB · {asset.url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    aria-label={`Delete ${asset.filename}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => assignAsLogo(asset.url)}
                    className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Set Logo
                  </button>
                  <button
                    type="button"
                    onClick={() => assignToSection('hero', asset.url, 'Homepage Hero')}
                    className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Set Hero
                  </button>
                  <button
                    type="button"
                    onClick={() => assignToSection('tech_showcase', asset.url, 'Technology Showcase')}
                    className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Set Tech
                  </button>
                  <button
                    type="button"
                    onClick={() => assignToSection('about', asset.url, 'About Us')}
                    className="px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Set About
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard?.writeText(asset.url);
                      setNotice(`Copied ${asset.url}`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    URL
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
