import React, { useState, useRef, useEffect } from 'react';

const STATUS_CONFIG = {
  ACTIVE:      { label: 'ACTIVE',      color: '#00ff88', bg: 'rgba(0,255,136,0.12)' },
  NURTURE:     { label: 'NURTURE',     color: '#00ccff', bg: 'rgba(0,204,255,0.12)' },
  STALLED:     { label: 'STALLED',     color: '#ffcc00', bg: 'rgba(255,204,0,0.12)' },
  CLOSED_WON:  { label: 'CLOSED WON',  color: '#44ffcc', bg: 'rgba(68,255,204,0.12)' },
  CLOSED_LOST: { label: 'CLOSED LOST', color: '#666680', bg: 'rgba(102,102,128,0.12)' },
};

const PRIORITY_CONFIG = {
  HIGH:   { label: 'HIGH',   color: '#ff2244', bg: 'rgba(255,34,68,0.12)' },
  MEDIUM: { label: 'MED',    color: '#ffcc00', bg: 'rgba(255,204,0,0.12)' },
  LOW:    { label: 'LOW',    color: '#444466', bg: 'rgba(68,68,102,0.12)' },
};

const STAKEHOLDER_STATUS = {
  CHAMPION: { label: 'CHAMPION', color: '#00ff88', bg: 'rgba(0,255,136,0.12)' },
  NEUTRAL:  { label: 'NEUTRAL',  color: '#00ccff', bg: 'rgba(0,204,255,0.12)' },
  BLOCKER:  { label: 'BLOCKER',  color: '#ff2244', bg: 'rgba(255,34,68,0.12)' },
  UNKNOWN:  { label: 'UNKNOWN',  color: '#666680', bg: 'rgba(102,102,128,0.12)' },
};

const CONFIG_MAP = {
  account_status: STATUS_CONFIG,
  priority: PRIORITY_CONFIG,
  stakeholder_status: STAKEHOLDER_STATUS,
};

const ORDER_MAP = {
  account_status: ['ACTIVE','NURTURE','STALLED','CLOSED_WON','CLOSED_LOST'],
  priority: ['HIGH','MEDIUM','LOW'],
  stakeholder_status: ['CHAMPION','NEUTRAL','BLOCKER','UNKNOWN'],
};

export default function StatusBadge({ value, type = 'account_status', onToggle }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const config = CONFIG_MAP[type];
  const current = config[value] || { label: value, color: '#888', bg: 'rgba(136,136,136,0.1)' };
  const options = ORDER_MAP[type];

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function select(val) {
    setOpen(false);
    if (val !== value) onToggle(val);
  }

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="status-badge"
        style={{ color: current.color, backgroundColor: current.bg, border: `1px solid ${current.color}33` }}
      >
        {current.label}
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 mt-1 min-w-[130px] glass-card border border-white/10 rounded-lg overflow-hidden shadow-2xl">
          {options.map(opt => {
            const cfg = config[opt];
            return (
              <button
                key={opt}
                onClick={() => select(opt)}
                className="w-full text-left px-3 py-2 text-xs font-semibold tracking-wider transition-colors hover:bg-white/5"
                style={{ color: cfg.color }}
              >
                {opt === value ? '▸ ' : '  '}{cfg.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
