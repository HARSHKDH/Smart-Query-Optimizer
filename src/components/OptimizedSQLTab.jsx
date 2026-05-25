import { useState } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { Copy, Check, RefreshCw, ArrowRight } from 'lucide-react';

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={handleCopy} className="btn-outline text-xs">
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied! ✓' : label}
    </button>
  );
}

export default function OptimizedSQLTab({ analysis, originalSql, onReanalyze }) {
  if (!analysis) return null;

  const { optimized_query, optimization_changes = [] } = analysis;

  return (
    <div className="space-y-4 p-4 animate-fade-in">
      {/* Diff Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Side-by-Side Comparison</h3>
        <div className="flex gap-2">
          <CopyButton text={optimized_query} label="Copy Optimized SQL" />
          <button
            id="reanalyze-btn"
            onClick={() => onReanalyze(optimized_query)}
            className="btn-outline text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-analyze Optimized
          </button>
        </div>
      </div>

      {/* Side by side Diff Editor */}
      <div className="glass-card overflow-hidden">
        <div className="px-3 py-2 border-b border-navy-600 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-300">Original SQL vs Optimized SQL</span>
          <div className="flex gap-4 text-[10px] text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" /> 
              Original
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> 
              Optimized
            </span>
          </div>
        </div>
        <div style={{ height: '280px' }}>
          <DiffEditor
            height="280px"
            original={originalSql}
            modified={optimized_query}
            language="sql"
            theme="querysense-diff"
            options={{
              readOnly: true,
              fontSize: 12,
              fontFamily: 'JetBrains Mono, monospace',
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              renderSideBySide: true,
              domReadOnly: true,
              contextmenu: false,
            }}
            beforeMount={(monaco) => {
              monaco.editor.defineTheme('querysense-diff', {
                base: 'vs-dark',
                inherit: true,
                rules: [
                  { token: 'keyword', foreground: '00D4FF', fontStyle: 'bold' },
                  { token: 'string', foreground: '10B981' },
                  { token: 'number', foreground: 'F59E0B' },
                  { token: 'comment', foreground: '4B5563', fontStyle: 'italic' },
                ],
                colors: {
                  'editor.background': '#0D1117',
                  'editor.lineHighlightBackground': '#1E2D4520',
                  'diffEditor.insertedLineBackground': '#10B98115',
                  'diffEditor.removedLineBackground': '#EF444415',
                  'diffEditor.insertedTextBackground': '#10B98130',
                  'diffEditor.removedTextBackground': '#EF444430',
                },
              });
            }}
          />
        </div>
      </div>

      {/* Changes list */}
      {optimization_changes.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Optimization Changes ({optimization_changes.length})
          </h3>
          <div className="space-y-2">
            {optimization_changes.map((c, i) => (
              <div
                key={i}
                className="glass-card p-3 flex items-start gap-3 stagger-item"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-6 h-6 rounded-full bg-emerald-400/10 border border-emerald-400/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-emerald-400 text-[10px] font-bold">{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-gray-100">{c.change}</span>
                    <span className="text-xs bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 px-2 py-0.5 rounded-full flex-shrink-0">
                      {c.estimated_gain}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5 mt-1">
                    <ArrowRight className="w-3 h-3 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-400">{c.reason}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
