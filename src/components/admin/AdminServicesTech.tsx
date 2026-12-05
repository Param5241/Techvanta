import React, { useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { SERVICE_ICON_OPTIONS, getServiceIcon } from '../../lib/icons';
import type { ServiceItem, TechnologyItem } from '../../types/site';

interface AdminServicesTechProps {
  onChanged: () => void;
}

const TECH_CATEGORIES = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'Testing',
  'Networking',
  'Cloud and DevOps',
];

export function AdminServicesTech({ onChanged }: AdminServicesTechProps) {
  const { authFetch } = useAuth();
  const { refreshSite } = useSite();

  const [subTab, setSubTab] = useState<'services' | 'technologies'>('services');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [technologies, setTechnologies] = useState<TechnologyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Service Form State
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [svcTitle, setSvcTitle] = useState('');
  const [svcIcon, setSvcIcon] = useState('Code2');
  const [svcShort, setSvcShort] = useState('');
  const [svcFull, setSvcFull] = useState('');
  const [svcDeliverables, setSvcDeliverables] = useState('');
  const [svcOrder, setSvcOrder] = useState(1);
  const [svcVisible, setSvcVisible] = useState(true);

  // Technology Form State
  const [editingTech, setEditingTech] = useState<TechnologyItem | null>(null);
  const [showTechForm, setShowTechForm] = useState(false);
  const [techName, setTechName] = useState('');
  const [techCategory, setTechCategory] = useState('Programming');
  const [techDesc, setTechDesc] = useState('');
  const [techOrder, setTechOrder] = useState(1);
  const [techVisible, setTechVisible] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, tRes] = await Promise.all([
        authFetch('/api/admin/services'),
        authFetch('/api/admin/technologies'),
      ]);
      const sData = await sRes.json();
      const tData = await tRes.json();
      if (sRes.ok) setServices(sData.services || []);
      if (tRes.ok) setTechnologies(tData.technologies || []);
    } catch {
      setError('Unable to fetch services and technologies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewService = () => {
    setEditingService(null);
    setSvcTitle('');
    setSvcIcon('Code2');
    setSvcShort('');
    setSvcFull('');
    setSvcDeliverables('');
    setSvcOrder(services.length + 1);
    setSvcVisible(true);
    setShowServiceForm(true);
  };

  const openEditService = (svc: ServiceItem) => {
    setEditingService(svc);
    setSvcTitle(svc.title);
    setSvcIcon(svc.icon);
    setSvcShort(svc.shortDescription);
    setSvcFull(svc.fullDescription);
    setSvcDeliverables((svc.deliverables || []).join('\n'));
    setSvcOrder(svc.sortOrder);
    setSvcVisible(svc.isVisible);
    setShowServiceForm(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const deliverablesArray = svcDeliverables
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title: svcTitle,
      icon: svcIcon,
      shortDescription: svcShort,
      fullDescription: svcFull || svcShort,
      deliverables: deliverablesArray,
      sortOrder: Number(svcOrder),
      isVisible: svcVisible,
    };

    try {
      const res = await authFetch(
        editingService ? `/api/admin/services/${editingService.id}` : '/api/admin/services',
        {
          method: editingService ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save service.');
      setShowServiceForm(false);
      await loadData();
      await refreshSite();
      onChanged();
      setNotice(editingService ? 'Service updated.' : 'Service added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Service save failed.');
    }
  };

  const handleDeleteService = async (id: number) => {
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      await loadData();
      await refreshSite();
      onChanged();
      setNotice('Service deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete service.');
    }
  };

  const openNewTech = () => {
    setEditingTech(null);
    setTechName('');
    setTechCategory('Programming');
    setTechDesc('');
    setTechOrder(1);
    setTechVisible(true);
    setShowTechForm(true);
  };

  const openEditTech = (t: TechnologyItem) => {
    setEditingTech(t);
    setTechName(t.name);
    setTechCategory(t.category);
    setTechDesc(t.description);
    setTechOrder(t.sortOrder);
    setTechVisible(t.isVisible);
    setShowTechForm(true);
  };

  const handleSaveTech = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(
        editingTech ? `/api/admin/technologies/${editingTech.id}` : '/api/admin/technologies',
        {
          method: editingTech ? 'PUT' : 'POST',
          body: JSON.stringify({
            name: techName,
            category: techCategory,
            description: techDesc,
            sortOrder: Number(techOrder),
            isVisible: techVisible,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save technology.');
      setShowTechForm(false);
      await loadData();
      await refreshSite();
      onChanged();
      setNotice(editingTech ? 'Technology updated.' : 'Technology added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Technology save failed.');
    }
  };

  const handleDeleteTech = async (id: number) => {
    setError(null);
    setNotice(null);
    try {
      const res = await authFetch(`/api/admin/technologies/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      await loadData();
      await refreshSite();
      onChanged();
      setNotice('Technology deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete technology.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => setSubTab('services')}
            className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              subTab === 'services'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Services ({services.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('technologies')}
            className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
              subTab === 'technologies'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Technologies ({technologies.length})
          </button>
        </div>

        <button
          type="button"
          onClick={subTab === 'services' ? openNewService : openNewTech}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {subTab === 'services' ? 'Add Service' : 'Add Technology'}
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

      {/* Services Table */}
      {subTab === 'services' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {loading ? (
            <div className="p-8 h-48 animate-pulse bg-slate-50" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Order</th>
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Visibility</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {services.map((svc) => {
                    const Icon = getServiceIcon(svc.icon);
                    return (
                      <tr key={svc.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-5 font-mono text-xs text-slate-500 tabular-nums">
                          {svc.sortOrder}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{svc.title}</p>
                              <p className="text-xs text-slate-500 line-clamp-1">
                                {svc.shortDescription}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium">
                          <span className={svc.isVisible ? 'text-emerald-700' : 'text-slate-400'}>
                            {svc.isVisible ? 'Published' : 'Hidden'}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditService(svc)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                            aria-label={`Edit ${svc.title}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc.id)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label={`Delete ${svc.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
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
      )}

      {/* Technologies Table */}
      {subTab === 'technologies' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          {loading ? (
            <div className="p-8 h-48 animate-pulse bg-slate-50" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Technology</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Visibility</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {technologies.map((tech) => (
                    <tr key={tech.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-5 font-semibold text-slate-900">{tech.name}</td>
                      <td className="py-3 px-4 text-slate-600">{tech.category}</td>
                      <td className="py-3 px-4 text-xs text-slate-500 max-w-xs truncate">
                        {tech.description}
                      </td>
                      <td className="py-3 px-4 text-xs font-medium">
                        <span className={tech.isVisible ? 'text-emerald-700' : 'text-slate-400'}>
                          {tech.isVisible ? 'Published' : 'Hidden'}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditTech(tech)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          aria-label={`Edit ${tech.name}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTech(tech.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${tech.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Service Modal */}
      {showServiceForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveService}
            className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-950">
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button
                type="button"
                onClick={() => setShowServiceForm(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Icon</label>
                <select
                  value={svcIcon}
                  onChange={(e) => setSvcIcon(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {SERVICE_ICON_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Short Description
              </label>
              <textarea
                rows={2}
                required
                value={svcShort}
                onChange={(e) => setSvcShort(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Description (shown in Learn More)
              </label>
              <textarea
                rows={3}
                value={svcFull}
                onChange={(e) => setSvcFull(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Deliverables (one per line)
              </label>
              <textarea
                rows={3}
                value={svcDeliverables}
                onChange={(e) => setSvcDeliverables(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="w-28">
                <label className="block text-xs font-medium text-slate-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={svcOrder}
                  onChange={(e) => setSvcOrder(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={svcVisible}
                  onChange={(e) => setSvcVisible(e.target.checked)}
                />
                Visible on public site
              </label>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowServiceForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Technology Modal */}
      {showTechForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTech}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-950">
                {editingTech ? 'Edit Technology' : 'Add Technology'}
              </h3>
              <button
                type="button"
                onClick={() => setShowTechForm(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Technology Name
              </label>
              <input
                type="text"
                required
                value={techName}
                onChange={(e) => setTechName(e.target.value)}
                placeholder="e.g. Kubernetes"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={techCategory}
                onChange={(e) => setTechCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {TECH_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <input
                type="text"
                value={techDesc}
                onChange={(e) => setTechDesc(e.target.value)}
                placeholder="Short technical focus"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="w-28">
                <label className="block text-xs font-medium text-slate-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={techOrder}
                  onChange={(e) => setTechOrder(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-4">
                <input
                  type="checkbox"
                  checked={techVisible}
                  onChange={(e) => setTechVisible(e.target.checked)}
                />
                Visible on public site
              </label>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowTechForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Save Technology
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
