import { useState, useCallback, useRef } from 'react';
import { buildPrompt, SYSTEM_PROMPT } from '../utils/buildPrompt';

const LOADING_MESSAGES = [
  'Parsing query structure...',
  'Detecting bottlenecks...',
  'Simulating execution plan...',
  'Generating optimized SQL...',
  'Predicting performance impact...',
  'Compiling recommendations...',
];

export function useQueryAnalysis() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [analysisTime, setAnalysisTime] = useState(null);
  const [tokenUsage, setTokenUsage] = useState(null);
  const [history, setHistory] = useState([]);
  const msgIntervalRef = useRef(null);

  const startLoadingMessages = () => {
    let idx = 0;
    setLoadingMessage(LOADING_MESSAGES[0]);
    msgIntervalRef.current = setInterval(() => {
      idx = (idx + 1) % LOADING_MESSAGES.length;
      setLoadingMessage(LOADING_MESSAGES[idx]);
    }, 1200);
  };

  const stopLoadingMessages = () => {
    if (msgIntervalRef.current) {
      clearInterval(msgIntervalRef.current);
      msgIntervalRef.current = null;
    }
  };

  const analyzeQuery = useCallback(async ({ sql, schema, dialect, apiKey }) => {
    if (!sql || !sql.trim()) {
      setError('Please enter a SQL query to analyze.');
      return;
    }
    if (!apiKey || !apiKey.trim()) {
      setError('Please enter your Gemini API key in the settings.');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);
    startLoadingMessages();

    const startTime = Date.now();

    try {
      const userMessage = buildPrompt({ sql, schema, dialect });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userMessage }]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        }),
      });

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      setAnalysisTime(elapsed);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (response.status === 429) {
          throw new Error('Rate limit reached. Please wait 30 seconds and try again.');
        }
        if (response.status === 400) {
          throw new Error(errData?.error?.message || 'Invalid API key or bad request. Please check your Gemini API key.');
        }
        throw new Error(errData?.error?.message || `API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Track token usage
      if (data.usageMetadata) {
        setTokenUsage(data.usageMetadata.totalTokenCount);
      }

      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      // Clean up JSON — strip markdown fences if Gemini wraps it anyway
      const clean = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();

      let result;
      try {
        result = JSON.parse(clean);
      } catch (parseErr) {
        console.error('Parse error. Raw response:', rawText);
        throw new Error(`JSON parsing failed. Raw response saved to console. ${parseErr.message}`);
      }

      setAnalysis(result);

      // Add to history
      const entry = {
        id: Date.now(),
        sql: sql.slice(0, 60) + (sql.length > 60 ? '...' : ''),
        fullSql: sql,
        fullSchema: schema,
        dialect,
        score: result.performance_score,
        grade: result.grade,
        timestamp: new Date().toLocaleTimeString(),
        result,
      };
      setHistory(prev => [entry, ...prev].slice(0, 20));

    } catch (err) {
      setError(err.message || 'Unknown error occurred.');
    } finally {
      setLoading(false);
      stopLoadingMessages();
    }
  }, []);

  const [schemaLoading, setSchemaLoading] = useState(false);
  const [schemaError, setSchemaError] = useState(null);

  const autoDetectSchema = useCallback(async ({ sql, dialect, apiKey }) => {
    if (!sql || !sql.trim()) {
      throw new Error('Please enter a SQL query first.');
    }
    if (!apiKey || !apiKey.trim()) {
      throw new Error('Please enter your Gemini API key in settings.');
    }

    setSchemaLoading(true);
    setSchemaError(null);

    try {
      const prompt = `You are a Database Schema Generator.
Given the following SQL query, generate corresponding CREATE TABLE statements for all tables referenced in the query.
Be smart: guess logical column names, data types, primary keys, and foreign keys based on the SELECT fields, WHERE clauses, and JOIN conditions.
Ensure the SQL statements are valid DDL for the specified database dialect.

QUERY:
${sql}

DIALECT:
${dialect}

Respond ONLY with the raw CREATE TABLE SQL statements. Do not wrap in markdown code blocks, do not write explanations or comments.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }]
            }
          ]
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate schema. Please check API key/limit.');
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      // Clean up markdown fences
      const clean = rawText
        .replace(/^```(?:sql)?\s*/i, '')
        .replace(/\s*```\s*$/, '')
        .trim();

      setSchemaLoading(false);
      return clean;
    } catch (err) {
      setSchemaLoading(false);
      setSchemaError(err.message);
      throw err;
    }
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  const retryAnalysis = useCallback((params) => {
    analyzeQuery(params);
  }, [analyzeQuery]);

  return {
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
    retryAnalysis,
    setError,
  };
}
