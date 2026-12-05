import React, { useEffect, useMemo, useState } from 'react';
import { Download, Search, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { ContactEnquiryItem, EnquiryStatus } from '../../types/site';

interface AdminEnquiriesProps {
  initialSelected?: ContactEnquiryItem | null;
  onClearInitialSelected?: () => void;
  onChanged: () => void;
}

export function AdminEnquiries({
  initialSelected,
  onClearInitialSelected,
  onChanged,
}: AdminEnquiriesProps) {
  const { authFetch } = useAuth();
  const [enquiries, setEnquiries] = useState<ContactEnquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [selected, setSelected] = useState<ContactEnquiryItem | null>(initialSelected || null);
  const [notesDraft, setNotesDraft] = useState(initialSelected?.adminNotes || '');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEnquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/enquiries');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load enquiries.');
      setEnquiries(data.enquiries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch enquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  useEffect(() => {
    if (initialSelected) {
      setSelected(initialSelected);
      setNotesDraft(initialSelected.adminNotes || '');
    }
  }, [initialSelected]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchQuery, statusFilter]);

  const handleStatusChange = async (id: number, status: EnquiryStatus) => {
    setError(null);
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed.');
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      if (selected?.id === id) setSelected(data.enquiry);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ adminNotes: notesDraft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save notes.');
      setEnquiries((prev) => prev.map((e) => (e.id === selected.id ? data.enquiry : e)));
      setSelected(data.enquiry);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save notes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete enquiry.');
      }
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      if (selected?.id === id) {
        setSelected(null);
        onClearInitialSelected?.();
      }
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/enquiries/export.csv');
      if (!res.ok) throw new Error('Could not export enquiries.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'techvanta-enquiries.csv';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, subject..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['All', 'New', 'In Progress', 'Completed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  statusFilter === status
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting || enquiries.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {exporting ? 'Exporting...' : 'Download CSV'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Enquiries Table + Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            selected ? 'lg:col-span-7' : 'lg:col-span-12'
          } rounded-xl border border-slate-200 bg-white overflow-hidden`}
        >
          {loading ? (
            <div className="p-8 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900">No matching enquiries found</p>
              <p className="text-xs text-slate-500">
                Adjust your search or status filter, or wait for new contact submissions.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => {
                        setSelected(item);
                        setNotesDraft(item.adminNotes || '');
                      }}
                      className={`cursor-pointer transition-colors ${
                        selected?.id === item.id ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.email}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-[200px] truncate">
                        {item.subject}
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Status for ${item.name}`}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as EnquiryStatus)
                          }
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="New">New</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete enquiry from ${item.name}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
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

        {/* Selected Enquiry Inspector */}
        {selected && (
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-mono text-slate-400 tabular-nums">
                  Enquiry #{selected.id}
                </p>
                <h3 className="text-lg font-bold text-slate-950 mt-0.5">{selected.subject}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  onClearInitialSelected?.();
                }}
                aria-label="Close enquiry inspector"
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Name</p>
                <p className="font-medium text-slate-900 mt-0.5">{selected.name}</p>
              </div>
              <div>
                <p className="text-slate-400">Phone</p>
                <p className="font-medium text-slate-900 mt-0.5 tabular-nums">{selected.phone}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">Email</p>
                <a
                  href={`mailto:${selected.email}`}
                  className="font-medium text-blue-600 hover:underline mt-0.5 inline-block"
                >
                  {selected.email}
                </a>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500">Client Message</p>
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label htmlFor="enq-notes" className="block text-xs font-medium text-slate-600">
                Internal Admin Notes
              </label>
              <textarea
                id="enq-notes"
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Record follow-up notes or assigned owner..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                >
                  Delete Enquiry
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveNotes}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
