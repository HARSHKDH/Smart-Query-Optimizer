import { useRef, useEffect, useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { format } from 'sql-formatter';
import {
  Play, AlignLeft, Trash2, ChevronDown, Loader2, Copy, Check
} from 'lucide-react';
import { EXAMPLE_QUERIES } from '../utils/examples';

export default function EditorPanel({
  sql,
  setSql,
  dialect,
  setDialect,
  setSchema,
  onAnalyze,
  loading,
}) {
  const editorRef = useRef(null);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [lineCount, setLineCount] = useState(1);
  const [charCount, setCharCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleEditorMount = (editor) => {
    editorRef.current = editor;

    // Ctrl+Enter to analyze
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => { onAnalyze(); }
    );
  };

  const handleFormat = useCallback(() => {
    if (!sql.trim()) return;
    try {
      const dialectMap = {
        PostgreSQL: 'postgresql',
        MySQL: 'mysql',
        SQLite: 'sqlite',
        MSSQL: 'tsql',
        Oracle: 'plsql',
      };
      const formatted = format(sql, {
        language: dialectMap[dialect] || 'sql',
        tabWidth: 2,
        keywordCase: 'upper',
        linesBetweenQueries: 2,
      });
      setSql(formatted);
    } catch { /* ignore format errors */ }
  }, [sql, dialect, setSql]);

  const handleCopy = () => {
    navigator.clipboard.writeText(sql).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const loadExample = (ex) => {
    setSql(ex.sql);
    setSchema(ex.schema);
    setDialect(ex.dialect);
    setExamplesOpen(false);
  };

  useEffect(() => {
    setCharCount(sql.length);
    setLineCount(sql.split('\n').length);
  }, [sql]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-navy-600 flex-shrink-0 flex-wrap">
        {/* Examples dropdown */}
        <div className="relative">
          <button
            id="examples-btn"
            onClick={() => setExamplesOpen(v => !v)}
            aria-haspopup="listbox"
            aria-expanded={examplesOpen}
            aria-label="Database Query Examples"
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-cyan-400 transition-colors px-2.5 py-1.5 rounded border border-navy-600 hover:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          >
            <span>Examples</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {examplesOpen && (
            <div 
              className="absolute left-0 top-full mt-1 w-60 bg-navy-800 border border-navy-600 rounded-lg shadow-card z-40 overflow-hidden"
              role="listbox"
            >
              {EXAMPLE_QUERIES.map((ex, i) => (
                <button
                  key={i}
                  role="option"
                  onClick={() => loadExample(ex)}
                  className="w-full text-left px-3 py-2.5 text-xs hover:bg-navy-700 transition-colors border-b border-navy-700 last:border-0 focus:bg-navy-700 focus:outline-none"
                >
                  <div className="text-gray-200 font-medium">{ex.label}</div>
                  <div className="text-gray-500 mt-0.5">{ex.dialect}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-navy-600" />

        {/* Format */}
        <button
          id="format-btn"
          onClick={handleFormat}
          className="btn-ghost text-xs"
          title="Format SQL"
        >
          <AlignLeft className="w-3.5 h-3.5" />
          Format
        </button>

        {/* Copy */}
        <button
          id="copy-sql-btn"
          onClick={handleCopy}
          className="btn-ghost text-xs"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>

        {/* Clear */}
        <button
          id="clear-btn"
          onClick={() => setSql('')}
          className="btn-ghost text-xs"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>

        <div className="flex-1" />

        {/* Analyze CTA */}
        <button
          id="analyze-btn"
          onClick={onAnalyze}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          title="Ctrl+Enter"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4" />
          )}
          {loading ? 'Analyzing...' : 'Analyze Query'}
        </button>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="sql"
          language="sql"
          value={sql}
          onChange={(val) => setSql(val || '')}
          onMount={handleEditorMount}
          theme="querysense"
          options={{
            fontSize: 13,
            fontFamily: 'JetBrains Mono, Fira Code, monospace',
            fontLigatures: true,
            lineNumbers: 'on',
            minimap: { enabled: true, scale: 0.8 },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            padding: { top: 12, bottom: 12 },
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            bracketPairColorization: { enabled: true },
            renderLineHighlight: 'gutter',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            contextmenu: false,
          }}
          beforeMount={(monaco) => {
            // Custom dark theme matching QuerySense colors
            monaco.editor.defineTheme('querysense', {
              base: 'vs-dark',
              inherit: true,
              rules: [
                { token: 'keyword', foreground: '00D4FF', fontStyle: 'bold' },
                { token: 'string', foreground: '10B981' },
                { token: 'number', foreground: 'F59E0B' },
                { token: 'comment', foreground: '4B5563', fontStyle: 'italic' },
                { token: 'operator', foreground: 'E5E7EB' },
                { token: 'identifier', foreground: 'E5E7EB' },
              ],
              colors: {
                'editor.background': '#0D1117',
                'editor.foreground': '#E5E7EB',
                'editorLineNumber.foreground': '#374151',
                'editorLineNumber.activeForeground': '#00D4FF',
                'editor.lineHighlightBackground': '#1E2D4530',
                'editor.selectionBackground': '#00D4FF30',
                'editorCursor.foreground': '#00D4FF',
                'editorGutter.background': '#0A0E1A',
                'minimap.background': '#0A0E1A',
              },
            });
            monaco.editor.setTheme('querysense');
          }}
        />
      </div>

      {/* Footer stats */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-navy-900 border-t border-navy-600 text-[10px] text-gray-500 flex-shrink-0">
        <span>{lineCount} lines · {charCount} chars</span>
        <span className="text-gray-600">Ctrl+Enter to analyze</span>
      </div>
    </div>
  );
}
