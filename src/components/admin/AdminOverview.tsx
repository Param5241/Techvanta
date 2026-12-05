import React from 'react';
import {
  ArrowRight,
  FileEdit,
  Layers,
  MessageSquare,
  PlusCircle,
  Users,
} from 'lucide-react';
import type { AdminOverviewData, ContactEnquiryItem } from '../../types/site';

export type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'content'
  | 'services-tech'
  | 'media'
  | 'users-settings';

interface AdminOverviewProps {
  overview: AdminOverviewData | null;
  loading: boolean;
  onNavigateTab: (tab: AdminTab) => void;
  onSelectEnquiry: (enquiry: ContactEnquiryItem) => void;
}

export function AdminOverview({
  overview,
  loading,
  onNavigateTab,
  onSelectEnquiry,
}: AdminOverviewProps) {
  if (loading || !overview) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border border-slate-200 bg-white animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Enquiries</span>
            <MessageSquare className="w-4 h-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-950 tabular-nums">
            {overview.totalEnquiries}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {overview.completedEnquiries} completed · {overview.inProgressEnquiries} in progress
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>New Enquiries</span>
            <MessageSquare className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-950 tabular-nums">
            {overview.newEnquiries}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting initial review</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('users-settings')}
          className="text-left rounded-xl border border-slate-200 bg-white hover:border-blue-400 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Registered Users</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-950 tabular-nums">
            {overview.totalUsers}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {overview.standardUsers} clients · {overview.adminUsers} admins · {overview.activeUsers}{' '}
            active
          </p>
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Content Overview</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-950 tabular-nums">
            {overview.totalServices} / {overview.totalTechnologies}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Services · Technologies published
          </p>
        </div>
      </div>

      {/* Quick Management Actions */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Quick Management Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('content')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white hover:border-blue-400 px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <FileEdit className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-sm font-medium text-slate-900">Edit Website Copy</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('services-tech')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white hover:border-blue-400 px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <PlusCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-sm font-medium text-slate-900">Manage Services & Tech</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('enquiries')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white hover:border-blue-400 px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-sm font-medium text-slate-900">Review Enquiries</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('users-settings')}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white hover:border-blue-400 px-4 py-3.5 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-sm font-medium text-slate-900">
                Registered Users ({overview.totalUsers})
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Registered Users Breakdown & Recent Registrations */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-950">Registered Users Overview</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live account counts across all client and administrator registrations
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('users-settings')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap cursor-pointer"
          >
            Manage All Users
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/70">
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Total Registered</p>
            <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums">
              {overview.totalUsers}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Client Accounts</p>
            <p className="mt-1 text-2xl font-bold text-blue-700 tabular-nums">
              {overview.standardUsers}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Administrators</p>
            <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums">
              {overview.adminUsers}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Active</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
              {overview.activeUsers}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Deactivated</p>
            <p className="mt-1 text-2xl font-bold text-slate-700 tabular-nums">
              {overview.inactiveUsers}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-slate-500">Email / Google</p>
            <p className="mt-1 text-2xl font-bold text-slate-950 tabular-nums">
              {overview.emailUsers} / {overview.googleUsers}
            </p>
          </div>
        </div>

        {overview.recentUsers.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No registered users yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 px-6">Name & Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Sign-In Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {overview.recentUsers.map((account) => (
                  <tr key={account.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-6">
                      <p className="font-medium text-slate-900">{account.name}</p>
                      <p className="text-xs text-slate-500">{account.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold capitalize text-slate-700">
                      {account.role}
                    </td>
                    <td className="py-3 px-4 text-xs capitalize text-slate-600">
                      {account.authProvider}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span className={account.isActive ? 'text-emerald-700' : 'text-red-600'}>
                        {account.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right text-xs text-slate-500 tabular-nums">
                      {new Date(account.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Contact Messages */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-950">Recent Contact Messages</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest submissions from the public Contact Us form
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('enquiries')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            View All Enquiries
          </button>
        </div>

        {overview.recentEnquiries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900">No contact enquiries yet</p>
            <p className="text-xs text-slate-500">
              Submissions from the Contact Us page will appear here immediately.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 px-6">Sender</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Received</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {overview.recentEnquiries.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-6">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.email}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{item.subject}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold ${
                          item.status === 'New'
                            ? 'text-amber-700'
                            : item.status === 'In Progress'
                            ? 'text-blue-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectEnquiry(item);
                          onNavigateTab('enquiries');
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
