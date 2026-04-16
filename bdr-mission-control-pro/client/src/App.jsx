import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import GlobalPulse from './components/GlobalPulse';
import AEDrillDown from './components/AEDrillDown';
import AccountView from './components/AccountView';

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-noir-950 scanline-overlay">
      {/* Top nav */}
      <nav className="border-b border-white/5 bg-noir-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-7 h-7 rounded border border-neon-green/40 flex items-center justify-center">
              <div className="w-3 h-3 bg-neon-green rounded-sm shadow-neon-green" />
            </div>
            <span className="text-neon-green font-mono font-semibold tracking-widest text-sm uppercase">
              BDR Mission Control Pro
            </span>
          </Link>
          <div className="flex items-center gap-6 text-xs font-mono tracking-widest text-white/30">
            <span className="text-neon-green/60">SYSTEM ONLINE</span>
            <span>{new Date().toISOString().split('T')[0]}</span>
          </div>
        </div>
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<GlobalPulse />} />
        <Route path="/ae/:aeId" element={<AEDrillDown />} />
        <Route path="/ae/:aeId/account/:accountId" element={<AccountView />} />
      </Routes>
    </div>
  );
}
