import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApi, apiPatch } from '../hooks/useApi';
import StatusBadge from './StatusBadge';
import InlineEdit from './InlineEdit';
import StakeholderHierarchy from './StakeholderHierarchy';

function isOverdue(dateStr, status) {
  if (!dateStr || ['CLOSED_WON','CLOSED_LOST'].includes(status)) return false;
  return new Date(dateStr) < new Date(new Date().toDateString());
}

export default function AccountView() {
  const { aeId, accountId } = useParams();
  const { data: ae } = useApi(`/api/aes/${aeId}`);
  const { data: rawAccount, loading } = useApi(`/api/accounts/${accountId}`);

  const [account, setAccount] = useState(null);
  const [stakeholders, setStakeholders] = useState(null);

  const displayAccount = account || rawAccount;
  const displayStakeholders = stakeholders || rawAccount?.stakeholders || [];

  async function patchAccount(field, value) {
    try {
      const updated = await apiPatch(`/api/accounts/${accountId}`, { [field]: value });
      setAccount(updated);
    } catch (e) { console.error(e); }
  }

  function handleStakeholderUpdate(updated) {
    setStakeholders(prev => {
      const base = prev || rawAccount?.stakeholders || [];
      return base.map(s => s.id === updated.id ? updated : s);
    });
  }

  function handleStakeholderAdd(newSh) {
    setStakeholders(prev => {
      const base = prev || rawAccount?.stakeholders || [];
      return [...base, newSh];
    });
  }

  if (loading || !displayAccount) {
    return (
      <div className="max-w-screen-xl mx-auto px-6 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-white/5 rounded w-1/3" />
          <div className="h-8 bg-white/5 rounded w-1/2" />
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </div>
    );
  }

  const overdue = isOverdue(displayAccount.next_step_date, displayAccount.status);

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-white/30 mb-6">
        <Link to="/" className="hover:text-neon-cyan transition-colors">MISSION CONTROL</Link>
        <span>/</span>
        {ae && (
          <>
            <Link to={`/ae/${aeId}`} className="hover:text-neon-cyan transition-colors" style={{ color: ae.color_accent }}>
              {ae.name.toUpperCase()}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-white/60">{displayAccount.name.toUpperCase()}</span>
      </div>

      {/* Account header */}
      <div className={`glass-card p-6 mb-6 ${overdue ? 'overdue-glow border-danger/30' : ''}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-xl font-bold text-white/95">
                <InlineEdit
                  value={displayAccount.name}
                  onSave={val => patchAccount('name', val)}
                  className="text-xl font-bold"
                />
              </h1>
              {overdue && (
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-danger/10 border border-danger/30">
                  <div className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
                  <span className="text-danger text-xs font-mono font-bold">NEXT STEP OVERDUE</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <StatusBadge
                value={displayAccount.status}
                type="account_status"
                onToggle={val => patchAccount('status', val)}
              />
              <StatusBadge
                value={displayAccount.priority}
                type="priority"
                onToggle={val => patchAccount('priority', val)}
              />
            </div>
          </div>

          <div className="text-right text-xs font-mono text-white/30">
            <div>UPDATED</div>
            <div className="text-white/50">{displayAccount.updated_at?.split('T')[0] || displayAccount.updated_at?.split(' ')[0] || '—'}</div>
          </div>
        </div>

        {/* Macro Goal */}
        <div className="mt-5">
          <div className="text-xs font-mono text-white/30 tracking-widest mb-1">MACRO GOAL</div>
          <InlineEdit
            value={displayAccount.macro_goal}
            onSave={val => patchAccount('macro_goal', val)}
            placeholder="Define the macro goal for this account..."
            className="text-white/70 text-sm leading-relaxed"
          />
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Next Step */}
        <div className="glass-card p-5">
          <div className="text-xs font-mono text-white/30 tracking-widest mb-3">NEXT STEP</div>
          <InlineEdit
            value={displayAccount.next_step}
            onSave={val => patchAccount('next_step', val)}
            placeholder="What's the next action?"
            className={`text-sm ${overdue ? 'text-danger' : 'text-white/70'}`}
          />
          <div className="mt-4 flex items-center gap-3">
            <div className="text-xs font-mono text-white/30">DUE DATE</div>
            <input
              type="date"
              defaultValue={displayAccount.next_step_date || ''}
              onChange={e => patchAccount('next_step_date', e.target.value || null)}
              className={`bg-transparent border-b text-xs font-mono
                ${overdue ? 'border-danger/40 text-danger' : 'border-white/10 text-white/50'}
                focus:outline-none focus:border-neon-cyan/60 transition-colors`}
            />
          </div>
        </div>

        {/* Intel Notes */}
        <div className="glass-card p-5">
          <div className="text-xs font-mono text-white/30 tracking-widest mb-3">INTELLIGENCE NOTES</div>
          <InlineEdit
            value={displayAccount.notes}
            onSave={val => patchAccount('notes', val)}
            placeholder="Record intelligence, context, and strategy..."
            multiline
            className="text-sm text-white/60 leading-relaxed"
          />
        </div>
      </div>

      {/* Stakeholder Hierarchy */}
      <StakeholderHierarchy
        stakeholders={displayStakeholders}
        onUpdate={handleStakeholderUpdate}
        onAdd={handleStakeholderAdd}
        accountId={parseInt(accountId)}
      />
    </div>
  );
}
