import { useState } from 'react';
import { Database, History, Settings, Cpu, ChevronDown } from 'lucide-react';
import { DIALECTS } from '../utils/examples';

// Inline SVG Brain Circuit Logo
const BrainLogo = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="20" cy="20" r="18" stroke="#00D4FF" strokeWidth="1.5" />
    <path d="M13 20 Q20 10 27 20 Q20 30 13 20Z" fill="#00D4FF" fillOpacity="0.3" stroke="#00D4FF" strokeWidth="1" />
    <circle cx="13" cy="20" r="2" fill="#00D4FF" />
    <circle cx="27" cy="20" r="2" fill="#00D4FF" />
    <circle cx="20" cy="13" r="1.5" fill="#10B981" />
    <circle cx="20" cy="27" r="1.5" fill="#10B981" />
    <line x1="15" y1="20" x2="18" y2="20" stroke="#00D4FF" strokeWidth="1" />
    <line x1="22" y1="20" x2="25" y2="20" stroke="#00D4FF" strokeWidth="1" />
    <line x1="20" y1="15" x2="20" y2="18" stroke="#10B981" strokeWidth="1" />
    <line x1="20" y1="22" x2="20" y2="25" stroke="#10B981" strokeWidth="1" />
    <path d="M8 14 L11 14 L11 17" stroke="#00D4FF" strokeWidth="1" fill="none" />
    <path d="M32 14 L29 14 L29 17" stroke="#00D4FF" strokeWidth="1" fill="none" />
    <path d="M8 26 L11 26 L11 23" stroke="#00D4FF" strokeWidth="1" fill="none" />
    <path d="M32 26 L29 26 L29 23" stroke="#00D4FF" strokeWidth="1" fill="none" />
  </svg>
);

export default function Header({
  dialect,
  setDialect,
  onHistoryClick,
  onSettingsClick,
  apiKey,
  historyCount,
}) {
  const [dialectOpen, setDialectOpen] = useState(false);

  return (
    <header className="h-14 bg-navy-900 border-b border-navy-600 flex items-center px-4 gap-4 z-50 sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 flex-shrink-0">
        <BrainLogo className="w-8 h-8" />
        <div className="leading-tight">
          <div className="text-sm font-bold text-gradient tracking-wide">QuerySense</div>
          <div className="text-[10px] text-gray-500 -mt-0.5">AI SQL Optimizer</div>
        </div>
      </div>

      <div className="h-6 w-px bg-navy-600 mx-2" />

      {/* DB Dialect Selector */}
      <div className="relative">
        <button
          id="dialect-selector"
          onClick={() => setDialectOpen(v => !v)}
          aria-haspopup="listbox"
          aria-expanded={dialectOpen}
          aria-label="Select database dialect"
          className="flex items-center gap-2 bg-navy-800 border border-navy-600 rounded-lg px-3 py-1.5 text-sm text-gray-200 hover:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-colors"
        >
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span>{dialect}</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>
        {dialectOpen && (
          <div 
            className="absolute top-full left-0 mt-1 w-40 bg-navy-800 border border-navy-600 rounded-lg shadow-card z-50 overflow-hidden"
            role="listbox"
            tabIndex={-1}
          >
            {DIALECTS.map(d => (
              <button
                key={d}
                role="option"
                aria-selected={d === dialect}
                onClick={() => { setDialect(d); setDialectOpen(false); }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-navy-700 transition-colors focus:bg-navy-700 focus:outline-none ${
                  d === dialect ? 'text-cyan-400' : 'text-gray-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Right controls */}
      <div className="flex items-center gap-1">
        {/* API Key indicator */}
        <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full border ${
          apiKey ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10' 
                 : 'text-red-400 border-red-400/30 bg-red-400/10'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-emerald-400' : 'bg-red-400'} animate-pulse`} />
          {apiKey ? 'API Connected' : 'No API Key'}
        </div>

        <button
          id="history-btn"
          onClick={onHistoryClick}
          className="btn-ghost relative"
        >
          <History className="w-4 h-4" />
          <span>History</span>
          {historyCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-400 text-navy-950 text-[10px] font-bold rounded-full flex items-center justify-center">
              {historyCount}
            </span>
          )}
        </button>

        <button
          id="settings-btn"
          onClick={onSettingsClick}
          className="btn-ghost"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </div>
    </header>
  );
}
