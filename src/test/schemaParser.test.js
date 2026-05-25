import { describe, test, expect } from 'vitest';
import { parseSchema } from '../utils/parseSchema';

describe('SQL Schema Parser', () => {
  test('parses simple CREATE TABLE statement', () => {
    const ddl = `
      CREATE TABLE users (
        id INT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE
      );
    `;
    const tables = parseSchema(ddl);
    
    expect(tables).toHaveLength(1);
    expect(tables[0].name).toBe('users');
    expect(tables[0].columns).toHaveLength(2);
    
    const [idCol, emailCol] = tables[0].columns;
    expect(idCol.name).toBe('id');
    expect(idCol.type).toBe('INT');
    expect(idCol.isPK).toBe(true);

    expect(emailCol.name).toBe('email');
    expect(emailCol.type).toBe('VARCHAR(255)');
    expect(emailCol.isNN).toBe(true);
    expect(emailCol.isUnique).toBe(true);
  });

  test('parses multiple tables and foreign keys', () => {
    const ddl = `
      CREATE TABLE departments (
        id INT PRIMARY KEY
      );
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        dept_id INT REFERENCES departments(id)
      );
    `;
    const tables = parseSchema(ddl);
    
    expect(tables).toHaveLength(2);
    expect(tables[0].name).toBe('departments');
    expect(tables[1].name).toBe('employees');
    
    const empDeptId = tables[1].columns.find(c => c.name === 'dept_id');
    expect(empDeptId).toBeDefined();
    expect(empDeptId.fk).toBeDefined();
  });

  test('gracefully handles malformed or empty SQL DDL', () => {
    expect(parseSchema('')).toEqual([]);
    expect(parseSchema('SELECT * FROM users')).toEqual([]);
  });
});
