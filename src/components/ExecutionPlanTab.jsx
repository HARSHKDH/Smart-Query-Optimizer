import { useState, useCallback } from 'react';

// ─── Layout helpers ───────────────────────────────────────────────────────────
function buildTree(nodes) {
  if (!nodes || nodes.length === 0) return [];
  
  const nodeMap = {};
  nodes.forEach(n => { nodeMap[n.id] = { ...n, childNodes: [] }; });
  
  const roots = [];
  nodes.forEach(n => {
    if (n.children && n.children.length > 0) {
      n.children.forEach(childId => {
        if (nodeMap[childId]) nodeMap[n.id].childNodes.push(nodeMap[childId]);
      });
    }
  });
  
  // Find root nodes (nodes that are not children of anyone)
  const childIds = new Set(nodes.flatMap(n => n.children || []));
  nodes.forEach(n => {
    if (!childIds.has(n.id)) roots.push(nodeMap[n.id]);
  });
  
  return roots.length > 0 ? roots : [nodeMap[nodes[0].id]];
}

const OP_COLORS = {
  'Seq Scan': '#EF4444',
  'Full Table Scan': '#EF4444',
  'Index Scan': '#10B981',
  'Index Only Scan': '#10B981',
  'Index Seek': '#10B981',
  'Hash Join': '#00D4FF',
  'Merge Join': '#00D4FF',
  'Nested Loop': '#F59E0B',
  'Sort': '#8B5CF6',
  'Aggregate': '#EC4899',
  'Hash Aggregate': '#EC4899',
  'Group Aggregate': '#EC4899',
  'Limit': '#6B7280',
  'Hash': '#00D4FF',
};

function getNodeColor(op) {
  for (const [key, color] of Object.entries(OP_COLORS)) {
    if (op?.includes(key)) return color;
  }
  return '#6B7280';
}

// ─── Tree Node Component ──────────────────────────────────────────────────────
function TreeNode({ node, depth = 0 }) {
  const [hovered, setHovered] = useState(false);
  const color = getNodeColor(node.operation);
  const isBottleneck = node.is_bottleneck;

  return (
    <div className="flex flex-col items-center">
      {/* Connector line from parent */}
      {depth > 0 && (
        <div className="w-px h-6 bg-navy-600" />
      )}
      
      {/* Node card */}
      <div
        className={`relative rounded-xl border-2 px-4 py-3 text-center cursor-pointer transition-all duration-200 ${
          isBottleneck
            ? 'border-red-500 shadow-[0_0_16px_rgba(239,68,68,0.4)]'
            : 'border-navy-600 hover:border-opacity-100'
        }`}
        style={{
          background: '#111827',
          borderColor: isBottleneck ? '#EF4444' : color + '60',
          minWidth: '160px',
          maxWidth: '220px',
          boxShadow: hovered ? `0 0 16px ${color}40` : undefined,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {isBottleneck && (
          <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center animate-pulse">
            <span className="text-[8px] text-white">!</span>
          </div>
        )}

        {/* Operation */}
        <div
          className="text-xs font-bold mb-1"
          style={{ color }}
        >
          {node.operation}
        </div>
        
        {/* Table */}
        {node.table && (
          <div className="text-[11px] text-gray-300 font-mono bg-navy-900 px-2 py-0.5 rounded mb-1.5">
            {node.table}
          </div>
        )}
        
        {/* Stats */}
        <div className="flex items-center justify-center gap-2 text-[10px] text-gray-500">
          <span title="Estimated rows">~{(node.estimated_rows || 0).toLocaleString()} rows</span>
          <span>·</span>
          <span title="Estimated cost">cost: {(node.estimated_cost || 0).toFixed(0)}</span>
        </div>

        {/* Hover tooltip */}
        {hovered && (
          <div className="absolute z-50 left-full ml-2 top-0 w-52 bg-navy-800 border border-navy-600 rounded-lg p-3 text-left shadow-card pointer-events-none">
            <div className="text-xs font-bold text-gray-100 mb-2">{node.operation}</div>
            {node.table && <div className="text-[10px] text-gray-400 mb-1">Table: <span className="text-gray-200 font-mono">{node.table}</span></div>}
            <div className="text-[10px] text-gray-400 mb-1">Est. Rows: <span className="text-gray-200">{(node.estimated_rows || 0).toLocaleString()}</span></div>
            <div className="text-[10px] text-gray-400 mb-1">Est. Cost: <span className="text-gray-200">{(node.estimated_cost || 0).toFixed(2)}</span></div>
            {isBottleneck && <div className="text-[10px] text-red-400 mt-1 font-semibold">⚠ Performance Bottleneck</div>}
          </div>
        )}
      </div>

      {/* Children */}
      {node.childNodes && node.childNodes.length > 0 && (
        <div className="flex flex-col items-center">
          {/* Connector */}
          <div className="w-px h-4 bg-navy-600" />
          
          {/* Children row */}
          <div className="flex items-start gap-8 relative">
            {/* Horizontal connector line */}
            {node.childNodes.length > 1 && (
              <div
                className="absolute top-0 left-0 right-0 h-px bg-navy-600"
                style={{ width: '100%' }}
              />
            )}
            {node.childNodes.map((child) => (
              <TreeNode key={child.id} node={child} depth={depth + 1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Legend ───────────────────────────────────────────────────────────────────
function Legend() {
  const items = [
    { op: 'Seq Scan / Table Scan', color: '#EF4444' },
    { op: 'Index Scan', color: '#10B981' },
    { op: 'Hash / Merge Join', color: '#00D4FF' },
    { op: 'Nested Loop', color: '#F59E0B' },
    { op: 'Sort / Aggregate', color: '#8B5CF6' },
    { op: 'Other', color: '#6B7280' },
  ];
  return (
    <div className="flex flex-wrap gap-3">
      {items.map(({ op, color }) => (
        <div key={op} className="flex items-center gap-1.5 text-xs text-gray-400">
          <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
          {op}
        </div>
      ))}
      <div className="flex items-center gap-1.5 text-xs text-gray-400">
        <div className="w-3 h-3 rounded-sm border-2 border-red-500 animate-pulse" />
        Bottleneck
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function ExecutionPlanTab({ analysis }) {
  if (!analysis) return null;

  const { nodes = [] } = analysis.execution_plan_simulation || {};
  const roots = buildTree(nodes);
  const bottlenecks = nodes.filter(n => n.is_bottleneck);

  if (nodes.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="text-gray-500 text-sm">No execution plan data available.</div>
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in space-y-4">
      {/* Legend */}
      <div className="glass-card p-3">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Node Legend</div>
        <Legend />
      </div>

      {/* Bottleneck warnings */}
      {bottlenecks.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start gap-2">
          <span className="text-red-400 text-lg">⚠</span>
          <div className="text-xs text-red-300">
            <span className="font-semibold">{bottlenecks.length} bottleneck{bottlenecks.length > 1 ? 's' : ''} detected: </span>
            {bottlenecks.map(n => n.operation + (n.table ? ` on ${n.table}` : '')).join(', ')}
          </div>
        </div>
      )}

      {/* Tree */}
      <div className="glass-card p-6 overflow-x-auto overflow-y-auto" style={{ minHeight: '300px' }}>
        <div className="flex justify-center min-w-max">
          {roots.map((root) => (
            <TreeNode key={root.id} node={root} depth={0} />
          ))}
        </div>
      </div>

      {/* Flat list for reference */}
      <div>
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Node Summary</div>
        <div className="space-y-1.5">
          {nodes.map((n, i) => (
            <div
              key={n.id}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs ${
                n.is_bottleneck ? 'bg-red-500/10 border border-red-500/20' : 'bg-navy-900 border border-navy-700'
              }`}
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: getNodeColor(n.operation) }}
              />
              <span className="font-semibold text-gray-200 w-36 flex-shrink-0">{n.operation}</span>
              {n.table && <span className="text-gray-400 font-mono">{n.table}</span>}
              <span className="ml-auto text-gray-500">~{(n.estimated_rows || 0).toLocaleString()} rows</span>
              <span className="text-gray-600">cost {(n.estimated_cost || 0).toFixed(0)}</span>
              {n.is_bottleneck && <span className="text-red-400 font-bold">BOTTLENECK</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
