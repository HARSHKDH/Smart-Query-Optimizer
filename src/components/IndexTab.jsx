import { useState } from 'react';
import { Copy, Check, ChevronDown, ChevronRight, Zap, Table2, Tag } from 'lucide-react';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="btn-outline text-xs"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied! ✓' : 'Copy DDL'}
    </button>
  );
}

const PRIORITY_CONFIG = {
  must_have: {
    badge: 'badge-must',
    label: 'MUST HAVE',
    borderColor: 'border-l-red-500',
    sortOrder: 0,
  },
  recommended: {
    badge: 'badge-recommended',
    label: 'RECOMMENDED',
    borderColor: 'border-l-amber-500',
    sortOrder: 1,
  },
  optional: {
    badge: 'badge-optional',
    label: 'OPTIONAL',
    borderColor: 'border-l-blue-500',
    sortOrder: 2,
  },
};

const INDEX_TYPE_ICONS = {
  btree: '🌳', hash: '#️⃣', gin: '🔍', gist: '📐',
  composite: '⛓️', partial: '✂️', covering: '📦',
};

function IndexCard({ rec, idx }) {
  const [open, setOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const cfg = PRIORITY_CONFIG[rec.priority] || PRIORITY_CONFIG.optional;

  return (
    <div
      className={`stagger-item glass-card overflow-hidden border-l-2 ${cfg.borderColor}`}
      style={{ animationDelay: `${idx * 80}ms` }}
    >
      <div className="p-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cfg.badge}>{cfg.label}</span>
            <span className="text-xs text-gray-500 font-mono">
              {INDEX_TYPE_ICONS[rec.index_type] || '📇'} {rec.index_type}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {rec.estimated_speedup}
            </span>
          </div>
        </div>

        {/* Table + columns */}
        <div className="flex items-center gap-2 mb-2">
          <Table2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          <span className="text-sm font-semibold text-gray-100">{rec.table}</span>
          <span className="text-gray-600">→</span>
          <div className="flex gap-1 flex-wrap">
            {(rec.columns || []).map(col => (
              <span key={col} className="flex items-center gap-1 text-xs bg-navy-900 border border-navy-600 text-gray-300 px-1.5 py-0.5 rounded">
                <Tag className="w-2.5 h-2.5" />
                {col}
              </span>
            ))}
          </div>
        </div>

        {/* Reason */}
        <p className="text-xs text-gray-400 mb-3">{rec.reason}</p>

        {/* DDL */}
        <div className="relative">
          <pre className="code-block text-xs text-emerald-300 whitespace-pre-wrap break-all pr-20">
            {rec.ddl}
          </pre>
          <div className="absolute top-2 right-2">
            <CopyButton text={rec.ddl} />
          </div>
        </div>

        {/* Production safety section */}
        <button
          onClick={() => setSafetyOpen(v => !v)}
          className="mt-2 w-full text-left flex items-center gap-1.5 text-xs text-gray-500 hover:text-cyan-400 transition-colors py-1"
        >
          {safetyOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          How to apply this safely in production
        </button>
        {safetyOpen && (
          <div className="mt-1 bg-navy-900 border border-navy-700 rounded-lg p-3 text-xs text-gray-400 space-y-1.5">
            <p>• Use <span className="text-cyan-400 font-mono">CREATE INDEX CONCURRENTLY</span> (PostgreSQL) or <span className="text-cyan-400 font-mono">ALGORITHM=INPLACE</span> (MySQL 5.6+) to avoid table locks.</p>
            <p>• Monitor index creation with <span className="text-cyan-400 font-mono">pg_stat_progress_create_index</span> or <span className="text-cyan-400 font-mono">SHOW PROCESSLIST</span>.</p>
            <p>• Validate with <span className="text-cyan-400 font-mono">EXPLAIN ANALYZE</span> before and after to confirm improvement.</p>
            <p>• Consider off-peak deployment to minimize I/O impact on production traffic.</p>
            <p>• Keep index selectivity in mind — low-cardinality columns may not benefit.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IndexTab({ analysis }) {
  if (!analysis) return null;

  const recs = [...(analysis.index_recommendations || [])].sort(
    (a, b) => (PRIORITY_CONFIG[a.priority]?.sortOrder ?? 99) - (PRIORITY_CONFIG[b.priority]?.sortOrder ?? 99)
  );

  const mustHave = recs.filter(r => r.priority === 'must_have').length;
  const recommended = recs.filter(r => r.priority === 'recommended').length;

  if (recs.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="text-4xl mb-3">✅</div>
        <div className="text-gray-300 font-semibold">No Index Recommendations</div>
        <div className="text-sm text-gray-500 mt-1">This query uses indexes efficiently.</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 animate-fade-in">
      {/* Summary */}
      <div className="glass-card p-3 flex items-center gap-4 flex-wrap">
        <div className="text-sm text-gray-300">
          <span className="text-2xl font-bold text-white">{recs.length}</span>
          <span className="ml-2">index{recs.length !== 1 ? 'es' : ''} recommended</span>
        </div>
        {mustHave > 0 && (
          <span className="badge-must">{mustHave} must-have</span>
        )}
        {recommended > 0 && (
          <span className="badge-recommended">{recommended} recommended</span>
        )}
        <div className="text-xs text-gray-500 ml-auto">Sorted by priority</div>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {recs.map((rec, i) => (
          <IndexCard key={i} rec={rec} idx={i} />
        ))}
      </div>
    </div>
  );
}
