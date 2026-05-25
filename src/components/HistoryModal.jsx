import { useEffect } from 'react';
import { X, Clock, Database, Trash2, History } from 'lucide-react';

function GradeBadge({ grade }) {
  const colors = {
    A: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
    B: 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10',
    C: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
    D: 'text-orange-400 border-orange-400/30 bg-orange-400/10',
    F: 'text-red-400 border-red-400/30 bg-red-400/10',
  };
  return (
    <span className={`text-xs font-bold border px-1.5 py-0.5 rounded ${colors[grade] || colors.F}`}>
      {grade}
    </span>
  );
}

export default function HistoryModal({ history, onClose, onRestore, onClear }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-xl glass-card flex flex-col focus:outline-none"
        style={{ maxHeight: '80vh' }}
        onClick={e => e.stopPropagation()}
        tabIndex={-1}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-navy-600 flex-shrink-0">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-sm text-gray-100">Query History</span>
            <span className="text-xs text-gray-500">({history.length} entries)</span>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClear}
                className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors px-2 py-1 rounded hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            )}
            <button
              onClick={onClose}
              className="btn-ghost p-1.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {history.length === 0 ? (
            <div className="text-center py-12 text-gray-600 text-sm">
              No history yet. Analyze a query to see it here.
            </div>
          ) : (
            history.map(entry => (
              <button
                key={entry.id}
                onClick={() => { onRestore(entry); onClose(); }}
                className="w-full text-left glass-card p-3 hover:border-cyan-400/40 hover:bg-navy-700/30 transition-all group"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <code className="text-xs font-mono text-gray-300 line-clamp-1 flex-1">
                    {entry.sql}
                  </code>
                  <GradeBadge grade={entry.grade} />
                </div>
                <div className="flex items-center gap-3 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1">
                    <Database className="w-3 h-3" />
                    {entry.dialect}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {entry.timestamp}
                  </span>
                  <span className="ml-auto text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    Restore →
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
