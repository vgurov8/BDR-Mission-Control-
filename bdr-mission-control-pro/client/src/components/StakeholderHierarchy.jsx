import React from 'react';
import { apiPatch, apiPost } from '../hooks/useApi';
import StatusBadge from './StatusBadge';
import InlineEdit from './InlineEdit';

const LEVEL_LABELS = { 1: 'C-SUITE', 2: 'VP LEVEL', 3: 'DIRECTOR/MANAGER', 4: 'INDIVIDUAL CONTRIBUTOR' };
const LEVEL_COLORS = { 1: '#ffcc00', 2: '#ff88ff', 3: '#00ccff', 4: '#00ff88' };

const STATUS_ICONS = {
  CHAMPION: '⬆',
  NEUTRAL:  '→',
  BLOCKER:  '⬇',
  UNKNOWN:  '?',
};

function StakeholderCard({ stakeholder, onUpdate }) {
  async function patch(field, value) {
    try {
      const updated = await apiPatch(`/api/stakeholders/${stakeholder.id}`, { [field]: value });
      onUpdate(updated);
    } catch (e) { console.error(e); }
  }

  const levelColor = LEVEL_COLORS[stakeholder.hierarchy_level] || '#666680';

  return (
    <div
      className="glass-card p-4 border-l-2 transition-all hover:border-l-4"
      style={{ borderLeftColor: levelColor }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-lg" title={stakeholder.status}>{STATUS_ICONS[stakeholder.status]}</span>
            <InlineEdit
              value={stakeholder.name}
              onSave={val => patch('name', val)}
              className="text-white/90 font-semibold text-sm"
            />
          </div>
          <InlineEdit
            value={stakeholder.title}
            onSave={val => patch('title', val)}
            placeholder="Add title..."
            className="text-white/50 text-xs"
          />
        </div>
        <StatusBadge
          value={stakeholder.status}
          type="stakeholder_status"
          onToggle={val => patch('status', val)}
        />
      </div>

      {/* Notes */}
      <div className="mt-3 border-t border-white/5 pt-3">
        <InlineEdit
          value={stakeholder.notes}
          onSave={val => patch('notes', val)}
          placeholder="Add intelligence notes..."
          multiline
          className="text-xs text-white/40 leading-relaxed"
        />
      </div>
    </div>
  );
}

export default function StakeholderHierarchy({ stakeholders, onUpdate, accountId, onAdd }) {
  // Group by hierarchy level
  const levels = [1, 2, 3, 4];
  const grouped = levels.reduce((acc, lvl) => {
    acc[lvl] = stakeholders.filter(s => s.hierarchy_level === lvl);
    return acc;
  }, {});

  async function addStakeholder(level) {
    try {
      const sh = await apiPost('/api/stakeholders', {
        account_id: accountId,
        name: 'New Contact',
        title: '',
        hierarchy_level: level,
        status: 'UNKNOWN',
        notes: '',
      });
      onAdd(sh);
    } catch (e) { console.error(e); }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-neon-cyan/30 to-transparent" />
        <span className="text-neon-cyan/60 text-xs font-mono tracking-[0.3em]">STAKEHOLDER HIERARCHY</span>
        <div className="h-px flex-1 bg-gradient-to-l from-neon-cyan/30 to-transparent" />
      </div>

      {levels.map(level => {
        const levelStakeholders = grouped[level];
        const color = LEVEL_COLORS[level];
        return (
          <div key={level}>
            {/* Level header */}
            <div className="flex items-center gap-3 mb-3">
              <div
                className="px-2 py-0.5 rounded text-xs font-bold tracking-widest"
                style={{ color, backgroundColor: `${color}15`, border: `1px solid ${color}33` }}
              >
                {LEVEL_LABELS[level]}
              </div>
              <div className="h-px flex-1" style={{ backgroundColor: `${color}20` }} />
              <button
                onClick={() => addStakeholder(level)}
                className="text-xs font-mono text-white/25 hover:text-white/60 transition-colors"
              >
                + ADD
              </button>
            </div>

            {/* Stakeholder cards */}
            {levelStakeholders.length === 0 ? (
              <div className="text-white/20 text-xs font-mono pl-2 py-2">No stakeholders mapped at this level</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {levelStakeholders.map(sh => (
                  <StakeholderCard key={sh.id} stakeholder={sh} onUpdate={onUpdate} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
