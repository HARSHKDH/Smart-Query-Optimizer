import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import SchemaPanel from './components/SchemaPanel';
import EditorPanel from './components/EditorPanel';
import ResultsPanel from './components/ResultsPanel';
import HistoryModal from './components/HistoryModal';
import SettingsModal from './components/SettingsModal';
import { useQueryAnalysis } from './hooks/useQueryAnalysis';
import { Database, Clock, Cpu, Activity } from 'lucide-react';

const DEFAULT_SQL = `-- Welcome to QuerySense! Load an example or write your query.
-- Press Ctrl+Enter or click "Analyze Query" to start.

SELECT o.*, u.name, u.email 
FROM orders o, users u 
WHERE o.user_id = u.id 
AND o.status = 'pending'
AND YEAR(o.created_at) = 2024
ORDER BY o.created_at DESC`;

export default function App() {
  const [sql, setSql] = useState(DEFAULT_SQL);
  const [schema, setSchema] = useState('');
  const [dialect, setDialect] = useState('MySQL');
  const [apiKey, setApiKey] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
    analysis,
    loading,
    error,
    loadingMessage,
    analysisTime,
    tokenUsage,
    history,
    schemaLoading,
    schemaError,
    analyzeQuery,
    autoDetectSchema,
    clearHistory,
    setError,
  } = useQueryAnalysis();

  // Load API key from session on mount
  useEffect(() => {
    const stored = sessionStorage.getItem('qs_api_key');
    if (stored) {
      setApiKey(stored);
    } else if (import.meta.env.VITE_GEMINI_API_KEY) {
      setApiKey(import.meta.env.VITE_GEMINI_API_KEY);
    }
  }, []);

  const handleAnalyze = useCallback(() => {
    if (!sql.trim()) {
      setError('Please enter a SQL query to analyze.');
      return;
    }
    analyzeQuery({ sql, schema, dialect, apiKey });
  }, [sql, schema, dialect, apiKey, analyzeQuery, setError]);

  const handleReanalyze = useCallback((optimizedSql) => {
    setSql(optimizedSql);
    analyzeQuery({ sql: optimizedSql, schema, dialect, apiKey });
  }, [schema, dialect, apiKey, analyzeQuery]);

  const handleRestoreHistory = useCallback((entry) => {
    setSql(entry.fullSql);
    setSchema(entry.fullSchema || '');
    setDialect(entry.dialect);
  }, []);

  const handleAutoDetectSchema = useCallback(async () => {
    try {
      const generatedSchema = await autoDetectSchema({ sql, dialect, apiKey });
      setSchema(generatedSchema);
    } catch (err) {
      // Handled inside helper or show alert/toast
    }
  }, [sql, dialect, apiKey, autoDetectSchema]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-navy-950">
      {/* Header */}
      <Header
        dialect={dialect}
        setDialect={setDialect}
        onHistoryClick={() => setHistoryOpen(true)}
        onSettingsClick={() => setSettingsOpen(true)}
        apiKey={apiKey}
        historyCount={history.length}
      />

      {/* Main 3-panel layout */}
      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Left: Schema panel — full height on desktop, collapsible on mobile */}
        <div className="w-full lg:w-72 xl:w-80 2xl:w-96 h-[220px] lg:h-full flex-shrink-0 border-b lg:border-b-0 border-r border-navy-600 bg-navy-900 overflow-hidden flex flex-col">
          <SchemaPanel 
            schemaInput={schema} 
            setSchemaInput={setSchema}
            onAutoDetect={handleAutoDetectSchema}
            schemaLoading={schemaLoading}
            schemaError={schemaError}
            hasQuery={!!sql.trim()}
            hasApiKey={!!apiKey}
          />
        </div>

        {/* Center + Bottom: Editor + Results */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Editor panel — fixed height */}
          <div
            className="flex-shrink-0 border-b border-navy-600 overflow-hidden bg-navy-950"
            style={{ height: '300px' }}
          >
            <EditorPanel
              sql={sql}
              setSql={setSql}
              dialect={dialect}
              setDialect={setDialect}
              setSchema={setSchema}
              onAnalyze={handleAnalyze}
              loading={loading}
            />
          </div>

          {/* Results panel (fills remaining space) */}
          <div className="flex-1 overflow-hidden min-h-0">
            <ResultsPanel
              analysis={analysis}
              loading={loading}
              error={error}
              loadingMessage={loadingMessage}
              originalSql={sql}
              onReanalyze={handleReanalyze}
              onRetry={handleAnalyze}
            />
          </div>
        </div>
      </div>

      {/* Bottom status bar */}
      <StatusBar
        dialect={dialect}
        analysisTime={analysisTime}
        tokenUsage={tokenUsage}
        apiKey={apiKey}
        loading={loading}
      />

      {/* Modals */}
      {historyOpen && (
        <HistoryModal
          history={history}
          onClose={() => setHistoryOpen(false)}
          onRestore={handleRestoreHistory}
          onClear={clearHistory}
        />
      )}
      {settingsOpen && (
        <SettingsModal
          apiKey={apiKey}
          isSystemKey={!!import.meta.env.VITE_GEMINI_API_KEY && !sessionStorage.getItem('qs_api_key')}
          onSave={(key) => { setApiKey(key); }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}

function StatusBar({ dialect, analysisTime, tokenUsage, apiKey, loading }) {
  return (
    <div className="h-8 bg-navy-900 border-t border-navy-700 flex items-center px-4 gap-4 text-[11px] text-gray-500 flex-shrink-0">
      {/* Live indicator */}
      <div className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
        <span>{apiKey ? 'Gemini API Connected' : 'No API Key — Add in Settings'}</span>
      </div>

      <div className="h-3 w-px bg-navy-700" />

      <div className="flex items-center gap-1.5">
        <Database className="w-3 h-3" />
        {dialect}
      </div>

      {analysisTime && (
        <>
          <div className="h-3 w-px bg-navy-700" />
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Analyzed in {analysisTime}s
          </div>
        </>
      )}

      {tokenUsage && (
        <>
          <div className="h-3 w-px bg-navy-700" />
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3 h-3" />
            ~{tokenUsage.toLocaleString()} tokens
          </div>
        </>
      )}

      {loading && (
        <>
          <div className="h-3 w-px bg-navy-700" />
          <div className="flex items-center gap-1.5 text-cyan-400">
            <Activity className="w-3 h-3 animate-pulse" />
            Processing...
          </div>
        </>
      )}

      <div className="ml-auto">
        <span className="text-gray-700">QuerySense v1.0.0 · gemini-2.5-flash</span>
      </div>
    </div>
  );
}
