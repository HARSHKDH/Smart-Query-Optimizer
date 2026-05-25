import { useState } from 'react';
import { Loader2, AlertCircle, RefreshCw, BarChart2, Code, Database, GitBranch, TrendingUp, Download } from 'lucide-react';
import AnalysisTab from './AnalysisTab';
import OptimizedSQLTab from './OptimizedSQLTab';
import IndexTab from './IndexTab';
import ExecutionPlanTab from './ExecutionPlanTab';
import PredictionTab from './PredictionTab';

const TABS = [
  { id: 'analysis', label: 'Analysis', icon: BarChart2 },
  { id: 'optimized', label: 'Optimized SQL', icon: Code },
  { id: 'indexes', label: 'Indexes', icon: Database },
  { id: 'plan', label: 'Execution Plan', icon: GitBranch },
  { id: 'prediction', label: 'Prediction', icon: TrendingUp },
];

const LOADING_STAGES = [
  { icon: '🧠', label: 'Parsing query structure...' },
  { icon: '🔍', label: 'Detecting bottlenecks...' },
  { icon: '⚡', label: 'Simulating execution plan...' },
  { icon: '✨', label: 'Generating optimized SQL...' },
  { icon: '📊', label: 'Predicting performance impact...' },
  { icon: '📋', label: 'Compiling recommendations...' },
];

function LoadingState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-12 gap-6">
      {/* Pulsing brain */}
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-cyan-400/20 animate-ping" style={{ animationDuration: '1.5s' }} />
        <div className="relative w-16 h-16 rounded-full bg-navy-800 border border-cyan-400/40 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
        </div>
      </div>
      
      <div className="text-center">
        <div className="text-cyan-400 font-medium text-sm animate-pulse typing-cursor">
          {message || 'Analyzing...'}
        </div>
        <div className="text-xs text-gray-500 mt-1">Gemini AI is processing your query</div>
      </div>

      {/* Skeleton shimmer cards */}
      <div className="w-full max-w-lg space-y-3">
        {[80, 60, 90, 50].map((w, i) => (
          <div key={i} className="space-y-1.5">
            <div className="shimmer-line h-3" style={{ width: `${w}%` }} />
            <div className="shimmer-line h-2" style={{ width: `${w * 0.7}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-12 gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-navy-800 border border-navy-600 flex items-center justify-center">
        <BarChart2 className="w-8 h-8 text-navy-600" />
      </div>
      <div>
        <div className="text-gray-400 font-medium">No Analysis Yet</div>
        <div className="text-xs text-gray-600 mt-1">
          Enter a SQL query and click <span className="text-cyan-400">Analyze Query</span> or press <kbd className="bg-navy-800 px-1.5 py-0.5 rounded text-gray-400 border border-navy-600">Ctrl+Enter</kbd>
        </div>
      </div>
      <div className="text-xs text-gray-700 mt-2">
        5 example queries available in the editor toolbar
      </div>
    </div>
  );
}

function ErrorState({ error, onRetry }) {
  return (
    <div className="p-6 flex items-start gap-3">
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 w-full">
        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="text-sm font-semibold text-red-400 mb-1">Analysis Failed</div>
          <div className="text-xs text-gray-400">{error}</div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors border border-red-500/30 px-3 py-1.5 rounded-lg hover:bg-red-500/10"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Analysis
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResultsPanel({
  analysis,
  loading,
  error,
  loadingMessage,
  originalSql,
  onReanalyze,
  onRetry,
}) {
  const [activeTab, setActiveTab] = useState('analysis');

  const handleExportReport = () => {
    if (!analysis) return;
    const {
      grade = 'F',
      performance_score = 0,
      summary = '',
      bottlenecks = [],
      optimized_query = '',
      index_recommendations = [],
      execution_plan_simulation = {}
    } = analysis;

    const md = `# QuerySense SQL Optimization Report
**Performance Grade:** ${grade} (${performance_score}/100)

## 📋 Executive Summary
${summary}

## ⚠ Detected Bottlenecks (${bottlenecks.length})
${bottlenecks.map((b, idx) => `
### ${idx + 1}. ${b.type} (${b.severity.toUpperCase()})
- **Location:** ${b.location || 'N/A'}
- **Description:** ${b.description}
- **Impact at Scale:** ${b.impact || 'N/A'}
`).join('\n')}

## ⚡ Optimized SQL Query
\`\`\`sql
${optimized_query}
\`\`\`

## 🔗 Recommended Indexes (${index_recommendations.length})
${index_recommendations.length === 0 ? 'No indexes recommended.' : index_recommendations.map(r => `
- **Table:** \`${r.table}\`
- **DDL:** \`${r.ddl}\`
- **Benefit:** ${r.benefit}
`).join('\n')}

## 🌲 Execution Plan Nodes
${(execution_plan_simulation.nodes || []).map(n => `
- **${n.operation}** on \`${n.table || 'N/A'}\` (Estimated cost: ${n.estimated_cost?.toFixed(0) || 0}, rows: ${n.estimated_rows || 0}) ${n.is_bottleneck ? ' [BOTTLENECK]' : ''}
`).join('\n')}

---
*Report generated by QuerySense AI SQL Optimizer.*`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `querysense-optimization-report-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-navy-900 border-t border-navy-600">
      {/* Tab bar */}
      <div className="flex items-center justify-between border-b border-navy-600 flex-shrink-0 bg-navy-950/20 pr-3 overflow-x-auto">
        <div className="flex items-center gap-0">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const hasData = analysis !== null;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => { if (hasData || loading) setActiveTab(tab.id); }}
                className={`tab-button flex items-center gap-1.5 ${activeTab === tab.id ? 'active' : ''} ${
                  !hasData && !loading ? 'opacity-40 cursor-default' : ''
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                {/* Badge for bottlenecks */}
                {tab.id === 'analysis' && analysis?.bottlenecks?.length > 0 && (
                  <span className="w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {analysis.bottlenecks.length}
                  </span>
                )}
                {tab.id === 'indexes' && analysis?.index_recommendations?.length > 0 && (
                  <span className="w-4 h-4 bg-amber-500 text-navy-950 text-[9px] font-bold rounded-full flex items-center justify-center">
                    {analysis.index_recommendations.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {analysis && !loading && (
          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-400/20 hover:bg-cyan-500/20 hover:border-cyan-400/40 px-2.5 py-1 rounded focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-colors flex-shrink-0"
          >
            <Download className="w-3 h-3" />
            <span>Export Report</span>
          </button>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <LoadingState message={loadingMessage} />
        ) : error ? (
          <ErrorState error={error} onRetry={onRetry} />
        ) : !analysis ? (
          <EmptyState />
        ) : (
          <>
            {activeTab === 'analysis' && <AnalysisTab analysis={analysis} />}
            {activeTab === 'optimized' && (
              <OptimizedSQLTab
                analysis={analysis}
                originalSql={originalSql}
                onReanalyze={onReanalyze}
              />
            )}
            {activeTab === 'indexes' && <IndexTab analysis={analysis} />}
            {activeTab === 'plan' && <ExecutionPlanTab analysis={analysis} />}
            {activeTab === 'prediction' && <PredictionTab analysis={analysis} />}
          </>
        )}
      </div>
    </div>
  );
}
