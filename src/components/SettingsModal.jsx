import { useState, useEffect } from 'react';
import { X, Key, Eye, EyeOff, Save, AlertCircle, ExternalLink } from 'lucide-react';

export default function SettingsModal({ apiKey, isSystemKey, onSave, onClose }) {
  const [key, setKey] = useState(isSystemKey ? '••••••••••••••••••••••••••••••••••••' : apiKey || '');
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isEditingSystemKey, setIsEditingSystemKey] = useState(false);

  useEffect(() => {
    // Try loading from sessionStorage
    const stored = sessionStorage.getItem('qs_api_key');
    if (stored && !apiKey) setKey(stored);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [apiKey, onClose]);

  const handleChange = (e) => {
    const val = e.target.value;
    if (isSystemKey && !isEditingSystemKey) {
      setIsEditingSystemKey(true);
      setKey(val.replace(/•/g, ''));
    } else {
      setKey(val);
    }
  };

  const handleSave = () => {
    if (isSystemKey && !isEditingSystemKey) {
      // User did not modify the system key mask, keep using env key
      sessionStorage.removeItem('qs_api_key');
      onSave(import.meta.env.VITE_GEMINI_API_KEY || '');
    } else {
      onSave(key);
      if (key.trim()) {
        sessionStorage.setItem('qs_api_key', key);
      } else {
        sessionStorage.removeItem('qs_api_key');
      }
    }
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md glass-card focus:outline-none"
        onClick={e => e.stopPropagation()}
        tabIndex={-1}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-navy-600">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-sm text-gray-100">API Configuration</span>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-2">
              Gemini API Key
            </label>
            <div className="relative">
              <input
                id="api-key-input"
                type={(isSystemKey && !isEditingSystemKey) ? 'password' : (show ? 'text' : 'password')}
                value={key}
                onChange={handleChange}
                placeholder="AIzaSy..."
                className="w-full bg-navy-900 border border-navy-600 rounded-lg px-3 py-2.5 pr-20 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-cyan-400 transition-colors"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 select-none">
                {isSystemKey && !isEditingSystemKey ? (
                  <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded flex items-center gap-1">
                    🔒 Env Active
                  </span>
                ) : (
                  <button
                    onClick={() => setShow(v => !v)}
                    className="text-gray-500 hover:text-gray-300 transition-colors p-1"
                  >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-gray-600 mt-1.5">
              Your key is stored in sessionStorage only — never sent anywhere except Google API servers
            </p>
          </div>

          {/* Warning */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-300">
              <span className="font-semibold">Direct browser API calls</span> — for local/hackathon use only. 
              In production, proxy requests through your backend.
            </div>
          </div>

          {/* Get key link */}
          <a
            href="https://aistudio.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Get your API key from Google AI Studio
          </a>
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-5 pb-5">
          <button onClick={onClose} className="flex-1 btn-outline justify-center">
            Cancel
          </button>
          <button
            id="save-api-key-btn"
            onClick={handleSave}
            className="flex-1 btn-primary justify-center"
          >
            {saved ? (
              <>✓ Saved!</>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Key
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
