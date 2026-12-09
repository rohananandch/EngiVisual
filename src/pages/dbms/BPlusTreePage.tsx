import React, { useState } from 'react';

interface BPlusNode {
  keys: number[];
  children: BPlusNode[];
  isLeaf: boolean;
  next?: BPlusNode | null;
  id: number;
}

let nodeIdCtr = 0;
function newNode(isLeaf: boolean): BPlusNode {
  return { keys: [], children: [], isLeaf, next: null, id: nodeIdCtr++ };
}

class BPlusTree {
  root: BPlusNode;
  order: number; // max children = order, max keys = order-1
  log: string[] = [];

  constructor(order: number) {
    this.order = order;
    this.root = newNode(true);
  }

  private leafCapacity() { return this.order - 1; }
  private internalCapacity() { return this.order - 1; }

  search(key: number): boolean {
    let node = this.root;
    while (!node.isLeaf) {
      let i = 0;
      while (i < node.keys.length && key >= node.keys[i]) i++;
      node = node.children[i];
    }
    return node.keys.includes(key);
  }

  insert(key: number): void {
    this.log = [];
    if (this.search(key)) { this.log.push(`Key ${key} already exists.`); return; }
    this.log.push(`Inserting ${key}…`);
    const result = this._insert(this.root, key);
    if (result) {
      const newRoot = newNode(false);
      newRoot.keys = [result.midKey];
      newRoot.children = [this.root, result.newNode];
      this.root = newRoot;
      this.log.push(`Root split. New root key: ${result.midKey}`);
    }
  }

  private _insert(node: BPlusNode, key: number): { midKey: number; newNode: BPlusNode } | null {
    if (node.isLeaf) {
      // Insert sorted
      let i = 0;
      while (i < node.keys.length && node.keys[i] < key) i++;
      node.keys.splice(i, 0, key);
      this.log.push(`Inserted ${key} into leaf`);

      if (node.keys.length > this.leafCapacity()) {
        return this._splitLeaf(node);
      }
      return null;
    } else {
      let i = 0;
      while (i < node.keys.length && key >= node.keys[i]) i++;
      const result = this._insert(node.children[i], key);
      if (result) {
        node.keys.splice(i, 0, result.midKey);
        node.children.splice(i + 1, 0, result.newNode);
        this.log.push(`Pushed up key ${result.midKey} to internal node`);
        if (node.keys.length > this.internalCapacity()) {
          return this._splitInternal(node);
        }
      }
      return null;
    }
  }

  private _splitLeaf(node: BPlusNode): { midKey: number; newNode: BPlusNode } {
    const mid = Math.ceil(node.keys.length / 2);
    const newLeaf = newNode(true);
    newLeaf.keys = node.keys.splice(mid);
    newLeaf.next = node.next;
    node.next = newLeaf;
    this.log.push(`Leaf split. Left: [${node.keys}], Right: [${newLeaf.keys}], promoted: ${newLeaf.keys[0]}`);
    return { midKey: newLeaf.keys[0], newNode: newLeaf };
  }

  private _splitInternal(node: BPlusNode): { midKey: number; newNode: BPlusNode } {
    const mid = Math.floor(node.keys.length / 2);
    const midKey = node.keys[mid];
    const newInternal = newNode(false);
    newInternal.keys = node.keys.splice(mid + 1);
    node.keys.splice(mid, 1);
    newInternal.children = node.children.splice(mid + 1);
    this.log.push(`Internal split. Promoted: ${midKey}`);
    return { midKey, newNode: newInternal };
  }

  getLeafChain(): number[] {
    let node = this.root;
    while (!node.isLeaf) node = node.children[0];
    const vals: number[] = [];
    let cur: BPlusNode | null | undefined = node;
    while (cur) { vals.push(...cur.keys); cur = cur.next; }
    return vals;
  }

  getHeight(): number {
    let h = 1;
    let node = this.root;
    while (!node.isLeaf) { h++; node = node.children[0]; }
    return h;
  }

  getNodeCount(): number {
    let count = 0;
    const dfs = (n: BPlusNode) => { count++; if (!n.isLeaf) n.children.forEach(dfs); };
    dfs(this.root);
    return count;
  }
}

// Flatten tree for rendering
interface RenderNode {
  id: number;
  keys: number[];
  isLeaf: boolean;
  level: number;
  x: number;
  parentId: number | null;
  childrenIds: number[];
}

function flattenTree(root: BPlusNode): RenderNode[] {
  const result: RenderNode[] = [];
  const queue: { node: BPlusNode; level: number; parentId: number | null }[] = [{ node: root, level: 0, parentId: null }];
  const levelWidths: Record<number, number> = {};
  const levelCounts: Record<number, number> = {};

  // First pass to count
  const countQueue: { node: BPlusNode; level: number }[] = [{ node: root, level: 0 }];
  while (countQueue.length) {
    const { node, level } = countQueue.shift()!;
    levelWidths[level] = (levelWidths[level] || 0) + 1;
    if (!node.isLeaf) node.children.forEach((c) => countQueue.push({ node: c, level: level + 1 }));
  }

  while (queue.length) {
    const { node, level, parentId } = queue.shift()!;
    levelCounts[level] = (levelCounts[level] || 0);
    const totalAtLevel = levelWidths[level];
    const xSpacing = Math.max(80, 600 / (totalAtLevel + 1));
    const x = (levelCounts[level] + 1) * xSpacing;
    levelCounts[level]++;

    const rn: RenderNode = {
      id: node.id,
      keys: [...node.keys],
      isLeaf: node.isLeaf,
      level,
      x,
      parentId,
      childrenIds: node.children.map((c) => c.id),
    };
    result.push(rn);
    if (!node.isLeaf) {
      node.children.forEach((c) => queue.push({ node: c, level: level + 1, parentId: node.id }));
    }
  }
  return result;
}

export const BPlusTreePage: React.FC = () => {
  const [order, setOrder] = useState(4);
  const [tree, setTree] = useState(() => { const t = new BPlusTree(4); [10, 20, 5, 6, 12, 30, 7, 17].forEach((k) => t.insert(k)); return t; });
  const [insertVal, setInsertVal] = useState(25);
  const [searchVal, setSearchVal] = useState(12);
  const [searchResult, setSearchResult] = useState<boolean | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [renderNodes, setRenderNodes] = useState<RenderNode[]>(() => flattenTree(tree.root));
  const [highlightedKeys, setHighlightedKeys] = useState<number[]>([]);

  const refreshTree = (t: BPlusTree) => {
    setRenderNodes(flattenTree(t.root));
    setTree(Object.assign(Object.create(Object.getPrototypeOf(t)), t));
  };

  const handleInsert = () => {
    tree.insert(insertVal);
    setLog((prev) => [...tree.log, ...prev].slice(0, 20));
    setHighlightedKeys([insertVal]);
    refreshTree(tree);
    setSearchResult(null);
  };

  const handleSearch = () => {
    const found = tree.search(searchVal);
    setSearchResult(found);
    setHighlightedKeys(found ? [searchVal] : []);
    setLog((prev) => [`Search ${searchVal}: ${found ? 'FOUND ✓' : 'NOT FOUND ✕'}`, ...prev].slice(0, 20));
  };

  const handleReset = () => {
    nodeIdCtr = 0;
    const t = new BPlusTree(order);
    [10, 20, 5, 6, 12, 30, 7, 17].forEach((k) => t.insert(k));
    setTree(t);
    setLog([]);
    setRenderNodes(flattenTree(t.root));
    setHighlightedKeys([]);
    setSearchResult(null);
  };

  const levelYMap: Record<number, number> = {};
  renderNodes.forEach((n) => { levelYMap[n.level] = 60 + n.level * 90; });

  const maxX = Math.max(...renderNodes.map((n) => n.x), 600) + 80;
  const svgH = Math.max(300, (Math.max(...renderNodes.map((n) => n.level)) + 1) * 90 + 60);

  const leafChain = tree.getLeafChain();

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ DBMS / B+ Tree Visualizer</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">B+ Tree Visualizer</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Interactive B+ tree with insert, search, and automatic splitting. Leaf nodes form a linked chain for range queries.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Configuration</h2>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Order (max children per node)</label>
                <select value={order} onChange={(e) => { setOrder(+e.target.value); handleReset(); }}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none">
                  {[3, 4, 5, 6].map((o) => <option key={o} value={o}>Order {o} (max {o - 1} keys)</option>)}
                </select>
              </div>
              <button onClick={handleReset} className="w-full py-2 bg-[#1e293b] hover:bg-[#334155] border border-[#262d38] text-white font-semibold rounded-lg text-sm">↺ Reset Tree</button>
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Insert</h2>
              <input type="number" value={insertVal} onChange={(e) => setInsertVal(+e.target.value)}
                className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500" />
              <button onClick={handleInsert} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">+ Insert Key</button>
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Search</h2>
              <input type="number" value={searchVal} onChange={(e) => setSearchVal(+e.target.value)}
                className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-purple-500" />
              <button onClick={handleSearch} className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-sm">🔍 Search</button>
              {searchResult !== null && (
                <div className={`p-2 rounded text-xs text-center font-bold ${searchResult ? 'bg-emerald-950/40 border border-emerald-700/40 text-emerald-300' : 'bg-rose-950/40 border border-rose-700/40 text-rose-300'}`}>
                  {searchResult ? `${searchVal} FOUND ✓` : `${searchVal} NOT FOUND ✕`}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Stats</h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{tree.getHeight()}</div><div className="text-[#94a3b8]">Height</div></div>
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{tree.getNodeCount()}</div><div className="text-[#94a3b8]">Nodes</div></div>
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{leafChain.length}</div><div className="text-[#94a3b8]">Keys</div></div>
                <div className="bg-[#0b0f17] rounded p-2 text-center"><div className="text-white font-bold text-lg">{order}</div><div className="text-[#94a3b8]">Order</div></div>
              </div>
            </div>
          </div>

          {/* Tree Visualization */}
          <div className="xl:col-span-3 space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262d38] text-xs text-[#94a3b8]">
                <span>B+ Tree (Order {order}) — scroll horizontally if tree is wide</span>
              </div>
              <div className="bg-[#0b0f17] overflow-x-auto">
                <svg viewBox={`0 0 ${maxX} ${svgH}`} style={{ width: Math.max(700, maxX), height: svgH }}>
                  {/* Edges */}
                  {renderNodes.map((node) =>
                    node.childrenIds.map((cid) => {
                      const child = renderNodes.find((n) => n.id === cid);
                      if (!child) return null;
                      const parentY = levelYMap[node.level] ?? 60;
                      const childY = levelYMap[child.level] ?? 150;
                      return (
                        <line key={`${node.id}-${cid}`}
                          x1={node.x} y1={parentY + 20} x2={child.x} y2={childY - 20}
                          stroke="#334155" strokeWidth={1.5} />
                      );
                    })
                  )}

                  {/* Leaf chain arrows */}
                  {renderNodes.filter((n) => n.isLeaf).sort((a, b) => a.x - b.x).map((leaf, i, arr) => {
                    if (i >= arr.length - 1) return null;
                    const nextLeaf = arr[i + 1];
                    const y = levelYMap[leaf.level] ?? 200;
                    return (
                      <line key={`leaf-${leaf.id}`}
                        x1={leaf.x + 35} y1={y}
                        x2={nextLeaf.x - 35} y2={y}
                        stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4,2"
                        markerEnd="url(#bp-arr-chain)" />
                    );
                  })}

                  <defs>
                    <marker id="bp-arr-chain" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#f59e0b" />
                    </marker>
                  </defs>

                  {/* Nodes */}
                  {renderNodes.map((node) => {
                    const y = levelYMap[node.level] ?? 60;
                    const keyW = 36;
                    const totalW = node.keys.length * keyW + (node.keys.length + 1) * 2;
                    const startX = node.x - totalW / 2;
                    const isHighlighted = node.keys.some((k) => highlightedKeys.includes(k));

                    return (
                      <g key={node.id}>
                        {/* Node background */}
                        <rect x={startX - 4} y={y - 22} width={totalW + 8} height={44}
                          rx={6} fill={node.isLeaf ? '#1e3a5f' : '#1e293b'}
                          stroke={isHighlighted ? '#3b82f6' : node.isLeaf ? '#1d4ed8' : '#475569'}
                          strokeWidth={isHighlighted ? 2.5 : 1.5} />

                        {/* Keys */}
                        {node.keys.map((k, ki) => {
                          const kx = startX + ki * keyW + ki * 2 + keyW / 2;
                          const isHL = highlightedKeys.includes(k);
                          return (
                            <g key={ki}>
                              <rect x={startX + ki * (keyW + 2)} y={y - 16} width={keyW} height={32}
                                rx={4} fill={isHL ? '#3b82f6' : node.isLeaf ? '#1d4ed8' : '#374151'} />
                              <text x={kx} y={y + 1} textAnchor="middle" dominantBaseline="central"
                                fill="white" fontSize={12} fontFamily="monospace" fontWeight="bold">{k}</text>
                            </g>
                          );
                        })}

                        {/* Level label */}
                        {node.level === 0 && (
                          <text x={node.x} y={y - 28} textAnchor="middle" fill="#94a3b8" fontSize={9}>ROOT</text>
                        )}
                        {node.isLeaf && (
                          <text x={node.x} y={y + 28} textAnchor="middle" fill="#f59e0b" fontSize={8}>LEAF</text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="px-4 py-2 border-t border-[#262d38] flex gap-4 text-xs text-[#94a3b8]">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#374151] inline-block border border-[#475569]" /> Internal node</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#1d4ed8] inline-block" /> Leaf node</span>
                <span className="flex items-center gap-1.5"><span className="text-amber-400">- - →</span> Leaf chain pointer</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-500 inline-block" /> Highlighted key</span>
              </div>
            </div>

            {/* Leaf chain */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Sorted Leaf Chain (Range Query Support)</h2>
              <div className="flex flex-wrap gap-1.5 items-center">
                {leafChain.map((k, i) => (
                  <React.Fragment key={i}>
                    <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${highlightedKeys.includes(k) ? 'bg-blue-600 text-white' : 'bg-[#1d4ed8] text-white'}`}>{k}</span>
                    {i < leafChain.length - 1 && <span className="text-amber-400 text-sm">→</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Log */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Operation Log</h2>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {log.length === 0 ? <p className="text-xs text-[#94a3b8]">No operations yet.</p> : log.map((l, i) => (
                  <div key={i} className={`text-xs font-mono px-2 py-1 rounded ${i === 0 ? 'bg-blue-950/40 border border-blue-700/40 text-blue-200' : 'text-[#94a3b8]'}`}>{l}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
