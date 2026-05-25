import { describe, test, expect } from 'vitest';
import { buildPrompt, SYSTEM_PROMPT } from '../utils/buildPrompt';

describe('AI Prompt Builder', () => {
  test('builds user prompt with schema and dialect', () => {
    const params = {
      sql: 'SELECT * FROM users;',
      schema: 'CREATE TABLE users (id INT);',
      dialect: 'PostgreSQL',
    };
    const prompt = buildPrompt(params);
    
    expect(prompt).toContain('DATABASE DIALECT: PostgreSQL');
    expect(prompt).toContain('CREATE TABLE users (id INT);');
    expect(prompt).toContain('SELECT * FROM users;');
    expect(prompt).toContain('Respond ONLY with the JSON object');
  });

  test('handles buildPrompt with empty schema context', () => {
    const params = {
      sql: 'SELECT 1;',
      schema: '',
      dialect: 'MySQL',
    };
    const prompt = buildPrompt(params);
    expect(prompt).toContain('No schema provided — analyze query structure only.');
  });

  test('defines system prompt with JSON schema structure', () => {
    expect(SYSTEM_PROMPT).toContain('You are QuerySense');
    expect(SYSTEM_PROMPT).toContain('"performance_score":');
    expect(SYSTEM_PROMPT).toContain('"optimized_query":');
  });
});
