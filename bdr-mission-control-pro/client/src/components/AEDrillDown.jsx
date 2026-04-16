import React, { useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApi, apiPatch } from '../hooks/useApi';
import StatusBadge from './StatusBadge';
import InlineEdit from './InlineEdit';

const PRIORITY_COLORS = { HIGH: '#ff2244', MEDIUM: '#ffcc00', LOW: '#444466' };

function isOverdue(dateStr, status) {
  if (!dateStr || ['CLOSED_WON','CLOSED_LOST'].includes(status)) return false;
  return new Date(dateStr) < new Date(new Date().toDateString());
}

function AccountRow({ account, aeId, onUpdate }) {
  const navigate = useNavigate();
  const overdue = isOverdue(account.next_step_date, account.status);

  async function patch(field, value) {
    try {
      const updated = await apiPatch(`/api/accounts/${account.id}`, { [field]: value });
      onUpdate(updated);
    } catch (e) { console.error(e); }
  }

  return (
    <tr
      className={`group border-b border-white/5 transition-colors
        ${overdue ? 'bg-danger/5 hover:bg-danger/10' : 'hover:bg-white/[0.02]'}`}
    >
      {/* Priority indicator */}
      <td className="pl-4 pr-2 py-3 w-1">
        <div
          className="w-1 h-8 rounded-full"
          style={{
            backgroundColor: PRIORITY_COLORS[account.priority],
            boxShadow: overdue ? '0 0 6px #ff2244' : `0 0 4px ${PRIORITY_COLORS[account.priority]}66`,
          }}
        />
      </td>

      {/* Account name — clickable to drill down */}
      <td className="px-4 py-3">
        <button
          onClick={() => navigate(`/ae/${aeId}/account/${account.id}`)}
          className="text-left text-white/80 hover:text-neon-cyan font-mono text-sm transition-colors tracking-wide"
        >
          {account.name}
          {overdue && <span className="ml-2 text-danger text-xs animate-pulse">⚠ OVERDUE</span>}
        </button>
      </td>

      {/* Status badge */}
      <td className="px-3 py-3">
        <StatusBadge
          value={account.status}
          type="account_status"
          onToggle={val => patch('status', val)}
        />
      </td>

      {/* Priority badge */}
      <td className="px-3 py-3">
        <StatusBadge
          value={account.priority}
          type="priority"
          onToggle={val => patch('priority', val)}
        />
      </td>

      {/* Next Step — inline edit */}
      <td className="px-3 py-3 max-w-xs">
        <InlineEdit
          value={account.next_step}
          onSave={val => patch('next_step', val)}
          placeholder="Add next step..."
          className="text-xs text-white/60"
        />
      </td>

      {/* Next Step Date */}
      <td className="px-3 py-3">
        <input
          type="date"
          defaultValue={account.next_step_date || ''}
          onChange={e => patch('next_step_date', e.target.value || null)}
          className={`bg-transparent border-b text-xs font-mono
            ${overdue ? 'border-danger/40 text-danger' : 'border-white/10 text-white/40'}
            focus:outline-none focus:border-neon-cyan/60 transition-colors`}
        />
      </td>

      {/* Detail arrow */}
      <td className="pr-4 py-3 text-right">
        <button
          onClick={() => navigate(`/ae/${aeId}/account/${account.id}`)}
          className="text-white/20 group-hover:text-neon-cyan text-xs transition-colors"
        >
          →
        </button>
      </td>
    </tr>
  );
}

export default function AEDrillDown() {
  const { aeId } = useParams();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [accounts, setAccounts] = useState(null);

  const { data: ae } = useApi(`/api/aes/${aeId}`);

  const queryString = `/api/accounts?ae_id=${aeId}&page=${page}&limit=25${statusFilter ? `&status=${statusFilter}` : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`;
  const { data: result, loading } = useApi(queryString, [page, search, statusFilter]);

  // Merge API data with local optimistic updates
  const displayAccounts = accounts || result?.accounts || [];

  function handleUpdate(updated) {
    setAccounts(prev => {
      const base = prev || result?.accounts || [];
      return base.map(a => a.id === updated.id ? updated : a);
    });
  }

  // Reset local state when filter changes
  const handleSearch = useCallback((val) => {
    setSearch(val);
    setPage(1);
    setAccounts(null);
  }, []);

  const handleStatus = useCallback((val) => {
    setStatusFilter(val);
    setPage(1);
    setAccounts(null);
  }, []);

  if (!ae) return (
    <div className="max-w-screen-xl mx-auto px-6 py-8 text-white/40 font-mono text-sm">Loading...</div>
  );

  const total = result?.total || 0;
  const totalPages = Math.ceil(total / 25);
  const overdueCount = displayAccounts.filter(a => isOverdue(a.next_step_date, a.status)).length;

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-white/30 mb-6">
        <Link to="/" className="hover:text-neon-cyan transition-colors">MISSION CONTROL</Link>
        <span>/</span>
        <span style={{ color: ae.color_accent }}>{ae.name.toUpperCase()}</span>
      </div>

      {/* AE Header */}
      <div className="flex items-center gap-5 mb-8">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-noir-950 font-bold text-lg"
          style={{ backgroundColor: ae.color_accent, boxShadow: `0 0 20px ${ae.color_accent}66` }}
        >
          {ae.avatar_initials}
        </div>
        <div>
          <h1 className="text-xl font-bold text-white/90 tracking-wide">{ae.name}</h1>
          <p className="text-white/40 text-xs font-mono mt-0.5">
            {total} accounts
            {overdueCount > 0 && <span className="text-danger ml-3">⚠ {overdueCount} overdue on this page</span>}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search accounts..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          className="bg-noir-800 border border-white/10 rounded-lg px-4 py-2 text-sm font-mono
            text-white/70 placeholder-white/20 focus:outline-none focus:border-neon-cyan/40 w-60"
        />
        <select
          value={statusFilter}
          onChange={e => handleStatus(e.target.value)}
          className="bg-noir-800 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono
            text-white/60 focus:outline-none focus:border-neon-cyan/40"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="NURTURE">Nurture</option>
          <option value="STALLED">Stalled</option>
          <option value="CLOSED_WON">Closed Won</option>
          <option value="CLOSED_LOST">Closed Lost</option>
        </select>
      </div>

      {/* Accounts Table */}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="pl-4 pr-2 py-3 w-1" />
              <th className="px-4 py-3 text-left text-xs font-mono text-white/30 tracking-widest">ACCOUNT</th>
              <th className="px-3 py-3 text-left text-xs font-mono text-white/30 tracking-widest">STATUS</th>
              <th className="px-3 py-3 text-left text-xs font-mono text-white/30 tracking-widest">PRIORITY</th>
              <th className="px-3 py-3 text-left text-xs font-mono text-white/30 tracking-widest">NEXT STEP</th>
              <th className="px-3 py-3 text-left text-xs font-mono text-white/30 tracking-widest">DUE DATE</th>
              <th className="pr-4 py-3 w-6" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(8)].map((_, i) => (
                <tr key={i} className="border-b border-white/5">
                  <td colSpan={7} className="px-4 py-3">
                    <div className="h-4 bg-white/5 rounded animate-pulse" style={{ width: `${60 + (i * 7) % 30}%` }} />
                  </td>
                </tr>
              ))
            ) : displayAccounts.map(account => (
              <AccountRow
                key={account.id}
                account={account}
                aeId={aeId}
                onUpdate={handleUpdate}
              />
            ))}
          </tbody>
        </table>

        {!loading && displayAccounts.length === 0 && (
          <div className="text-center py-12 text-white/25 font-mono text-sm">
            NO ACCOUNTS MATCH CURRENT FILTERS
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => { setPage(p => Math.max(1, p - 1)); setAccounts(null); }}
            disabled={page === 1}
            className="px-4 py-2 text-xs font-mono text-white/40 hover:text-neon-cyan
              disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          >
            ← PREV
          </button>
          <span className="text-xs font-mono text-white/30">
            PAGE {page} / {totalPages} ({total} ACCOUNTS)
          </span>
          <button
            onClick={() => { setPage(p => Math.min(totalPages, p + 1)); setAccounts(null); }}
            disabled={page === totalPages}
            className="px-4 py-2 text-xs font-mono text-white/40 hover:text-neon-cyan
              disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          >
            NEXT →
          </button>
        </div>
      )}
    </div>
  );
}
