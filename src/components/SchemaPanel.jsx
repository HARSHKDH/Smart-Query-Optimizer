import { useState } from 'react';
import { Database, Key, Table2, Tag, ChevronDown, ChevronRight, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { parseSchema } from '../utils/parseSchema';
import { SCHEMA_TEMPLATES } from '../utils/examples';

export default function SchemaPanel({
  schemaInput,
  setSchemaInput,
  onAutoDetect,
  schemaLoading,
  schemaError,
  hasQuery,
  hasApiKey,
}) {
  const [templateOpen, setTemplateOpen] = useState(false);
  const [expanded, setExpanded] = useState(true);
  
  const parsedTables = (() => {
    try { return parseSchema(schemaInput); } 
    catch { return []; }
  })();

  const applyTemplate = (key) => {
    setSchemaInput(SCHEMA_TEMPLATES[key]);
    setTemplateOpen(false);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-navy-600 flex-shrink-0">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-300 uppercase tracking-wide">
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          Schema Context
        </div>
        <div className="flex items-center gap-1.5">
          {/* AI Auto-detect schema button */}
          <button
            onClick={onAutoDetect}
            disabled={schemaLoading || !hasQuery || !hasApiKey}
            title={!hasApiKey ? 'Set API Key in settings first' : !hasQuery ? 'Write a query first' : 'AI-detect schema context using Gemini'}
            className="flex items-center gap-1 text-[10px] text-cyan-400 bg-cyan-500/10 border border-cyan-400/30 hover:bg-cyan-500/20 hover:border-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-cyan-400"
          >
            {schemaLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Sparkles className="w-3 h-3" />
            )}
            <span>{schemaLoading ? 'Generating...' : 'AI Auto-detect'}</span>
          </button>

          <div className="relative">
          <button
            onClick={() => setTemplateOpen(v => !v)}
            aria-haspopup="listbox"
            aria-expanded={templateOpen}
            aria-label="Schema Templates"
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-cyan-400 transition-colors px-2 py-1 rounded border border-navy-600 hover:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          >
            Templates
            <ChevronDown className="w-3 h-3" />
          </button>
          {templateOpen && (
            <div 
              className="absolute right-0 top-full mt-1 w-40 bg-navy-800 border border-navy-600 rounded-lg shadow-card z-40 overflow-hidden"
              role="listbox"
            >
              {Object.keys(SCHEMA_TEMPLATES).map(k => (
                <button
                  key={k}
                  role="option"
                  onClick={() => applyTemplate(k)}
                  className="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-navy-700 hover:text-cyan-400 transition-colors focus:bg-navy-700 focus:outline-none"
                >
                  {k}
                </button>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Textarea */}
      <div className="flex-shrink-0 px-3 pt-3 pb-2">
        <textarea
          id="schema-input"
          value={schemaInput}
          onChange={e => setSchemaInput(e.target.value)}
          aria-label="SQL Schema Input"
          placeholder={`Paste CREATE TABLE statements here...\n\nExample:\nCREATE TABLE users (\n  id INT PRIMARY KEY,\n  email VARCHAR(255)\n);`}
          className="w-full h-36 bg-navy-900 border border-navy-600 rounded-lg px-3 py-2.5 text-xs font-mono text-gray-300 placeholder-gray-600 resize-none focus:outline-none focus:border-cyan-400 transition-colors"
        />
      </div>

      {/* Visual Schema Cards */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
        {schemaError && (
          <div className="flex items-start gap-2 text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>AI Auto-detect failed: {schemaError}</span>
          </div>
        )}

        {parsedTables.length === 0 && schemaInput.trim() && (
          <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Could not parse schema. Analysis will proceed without context.</span>
          </div>
        )}

        {parsedTables.length > 0 && (
          <div className="text-xs text-gray-500 mb-1">
            {parsedTables.length} table{parsedTables.length !== 1 ? 's' : ''} detected
          </div>
        )}

        {parsedTables.map((table) => (
          <TableCard key={table.name} table={table} />
        ))}

        {!schemaInput.trim() && (
          <div className="text-center py-6">
            <Database className="w-8 h-8 text-navy-600 mx-auto mb-2" />
            <p className="text-xs text-gray-600">Paste schema for smarter<br />index recommendations</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TableCard({ table }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-label={`Toggle column details for ${table.name}`}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-navy-700/50 transition-colors focus:bg-navy-700/30 focus:outline-none"
      >
        <div className="flex items-center gap-1.5">
          <Table2 className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-xs font-bold text-gray-100">{table.name}</span>
          <span className="text-xs text-gray-500">({table.columns.length} cols)</span>
        </div>
        {open ? <ChevronDown className="w-3 h-3 text-gray-500" /> : <ChevronRight className="w-3 h-3 text-gray-500" />}
      </button>

      {open && (
        <div className="px-3 pb-2 space-y-1 border-t border-navy-600">
          {table.columns.map(col => (
            <div key={col.name} className="flex items-center gap-1.5 py-0.5">
              {col.isPK && <span title="Primary Key" className="text-amber-400 text-[10px]">🔑</span>}
              {col.fk && <span title="Foreign Key" className="text-cyan-400 text-[10px]">🔗</span>}
              {!col.isPK && !col.fk && <span className="w-3.5" />}
              <span className="text-xs text-gray-200 font-medium">{col.name}</span>
              <span className="text-[10px] text-gray-500 font-mono">{col.type}</span>
              <div className="flex gap-1 ml-auto">
                {col.isNN && <span className="text-[9px] text-orange-400 border border-orange-400/30 px-1 rounded">NN</span>}
                {col.isUnique && <span className="text-[9px] text-purple-400 border border-purple-400/30 px-1 rounded">UQ</span>}
                {col.isAI && <span className="text-[9px] text-emerald-400 border border-emerald-400/30 px-1 rounded">AI</span>}
              </div>
            </div>
          ))}
          {table.indexes.length > 0 && (
            <div className="mt-2 pt-2 border-t border-navy-700 flex flex-wrap gap-1">
              {table.indexes.map(idx => (
                <span
                  key={idx.name}
                  className="flex items-center gap-1 text-[10px] bg-navy-700 text-gray-400 px-1.5 py-0.5 rounded border border-navy-600"
                >
                  <Tag className="w-2.5 h-2.5" />
                  {idx.name}
                  {idx.unique && <span className="text-amber-400">·UQ</span>}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
