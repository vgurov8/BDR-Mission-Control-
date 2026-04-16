import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import CircularProgress from './CircularProgress';

const STATUS_COLORS = {
  ACTIVE:      '#00ff88',
  NURTURE:     '#00ccff',
  STALLED:     '#ffcc00',
  CLOSED_WON:  '#44ffcc',
  CLOSED_LOST: '#666680',
};

function StatPill({ label, value, color }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 4px ${color}` }} />
      <span className="text-white/40 text-xs">{label}</span>
      <span className="text-xs font-semibold" style={{ color }}>{value}</span>
    </div>
  );
}

function AECard({ ae, onClick }) {
  const activeRatio = ae.total_accounts > 0
    ? Math.round((ae.active_accounts / ae.total_accounts) * 100)
    : 0;

  const hasOverdue = ae.overdue_count > 0;

  return (
    <button
      onClick={() => onClick(ae)}
      className={`glass-card p-6 text-left w-full transition-all duration-300
        hover:border-white/10 hover:scale-[1.02] group
        ${hasOverdue ? 'overdue-glow border-danger/30' : 'border-white/5'}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-noir-950 font-bold text-sm mb-2"
            style={{ backgroundColor: ae.color_accent, boxShadow: `0 0 12px ${ae.color_accent}66` }}
          >
            {ae.avatar_initials}
          </div>
          <div className="text-white/90 font-semibold text-sm tracking-wide">{ae.name}</div>
          {hasOverdue && (
            <div className="flex items-center gap-1 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
              <span className="text-danger text-xs font-mono">{ae.overdue_count} OVERDUE</span>
            </div>
          )}
        </div>

        {/* Circular progress ring */}
        <CircularProgress value={activeRatio} size={80} strokeWidth={6} color={ae.color_accent}>
          <div className="text-center">
            <div className="text-xs font-bold" style={{ color: ae.color_accent }}>{activeRatio}%</div>
            <div className="text-white/30 text-xs leading-none">active</div>
          </div>
        </CircularProgress>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-y-2 gap-x-4 mb-4">
        <StatPill label="Total" value={ae.total_accounts} color={ae.color_accent} />
        <StatPill label="Active" value={ae.active_accounts} color="#00ff88" />
        <StatPill label="Won" value={ae.won_accounts} color="#44ffcc" />
        <StatPill label="Stalled" value={ae.stalled_accounts} color="#ffcc00" />
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-noir-600 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${activeRatio}%`,
            backgroundColor: ae.color_accent,
            boxShadow: `0 0 8px ${ae.color_accent}88`,
          }}
        />
      </div>

      <div className="mt-3 text-white/20 text-xs group-hover:text-white/40 transition-colors tracking-widest">
        CLICK TO DRILL DOWN →
      </div>
    </button>
  );
}

export default function GlobalPulse() {
  const { data: aes, loading, error, refetch } = useApi('/api/aes');
  const navigate = useNavigate();

  const totalOverdue = aes ? aes.reduce((sum, ae) => sum + (ae.overdue_count || 0), 0) : 0;
  const totalAccounts = aes ? aes.reduce((sum, ae) => sum + (ae.total_accounts || 0), 0) : 0;
  const totalActive = aes ? aes.reduce((sum, ae) => sum + (ae.active_accounts || 0), 0) : 0;

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px flex-1 bg-gradient-to-r from-neon-green/40 to-transparent" />
          <span className="text-neon-green/60 text-xs font-mono tracking-[0.3em]">GLOBAL PULSE GRID</span>
          <div className="h-px flex-1 bg-gradient-to-l from-neon-green/40 to-transparent" />
        </div>
        <h1 className="text-2xl font-bold text-white/90 tracking-wide text-center">
          Account Executive Command Center
        </h1>
        <p className="text-center text-white/30 text-xs mt-1 font-mono tracking-widest">
          {totalActive} ACTIVE / {totalAccounts} TOTAL ACCOUNTS
          {totalOverdue > 0 && <span className="text-danger ml-3">⚠ {totalOverdue} OVERDUE NEXT STEPS</span>}
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="glass-card border-danger/30 p-6 text-center mb-6">
          <p className="text-danger font-mono text-sm">CONNECTION ERROR: {error}</p>
          <button onClick={refetch} className="mt-3 text-neon-cyan text-xs hover:underline">RETRY</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card p-6 animate-pulse">
              <div className="h-4 bg-white/5 rounded mb-4 w-1/2" />
              <div className="h-20 bg-white/5 rounded mb-4" />
              <div className="h-2 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* AE Cards Grid */}
      {!loading && aes && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {aes.map(ae => (
            <AECard
              key={ae.id}
              ae={ae}
              onClick={() => navigate(`/ae/${ae.id}`)}
            />
          ))}
        </div>
      )}

      {/* Footer status */}
      <div className="mt-12 text-center text-white/15 text-xs font-mono tracking-widest">
        MISSION.DB — WAL MODE — FULLY PERSISTENT
      </div>
    </div>
  );
}
