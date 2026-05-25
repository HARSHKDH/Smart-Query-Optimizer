import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, XCircle, AlertTriangle, AlertOctagon, Info,
  TrendingDown, Search, Link, BookOpen, Zap, ChevronDown, ChevronRight
} from 'lucide-react';

// ─── Score Gauge (SVG) ──────────────────────────────────────────────────
function ScoreGauge({ score = 0, grade = 'F' }) {
  const [displayScore, setDisplayScore] = useState(0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  
  const gradeColors = {
    A: '#10B981', B: '#00D4FF', C: '#F59E0B', D: '#F97316', F: '#EF4444',
  };
  const color = gradeColors[grade] || '#EF4444';
  const dashOffset = circumference - (displayScore / 100) * circumference;

  useEffect(() => {
    let start = 0;
    const step = score / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(start));
      }
    }, 20);
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="140" viewBox="0 0 140 140">
        {/* Background ring */}
        <circle
          cx="70" cy="70" r={radius}
          fill="none" stroke="#1E2D45" strokeWidth="10"
        />
        {/* Score ring */}
        <circle
          cx="70" cy="70" r={radius}
          fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dashoffset 0.05s linear' }}
        />
        {/* Glow */}
        <circle
          cx="70" cy="70" r={radius}
          fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 70 70)"
          opacity="0.25"
          style={{ filter: 'blur(4px)', transition: 'stroke-dashoffset 0.05s linear' }}
        />
        {/* Score text */}
        <text x="70" y="65" textAnchor="middle" fill={color} fontSize="28" fontWeight="700" fontFamily="DM Sans">
          {displayScore}
        </text>
        <text x="70" y="82" textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="DM Sans">
          / 100
        </text>
      </svg>
      <div
        className="text-3xl font-bold -mt-2"
        style={{ color }}
      >
        {grade}
      </div>
      <div className="text-xs text-gray-500 mt-0.5">Performance Grade</div>
    </div>
  );
}

// ─── Severity Icon ────────────────────────────────────────────────────────
function SeverityIcon({ severity }) {
  if (severity === 'critical') return <AlertOctagon className="w-4 h-4 text-red-400 flex-shrink-0" />;
  if (severity === 'high') return <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0" />;
  if (severity === 'medium') return <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />;
  return <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />;
}

function SeverityBadge({ severity }) {
  const cls = {
    critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium', low: 'badge-low',
  }[severity] || 'badge-low';
  return <span className={cls}>{severity}</span>;
}

// ─── Location Icon ────────────────────────────────────────────────────────
function LocationIcon({ type }) {
  const t = type?.toLowerCase() || '';
  if (t.includes('scan') || t.includes('index')) return <Search className="w-3.5 h-3.5" />;
  if (t.includes('join') || t.includes('cartesian')) return <Link className="w-3.5 h-3.5" />;
  if (t.includes('n+1') || t.includes('pattern')) return <Zap className="w-3.5 h-3.5" />;
  return <TrendingDown className="w-3.5 h-3.5" />;
}

// ─── Bottleneck Card ──────────────────────────────────────────────────────
function BottleneckCard({ issue, idx }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`stagger-item glass-card overflow-hidden border-l-2 ${
        issue.severity === 'critical' ? 'border-l-red-500' :
        issue.severity === 'high' ? 'border-l-orange-500' :
        issue.severity === 'medium' ? 'border-l-amber-500' : 'border-l-blue-500'
      }`}
      style={{ animationDelay: `${idx * 80}ms` }}
    >
      <button
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-label={`Toggle bottleneck details for ${issue.type}`}
        className="w-full flex items-start gap-3 p-3 hover:bg-navy-700/30 transition-colors text-left focus:bg-navy-700/30 focus:outline-none"
      >
        <SeverityIcon severity={issue.severity} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-100">{issue.type}</span>
            <SeverityBadge severity={issue.severity} />
            {issue.location && (
              <span className="flex items-center gap-1 text-xs text-gray-500 border border-navy-600 px-1.5 py-0.5 rounded">
                <LocationIcon type={issue.type} />
                {issue.location}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2">{issue.description}</p>
        </div>
        {open
          ? <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
          : <ChevronRight className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />}
      </button>
      {open && (
        <div className="px-3 pb-3 pt-0 border-t border-navy-700">
          <div className="text-xs text-gray-300 mt-2 leading-relaxed">{issue.description}</div>
          {issue.impact && (
            <div className="mt-2 bg-navy-900 rounded-lg px-3 py-2 text-xs">
              <span className="text-amber-400 font-semibold">Impact at scale: </span>
              <span className="text-gray-400">{issue.impact}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Best Practices List ──────────────────────────────────────────────────
function BestPracticesList({ practices = [] }) {
  return (
    <div className="space-y-1.5">
      {practices.map((p, i) => (
        <div key={i} className="flex items-start gap-2.5 p-2.5 bg-navy-900 rounded-lg border border-navy-700">
          {p.passed
            ? <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            : <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />}
          <div>
            <div className="text-xs font-semibold text-gray-200">{p.rule}</div>
            <div className="text-xs text-gray-500 mt-0.5">{p.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Analysis Tab ─────────────────────────────────────────────────────
export default function AnalysisTab({ analysis }) {
  if (!analysis) return null;

  const passed = (analysis.best_practices || []).filter(p => p.passed).length;
  const total = (analysis.best_practices || []).length;

  return (
    <div className="space-y-5 p-4 animate-fade-in">
      {/* Score + Summary row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Gauge */}
        <div className="glass-card p-4 flex flex-col items-center justify-center">
          <ScoreGauge score={analysis.performance_score} grade={analysis.grade} />
        </div>

        {/* Summary */}
        <div className="glass-card p-4 lg:col-span-2">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Executive Summary</h3>
          <p className="text-sm text-gray-200 leading-relaxed">{analysis.summary}</p>
          
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3 mt-4">
            <StatBox
              label="Bottlenecks"
              value={analysis.bottlenecks?.length || 0}
              color={analysis.bottlenecks?.length > 0 ? 'text-red-400' : 'text-emerald-400'}
            />
            <StatBox
              label="Indexes Needed"
              value={analysis.index_recommendations?.length || 0}
              color="text-amber-400"
            />
            <StatBox
              label="Best Practices"
              value={`${passed}/${total}`}
              color={passed === total ? 'text-emerald-400' : 'text-amber-400'}
            />
          </div>
        </div>
      </div>

      {/* Bottlenecks */}
      {analysis.bottlenecks?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            Detected Bottlenecks ({analysis.bottlenecks.length})
          </h3>
          <div className="space-y-2">
            {analysis.bottlenecks.map((issue, idx) => (
              <BottleneckCard key={issue.id || idx} issue={issue} idx={idx} />
            ))}
          </div>
        </div>
      )}

      {/* Dialect tips */}
      {analysis.dialect_specific_tips?.length > 0 && (
        <div className="glass-card p-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            Dialect-Specific Tips
          </h3>
          <ul className="space-y-1.5">
            {analysis.dialect_specific_tips.map((tip, i) => (
              <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
                <span className="text-cyan-400 mt-0.5">→</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Best practices */}
      {analysis.best_practices?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Best Practices Checklist
          </h3>
          <BestPracticesList practices={analysis.best_practices} />
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div className="bg-navy-900 rounded-lg p-3 text-center border border-navy-700">
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-[10px] text-gray-500 mt-0.5">{label}</div>
    </div>
  );
}
