import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Save, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import type {
  MediaAssetItem,
  WebsiteContentSection,
  WebsiteSettingsData,
  WhyUsReason,
} from '../../types/site';

type SectionKey = 'hero' | 'why_us' | 'tech_showcase' | 'about' | 'contact_social';

const SECTION_LABELS: { key: SectionKey; label: string }[] = [
  { key: 'hero', label: 'Homepage Hero' },
  { key: 'why_us', label: 'Why Work With Us' },
  { key: 'tech_showcase', label: 'Technology Showcase' },
  { key: 'about', label: 'About Us' },
  { key: 'contact_social', label: 'Email & LinkedIn' },
];

export function AdminContentEditor() {
  const { authFetch } = useAuth();
  const { refreshSite } = useSite();

  const [activeKey, setActiveKey] = useState<SectionKey>('hero');
  const [sections, setSections] = useState<Record<string, WebsiteContentSection>>({});
  const [settingsDraft, setSettingsDraft] = useState<WebsiteSettingsData | null>(null);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Editable draft for content sections
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [body, setBody] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaLink, setCtaLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [reasons, setReasons] = useState<WhyUsReason[]>([]);
  const [mission, setMission] = useState('');
  const [vision, setVision] = useState('');
  const [approach, setApproach] = useState('');
  const [commitment, setCommitment] = useState('');

  const syncFormFromSection = (sec: WebsiteContentSection | undefined) => {
    setTitle(sec?.title || '');
    setSubtitle(sec?.subtitle || '');
    setBody(sec?.body || '');
    setCtaLabel(sec?.ctaLabel || '');
    setCtaLink(sec?.ctaLink || '/contact');
    setImageUrl(sec?.imageUrl || '');
    const extra = (sec?.extraData || {}) as Record<string, unknown>;
    setReasons(Array.isArray(extra.reasons) ? (extra.reasons as WhyUsReason[]) : []);
    setMission(typeof extra.mission === 'string' ? extra.mission : '');
    setVision(typeof extra.vision === 'string' ? extra.vision : '');
    setApproach(typeof extra.approach === 'string' ? extra.approach : '');
    setCommitment(typeof extra.commitment === 'string' ? extra.commitment : '');
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const [contentRes, mediaRes, settingsRes] = await Promise.all([
          authFetch('/api/admin/content'),
          authFetch('/api/admin/media'),
          authFetch('/api/admin/settings'),
        ]);
        const contentData = await contentRes.json();
        const mediaData = await mediaRes.json();
        const settingsData = await settingsRes.json();

        if (contentRes.ok && Array.isArray(contentData.sections)) {
          const map: Record<string, WebsiteContentSection> = {};
          for (const s of contentData.sections) {
            map[s.sectionKey] = s;
          }
          setSections(map);
          syncFormFromSection(map['hero']);
        }
        if (mediaRes.ok && Array.isArray(mediaData.assets)) {
          setMediaAssets(mediaData.assets);
        }
        if (settingsRes.ok && settingsData.settings) {
          setSettingsDraft(settingsData.settings);
        }
      } catch {
        setError('Unable to load website content sections.');
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const handleSelectTab = (key: SectionKey) => {
    setActiveKey(key);
    setNotice(null);
    setError(null);
    if (key !== 'contact_social') {
      syncFormFromSection(sections[key]);
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

    setUploadingImage(true);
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
          category: activeKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setMediaAssets((prev) => [data.asset, ...prev]);
      setImageUrl(data.asset.url);
      setNotice(`Uploaded "${file.name}". Click "Save & Publish" to display it on this section.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);

    if (activeKey === 'contact_social') {
      if (!settingsDraft) {
        setSaving(false);
        return;
      }
      try {
        const res = await authFetch('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify(settingsDraft),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not update contact details.');
        setSettingsDraft(data.settings);
        await refreshSite();
        setNotice('Contact email, LinkedIn link, and office details published.');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Save failed.');
      } finally {
        setSaving(false);
      }
      return;
    }

    const existingExtra = { ...(sections[activeKey]?.extraData || {}) };
    if (activeKey === 'why_us') {
      existingExtra.reasons = reasons;
    }
    if (activeKey === 'about') {
      existingExtra.mission = mission;
      existingExtra.vision = vision;
      existingExtra.approach = approach;
      existingExtra.commitment = commitment;
    }

    try {
      const res = await authFetch(`/api/admin/content/${activeKey}`, {
        method: 'PUT',
        body: JSON.stringify({
          title,
          subtitle,
          body,
          ctaLabel,
          ctaLink,
          imageUrl,
          extraData: existingExtra,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save section.');
      setSections((prev) => ({ ...prev, [activeKey]: data.section }));
      await refreshSite();
      setNotice('Website section updated and published immediately.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-72 rounded-xl border border-slate-200 bg-white animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit">
        {SECTION_LABELS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleSelectTab(tab.key)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeKey === tab.key
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {tab.label}
          </button>
        ))}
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

      {activeKey === 'contact_social' && settingsDraft ? (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-950">
              Company Contact Email, LinkedIn & Social Links
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Changes here update the Contact Us page and website footer immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Company Contact Email
              </label>
              <input
                type="email"
                required
                value={settingsDraft.contactEmail}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                value={settingsDraft.linkedinUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, linkedinUrl: e.target.value })
                }
                placeholder="https://www.linkedin.com/company/techvanta-solutions"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Office Location / Address
              </label>
              <input
                type="text"
                value={settingsDraft.address}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                GitHub URL (Optional)
              </label>
              <input
                type="url"
                value={settingsDraft.githubUrl}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, githubUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                X / Twitter URL (Optional)
              </label>
              <input
                type="url"
                value={settingsDraft.twitterUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, twitterUrl: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Footer Copyright Text
              </label>
              <input
                type="text"
                value={settingsDraft.footerCopyright}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, footerCopyright: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Publishing...' : 'Save Contact & LinkedIn'}
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Section Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Subtitle / Kicker
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Primary Description / Introduction
            </label>
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                CTA Button Label
              </label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                CTA Route / Link
              </label>
              <input
                type="text"
                value={ctaLink}
                onChange={(e) => setCtaLink(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Section Visual / Image Uploader */}
          {activeKey !== 'why_us' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Section Visual (Interactive Design or Custom Image)
                  </p>
                  <p className="text-xs text-slate-500">
                    Leave blank to display the interactive website architecture design, or upload /
                    assign a custom image.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleInlineImageUpload}
                      disabled={uploadingImage}
                      className="sr-only"
                    />
                  </label>

                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Use Interactive Design
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Blank = interactive design, or enter /api/media/... or https://..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />

                {mediaAssets.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setImageUrl(e.target.value);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
                  >
                    <option value="">Choose from uploaded media library...</option>
                    {mediaAssets.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.filename} ({m.url})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}

          {/* Why Us Reasons */}
          {activeKey === 'why_us' && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">Value Proposition Points</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reasons.map((reason, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5"
                  >
                    <input
                      type="text"
                      value={reason.title}
                      onChange={(e) => {
                        const next = [...reasons];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setReasons(next);
                      }}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900"
                    />
                    <textarea
                      rows={2}
                      value={reason.description}
                      onChange={(e) => {
                        const next = [...reasons];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setReasons(next);
                      }}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* About Us Pillars */}
          {activeKey === 'about' && (
            <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Our Mission
                </label>
                <textarea
                  rows={3}
                  value={mission}
                  onChange={(e) => setMission(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Our Vision
                </label>
                <textarea
                  rows={3}
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Approach to Technology & Innovation
                </label>
                <textarea
                  rows={3}
                  value={approach}
                  onChange={(e) => setApproach(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Commitment to Reliable Digital Solutions
                </label>
                <textarea
                  rows={3}
                  value={commitment}
                  onChange={(e) => setCommitment(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Publishing...' : 'Save & Publish Section'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
