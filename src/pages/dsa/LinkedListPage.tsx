import React, { useState } from 'react';

interface ListNode {
  id: number;
  value: number;
  x: number;
  y: number;
}

type ListType = 'singly' | 'doubly' | 'circular';
type Operation = 'insert-head' | 'insert-tail' | 'insert-pos' | 'delete-head' | 'delete-tail' | 'delete-val' | 'search' | 'reverse';

let nodeIdCounter = 0;

function makeNode(value: number, x: number, y: number): ListNode {
  return { id: nodeIdCounter++, value, x, y };
}

function computePositions(nodes: ListNode[]): ListNode[] {
  const startX = 60;
  const y = 160;
  const gap = 110;
  return nodes.map((n, i) => ({ ...n, x: startX + i * gap, y }));
}

export const LinkedListPage: React.FC = () => {
  const [listType, setListType] = useState<ListType>('singly');
  const [nodes, setNodes] = useState<ListNode[]>(() =>
    computePositions([4, 8, 15, 23, 42].map((v) => makeNode(v, 0, 0)))
  );
  const [operation, setOperation] = useState<Operation>('insert-tail');
  const [inputVal, setInputVal] = useState(99);
  const [inputPos, setInputPos] = useState(1);
  const [log, setLog] = useState<string[]>([]);
  const [highlighted, setHighlighted] = useState<number[]>([]);
  const [searchResult, setSearchResult] = useState<number | null>(null);

  const addLog = (msg: string) => setLog((prev) => [msg, ...prev.slice(0, 11)]);

  const reposition = (arr: ListNode[]) => computePositions(arr);

  const executeOp = () => {
    setSearchResult(null);
    setHighlighted([]);
    switch (operation) {
      case 'insert-head': {
        const newNode = makeNode(inputVal, 0, 0);
        const updated = reposition([newNode, ...nodes]);
        setNodes(updated);
        setHighlighted([updated[0].id]);
        addLog(`Inserted ${inputVal} at head. O(1)`);
        break;
      }
      case 'insert-tail': {
        const newNode = makeNode(inputVal, 0, 0);
        const updated = reposition([...nodes, newNode]);
        setNodes(updated);
        setHighlighted([updated[updated.length - 1].id]);
        addLog(`Inserted ${inputVal} at tail. O(n)`);
        break;
      }
      case 'insert-pos': {
        const pos = Math.max(0, Math.min(nodes.length, inputPos));
        const newNode = makeNode(inputVal, 0, 0);
        const arr = [...nodes];
        arr.splice(pos, 0, newNode);
        const updated = reposition(arr);
        setNodes(updated);
        setHighlighted([updated[pos].id]);
        addLog(`Inserted ${inputVal} at position ${pos}. O(n)`);
        break;
      }
      case 'delete-head': {
        if (nodes.length === 0) { addLog('List is empty.'); return; }
        const deleted = nodes[0].value;
        setNodes(reposition(nodes.slice(1)));
        addLog(`Deleted head (${deleted}). O(1)`);
        break;
      }
      case 'delete-tail': {
        if (nodes.length === 0) { addLog('List is empty.'); return; }
        const deleted = nodes[nodes.length - 1].value;
        setNodes(reposition(nodes.slice(0, -1)));
        addLog(`Deleted tail (${deleted}). O(n)`);
        break;
      }
      case 'delete-val': {
        const idx = nodes.findIndex((n) => n.value === inputVal);
        if (idx === -1) { addLog(`Value ${inputVal} not found.`); return; }
        const arr = [...nodes];
        arr.splice(idx, 1);
        setNodes(reposition(arr));
        addLog(`Deleted node with value ${inputVal}. O(n)`);
        break;
      }
      case 'search': {
        const idx = nodes.findIndex((n) => n.value === inputVal);
        if (idx === -1) {
          addLog(`Value ${inputVal} not found.`);
          setSearchResult(-1);
        } else {
          setHighlighted([nodes[idx].id]);
          setSearchResult(idx);
          addLog(`Found ${inputVal} at index ${idx}. O(n)`);
        }
        break;
      }
      case 'reverse': {
        const reversed = reposition([...nodes].reverse());
        setNodes(reversed);
        addLog(`Reversed linked list. O(n)`);
        break;
      }
    }
  };

  const SVG_W = Math.max(700, 60 + nodes.length * 110 + 60);
  const SVG_H = 320;
  const NODE_R = 28;

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ DSA / Linked List Visualizer</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">Linked List Visualizer</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Insert, delete, search and reverse singly, doubly, and circular linked lists with animated step-by-step visualization.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">List Type</h2>
              <div className="flex flex-col gap-1.5">
                {(['singly', 'doubly', 'circular'] as ListType[]).map((t) => (
                  <button key={t} onClick={() => setListType(t)}
                    className={`py-1.5 px-3 rounded text-xs font-semibold text-left capitalize ${listType === t ? 'bg-blue-600 text-white' : 'bg-[#0b0f17] border border-[#262d38] text-[#94a3b8] hover:text-white'}`}
                  >{t === 'singly' ? '→ Singly Linked' : t === 'doubly' ? '⇄ Doubly Linked' : '↺ Circular Linked'}</button>
                ))}
              </div>
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Operation</h2>
              <select value={operation} onChange={(e) => setOperation(e.target.value as Operation)}
                className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500">
                <option value="insert-head">Insert at Head</option>
                <option value="insert-tail">Insert at Tail</option>
                <option value="insert-pos">Insert at Position</option>
                <option value="delete-head">Delete Head</option>
                <option value="delete-tail">Delete Tail</option>
                <option value="delete-val">Delete by Value</option>
                <option value="search">Search</option>
                <option value="reverse">Reverse</option>
              </select>

              {['insert-head', 'insert-tail', 'insert-pos', 'delete-val', 'search'].includes(operation) && (
                <div>
                  <label className="text-xs text-[#94a3b8] block mb-1">Value</label>
                  <input type="number" value={inputVal} onChange={(e) => setInputVal(+e.target.value)}
                    className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500" />
                </div>
              )}

              {operation === 'insert-pos' && (
                <div>
                  <label className="text-xs text-[#94a3b8] block mb-1">Position (0-indexed)</label>
                  <input type="number" min={0} max={nodes.length} value={inputPos} onChange={(e) => setInputPos(+e.target.value)}
                    className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500" />
                </div>
              )}

              <button onClick={executeOp}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">
                ▶ Execute
              </button>
              <button onClick={() => { setNodes(reposition([4, 8, 15, 23, 42].map((v) => makeNode(v, 0, 0)))); setLog([]); setHighlighted([]); setSearchResult(null); }}
                className="w-full py-2 bg-[#1e293b] hover:bg-[#334155] border border-[#262d38] text-white font-semibold rounded-lg text-sm">
                ↺ Reset
              </button>
            </div>

            {/* Stats */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Stats</h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{nodes.length}</div><div className="text-[#94a3b8]">Nodes</div></div>
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{nodes.length > 0 ? nodes[0].value : '—'}</div><div className="text-[#94a3b8]">Head</div></div>
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{nodes.length > 0 ? nodes[nodes.length - 1].value : '—'}</div><div className="text-[#94a3b8]">Tail</div></div>
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className={`font-bold text-lg ${searchResult === -1 ? 'text-rose-400' : searchResult !== null ? 'text-emerald-400' : 'text-white'}`}>{searchResult === null ? '—' : searchResult === -1 ? '✕' : `idx ${searchResult}`}</div><div className="text-[#94a3b8]">Search</div></div>
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div className="xl:col-span-3 space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262d38] text-xs text-[#94a3b8]">
                <span>{listType === 'singly' ? '→ Singly' : listType === 'doubly' ? '⇄ Doubly' : '↺ Circular'} Linked List — {nodes.length} node{nodes.length !== 1 ? 's' : ''}</span>
                <span>Scroll horizontally if list is long</span>
              </div>
              <div className="bg-[#0b0f17] overflow-x-auto">
                <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ width: Math.max(700, SVG_W), height: SVG_H }}>
                  {/* NULL at end */}
                  {nodes.length > 0 && listType !== 'circular' && (
                    <g>
                      <line x1={nodes[nodes.length - 1].x + NODE_R} y1={nodes[nodes.length - 1].y}
                        x2={nodes[nodes.length - 1].x + 55} y2={nodes[nodes.length - 1].y}
                        stroke="#475569" strokeWidth={2} markerEnd="url(#ll-arr)" />
                      <text x={nodes[nodes.length - 1].x + 60} y={nodes[nodes.length - 1].y + 5}
                        fill="#475569" fontSize={12} fontFamily="monospace" fontWeight="bold">NULL</text>
                    </g>
                  )}

                  <defs>
                    <marker id="ll-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#64748b" />
                    </marker>
                    <marker id="ll-arr-rev" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#6366f1" />
                    </marker>
                    <marker id="ll-arr-circ" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#f59e0b" />
                    </marker>
                  </defs>

                  {/* Forward arrows */}
                  {nodes.map((node, i) => {
                    if (i >= nodes.length - 1 && listType !== 'circular') return null;
                    const nextNode = listType === 'circular' && i === nodes.length - 1 ? nodes[0] : nodes[i + 1];
                    if (!nextNode) return null;
                    const isCircularBack = listType === 'circular' && i === nodes.length - 1;
                    if (isCircularBack) {
                      const midY = node.y + 70;
                      return (
                        <g key={`circ-${i}`}>
                          <path d={`M ${node.x} ${node.y + NODE_R} L ${node.x} ${midY} L ${nextNode.x} ${midY} L ${nextNode.x} ${nextNode.y + NODE_R}`}
                            fill="none" stroke="#f59e0b" strokeWidth={2} markerEnd="url(#ll-arr-circ)" strokeDasharray="5,3" />
                        </g>
                      );
                    }
                    return (
                      <line key={`fwd-${i}`} x1={node.x + NODE_R} y1={node.y} x2={nextNode.x - NODE_R} y2={nextNode.y}
                        stroke="#475569" strokeWidth={2} markerEnd="url(#ll-arr)" />
                    );
                  })}

                  {/* Backward arrows (doubly) */}
                  {listType === 'doubly' && nodes.map((node, i) => {
                    if (i === 0) return null;
                    const prevNode = nodes[i - 1];
                    return (
                      <line key={`bwd-${i}`} x1={node.x - NODE_R} y1={node.y + 10} x2={prevNode.x + NODE_R} y2={prevNode.y + 10}
                        stroke="#6366f1" strokeWidth={1.5} markerEnd="url(#ll-arr-rev)" strokeDasharray="4,2" />
                    );
                  })}

                  {/* Nodes */}
                  {nodes.map((node, i) => {
                    const isHighlighted = highlighted.includes(node.id);
                    const isHead = i === 0;
                    const isTail = i === nodes.length - 1;
                    const fill = isHighlighted ? '#10b981' : isHead ? '#3b82f6' : isTail ? '#8b5cf6' : '#1e293b';
                    const stroke = isHighlighted ? '#34d399' : isHead ? '#60a5fa' : isTail ? '#a78bfa' : '#475569';
                    return (
                      <g key={node.id}>
                        {/* Box shadow */}
                        <rect x={node.x - NODE_R - 2} y={node.y - NODE_R - 2} width={NODE_R * 2 + 4} height={NODE_R * 2 + 4} rx={6} fill="#0b0f17" />
                        <rect x={node.x - NODE_R} y={node.y - NODE_R} width={NODE_R * 2} height={NODE_R * 2} rx={5}
                          fill={fill} stroke={stroke} strokeWidth={2} />
                        <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="central"
                          fill="white" fontSize={13} fontFamily="monospace" fontWeight="bold">{node.value}</text>
                        {/* Index */}
                        <text x={node.x} y={node.y - NODE_R - 8} textAnchor="middle"
                          fill="#94a3b8" fontSize={10} fontFamily="sans-serif">{i}</text>
                        {/* Head/Tail labels */}
                        {isHead && <text x={node.x} y={node.y + NODE_R + 14} textAnchor="middle" fill="#60a5fa" fontSize={9} fontFamily="sans-serif" fontWeight="bold">HEAD</text>}
                        {isTail && nodes.length > 1 && <text x={node.x} y={node.y + NODE_R + 14} textAnchor="middle" fill="#a78bfa" fontSize={9} fontFamily="sans-serif" fontWeight="bold">TAIL</text>}
                        {/* Next pointer box */}
                        <rect x={node.x - NODE_R} y={node.y + NODE_R - 1} width={NODE_R * 2} height={12} rx={2} fill="#0b0f17" stroke="#334155" strokeWidth={1} />
                        <text x={node.x} y={node.y + NODE_R + 6} textAnchor="middle" dominantBaseline="central" fill="#64748b" fontSize={8} fontFamily="monospace">
                          {i < nodes.length - 1 ? `→ ${nodes[i + 1]?.value}` : listType === 'circular' ? '→ HEAD' : 'NULL'}
                        </text>
                      </g>
                    );
                  })}

                  {nodes.length === 0 && (
                    <text x={350} y={160} textAnchor="middle" fill="#475569" fontSize={16} fontFamily="sans-serif">Empty List — Insert a node to begin</text>
                  )}
                </svg>
              </div>
            </div>

            {/* Operation Log */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Operation Log</h2>
              {log.length === 0 ? (
                <p className="text-xs text-[#94a3b8]">No operations yet. Execute an operation above.</p>
              ) : (
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {log.map((entry, i) => (
                    <div key={i} className={`text-xs font-mono px-2 py-1 rounded ${i === 0 ? 'bg-blue-950/40 border border-blue-700/40 text-blue-200' : 'text-[#94a3b8]'}`}>{entry}</div>
                  ))}
                </div>
              )}
            </div>

            {/* Complexity Reference */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-3">Time Complexity Reference</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                {[
                  { op: 'Insert Head', c: 'O(1)', col: 'text-emerald-400' },
                  { op: 'Insert Tail', c: 'O(n)', col: 'text-amber-400' },
                  { op: 'Delete Head', c: 'O(1)', col: 'text-emerald-400' },
                  { op: 'Delete Tail', c: 'O(n)', col: 'text-amber-400' },
                  { op: 'Search', c: 'O(n)', col: 'text-amber-400' },
                  { op: 'Insert at i', c: 'O(n)', col: 'text-amber-400' },
                  { op: 'Reverse', c: 'O(n)', col: 'text-amber-400' },
                  { op: 'Access', c: 'O(n)', col: 'text-rose-400' },
                ].map(({ op, c, col }) => (
                  <div key={op} className="bg-[#0b0f17] rounded p-2">
                    <div className="text-[#94a3b8]">{op}</div>
                    <div className={`font-mono font-bold ${col}`}>{c}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
