import { renderHook, act } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useQueryAnalysis } from './useQueryAnalysis';

const params = { sql: 'SELECT 1', schema: '', dialect: 'MySQL', apiKey: 'test-key' };

afterEach(() => vi.unstubAllGlobals());

test('missing key does not contact the provider', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const { result } = renderHook(useQueryAnalysis);
  await act(() => result.current.analyzeQuery({ ...params, apiKey: '' }));
  expect(fetch).not.toHaveBeenCalled();
  expect(result.current.error).toMatch(/API key/);
});

test('403 is actionable and key is not embedded in URL', async () => {
  const fetch = vi.fn().mockResolvedValue({ ok: false, status: 403 });
  vi.stubGlobal('fetch', fetch);
  const { result } = renderHook(useQueryAnalysis);
  await act(() => result.current.analyzeQuery(params));
  expect(fetch.mock.calls[0][0]).not.toContain('test-key');
  expect(fetch.mock.calls[0][1].headers['x-goog-api-key']).toBe('test-key');
  expect(result.current.error).toMatch(/denied access/);
  expect(result.current.analysis).toBeNull();
});

test('valid AI response generates analysis and history', async () => {
  const data = { performance_score: 90, grade: 'A', bottlenecks: [], index_recommendations: [] };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({
    candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }],
  }) }));
  const { result } = renderHook(useQueryAnalysis);
  await act(() => result.current.analyzeQuery(params));
  expect(result.current.analysis).toEqual(data);
  expect(result.current.history).toHaveLength(1);
  expect(result.current.error).toBeNull();
});

test('schema request reports exhausted free quota', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
  const { result } = renderHook(useQueryAnalysis);
  await act(async () => {
    await expect(result.current.autoDetectSchema(params)).rejects.toThrow(/quota/);
  });
  expect(result.current.schemaError).toMatch(/quota/);
});
