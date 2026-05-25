// Parse CREATE TABLE statements into visual schema cards
export function parseSchema(schemaText) {
  if (!schemaText || !schemaText.trim()) return [];
  
  const tables = [];
  // Match CREATE TABLE blocks
  const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?(\w+)[`"']?\s*\(([^;]+)\)/gi;
  
  let match;
  while ((match = tableRegex.exec(schemaText)) !== null) {
    const tableName = match[1];
    const body = match[2];
    
    const columns = [];
    const indexes = [];
    
    // Split lines by comma (careful with nested parens)
    const lines = splitColumnDefs(body);
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      
      const upperTrimmed = trimmed.toUpperCase();
      
      // Detect INDEX / KEY definitions
      if (upperTrimmed.match(/^(INDEX|KEY|UNIQUE\s+INDEX|UNIQUE\s+KEY|PRIMARY\s+KEY|CONSTRAINT)/)) {
        const indexMatch = trimmed.match(/(?:UNIQUE\s+)?(?:INDEX|KEY)\s+[`"']?(\w+)[`"']?\s*\(([^)]+)\)/i);
        if (indexMatch) {
          indexes.push({
            name: indexMatch[1],
            columns: indexMatch[2].split(',').map(c => c.trim().replace(/[`"']/g, '')),
            unique: upperTrimmed.includes('UNIQUE'),
          });
        }
        continue;
      }
      
      // Parse column definition
      const colMatch = trimmed.match(/^[`"']?(\w+)[`"']?\s+([A-Za-z]+(?:\([^)]*\))?)\s*(.*)?$/i);
      if (!colMatch) continue;
      
      const colName = colMatch[1];
      const colType = colMatch[2].toUpperCase();
      const rest = (colMatch[3] || '').toUpperCase();
      
      const isPK = rest.includes('PRIMARY KEY') || upperTrimmed.startsWith('PRIMARY KEY');
      const isNN = rest.includes('NOT NULL');
      const isUnique = rest.includes('UNIQUE');
      const isAI = rest.includes('AUTO_INCREMENT') || rest.includes('AUTOINCREMENT') || rest.includes('SERIAL');
      const hasDefault = rest.includes('DEFAULT');
      
      // Try to detect FK
      const fkMatch = rest.match(/REFERENCES\s+[`"']?(\w+)[`"']?\s*\(([^)]+)\)/i);
      
      columns.push({
        name: colName,
        type: colType,
        isPK,
        isNN,
        isUnique,
        isAI,
        hasDefault,
        fk: fkMatch ? { table: fkMatch[1], column: fkMatch[2] } : null,
      });
    }
    
    tables.push({ name: tableName, columns, indexes });
  }
  
  return tables;
}

function splitColumnDefs(body) {
  const lines = [];
  let depth = 0;
  let current = '';
  
  for (const char of body) {
    if (char === '(') depth++;
    else if (char === ')') depth--;
    
    if (char === ',' && depth === 0) {
      lines.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  if (current.trim()) lines.push(current.trim());
  return lines;
}
