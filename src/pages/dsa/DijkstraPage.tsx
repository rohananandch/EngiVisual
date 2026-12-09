import React, { useState, useRef, useCallback } from 'react';

interface GraphNode {
  id: number;
  label: string;
  x: number;
  y: number;
}
interface GraphEdge {
  from: number;
  to: number;
  weight: number;
}

const PRESET_GRAPH = {
  nodes: [
    { id: 0, label: 'A', x: 120, y: 180 },
    { id: 1, label: 'B', x: 280, y: 80 },
    { id: 2, label: 'C', x: 280, y: 280 },
    { id: 3, label: 'D', x: 440, y: 80 },
    { id: 4, label: 'E', x: 440, y: 280 },
    { id: 5, label: 'F', x: 580, y: 180 },
  ],
  edges: [
    { from: 0, to: 1, weight: 4 },
    { from: 0, to: 2, weight: 2 },
    { from: 1, to: 2, weight: 1 },
    { from: 1, to: 3, weight: 5 },
    { from: 2, to: 4, weight: 8 },
    { from: 3, to: 4, weight: 2 },
    { from: 3, to: 5, weight: 6 },
    { from: 4, to: 5, weight: 3 },
  ],
};

function runDijkstra(nodes: GraphNode[], edges: GraphEdge[], source: number) {
  const dist: Record<number, number> = {};
  const prev: Record<number, number | null> = {};
  const visited = new Set<number>();
  const steps: { visited: number; dist: Record<number, number>; note: string }[] = [];

  nodes.forEach((n) => { dist[n.id] = Infinity; prev[n.id] = null; });
  dist[source] = 0;

  const pq = nodes.map((n) => n.id);

  while (pq.length > 0) {
    pq.sort((a, b) => dist[a] - dist[b]);
    const u = pq.shift()!;
    if (dist[u] === Infinity) break;
    visited.add(u);

    const neighbours = edges.filter((e) => e.from === u || e.to === u).map((e) => ({
      node: e.from === u ? e.to : e.from,
      weight: e.weight,
    }));

    for (const { node: v, weight: w } of neighbours) {
      if (visited.has(v)) continue;
      const alt = dist[u] + w;
      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = u;
      }
    }

    steps.push({ visited: u, dist: { ...dist }, note: `Visited ${nodes.find((n) => n.id === u)?.label}` });
  }

  return { dist, prev, steps };
}

function getPath(prev: Record<number, number | null>, target: number): number[] {
  const path: number[] = [];
  let cur: number | null = target;
  while (cur !== null) { path.unshift(cur); cur = prev[cur]; }
  return path;
}

const NODE_R = 24;

export const DijkstraPage: React.FC = () => {
  const [nodes, setNodes] = useState<GraphNode[]>(PRESET_GRAPH.nodes);
  const [edges, setEdges] = useState<GraphEdge[]>(PRESET_GRAPH.edges);
  const [source, setSource] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof runDijkstra> | null>(null);
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [addingEdge, setAddingEdge] = useState<number | null>(null);
  const [edgeWeight, setEdgeWeight] = useState(1);
  const svgRef = useRef<SVGSVGElement>(null);

  const run = useCallback(() => {
    const r = runDijkstra(nodes, edges, source);
    setResult(r);
    setStep(0);
  }, [nodes, edges, source]);

  const visitedUpToStep = result ? new Set(result.steps.slice(0, step + 1).map((s) => s.visited)) : new Set<number>();
  const currentDist = result ? result.steps[Math.min(step, result.steps.length - 1)]?.dist ?? {} : {};
  const pathNodes = result && target !== null ? new Set(getPath(result.prev, target)) : new Set<number>();

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 700;
    const y = ((e.clientY - rect.top) / rect.height) * 400;

    // Check if clicked on a node
    const clicked = nodes.find((n) => Math.hypot(n.x - x, n.y - y) < NODE_R + 4);
    if (clicked) {
      if (addingEdge === null) {
        setAddingEdge(clicked.id);
      } else if (addingEdge !== clicked.id) {
        const exists = edges.some((e) => (e.from === addingEdge && e.to === clicked.id) || (e.from === clicked.id && e.to === addingEdge));
        if (!exists) {
          setEdges((prev) => [...prev, { from: addingEdge, to: clicked.id, weight: edgeWeight }]);
        }
        setAddingEdge(null);
        setResult(null);
      } else {
        setAddingEdge(null);
      }
      return;
    }

    // Add a new node
    if (addingEdge === null) {
      const newId = nodes.length > 0 ? Math.max(...nodes.map((n) => n.id)) + 1 : 0;
      const label = String.fromCharCode(65 + newId % 26);
      setNodes((prev) => [...prev, { id: newId, label, x, y }]);
      setResult(null);
    }
  };

  const reset = () => {
    setNodes(PRESET_GRAPH.nodes);
    setEdges(PRESET_GRAPH.edges);
    setSource(0);
    setResult(null);
    setStep(0);
    setTarget(null);
    setAddingEdge(null);
  };

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ DSA / Dijkstra's Shortest Path</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">Dijkstra's Shortest Path Algorithm</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Single-source shortest path with priority queue extraction. Click canvas to add nodes, click two nodes to connect them.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Controls</h2>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Source Node</label>
                <select value={source} onChange={(e) => { setSource(+e.target.value); setResult(null); }}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {nodes.map((n) => <option key={n.id} value={n.id}>{n.label} (Node {n.id})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Edge Weight (for adding)</label>
                <input type="number" min={1} max={99} value={edgeWeight} onChange={(e) => setEdgeWeight(+e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              {addingEdge !== null && (
                <div className="p-2 bg-blue-950/40 border border-blue-700/40 rounded text-xs text-blue-300">
                  Click another node to connect to <strong>{nodes.find((n) => n.id === addingEdge)?.label}</strong>
                </div>
              )}
              <button onClick={run} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">▶ Run Dijkstra</button>
              <button onClick={reset} className="w-full py-2 bg-[#1e293b] hover:bg-[#334155] border border-[#262d38] text-white font-semibold rounded-lg text-sm">↺ Reset Graph</button>
            </div>

            {/* Step Controls */}
            {result && (
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Step Playback</h2>
                <p className="text-xs text-[#94a3b8]">Step {step + 1} / {result.steps.length}</p>
                <input type="range" min={0} max={result.steps.length - 1} value={step}
                  onChange={(e) => setStep(+e.target.value)}
                  className="w-full accent-blue-500"
                />
                <div className="flex gap-2">
                  <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}
                    className="flex-1 py-1 bg-[#1e293b] border border-[#262d38] rounded text-xs text-white disabled:opacity-40">‹ Prev</button>
                  <button onClick={() => setStep((s) => Math.min(result.steps.length - 1, s + 1))} disabled={step >= result.steps.length - 1}
                    className="flex-1 py-1 bg-[#1e293b] border border-[#262d38] rounded text-xs text-white disabled:opacity-40">Next ›</button>
                </div>
                <p className="text-xs text-blue-300 font-mono">{result.steps[step]?.note}</p>
              </div>
            )}

            {/* Target Path */}
            {result && (
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Shortest Path To</h2>
                <select value={target ?? ''} onChange={(e) => setTarget(e.target.value === '' ? null : +e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none"
                >
                  <option value="">— Select target —</option>
                  {nodes.filter((n) => n.id !== source).map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
                </select>
                {target !== null && (
                  <div>
                    <p className="text-xs text-[#94a3b8]">Distance: <span className="text-white font-bold">{result.dist[target] === Infinity ? '∞' : result.dist[target]}</span></p>
                    <p className="text-xs text-[#94a3b8]">Path: <span className="text-emerald-300 font-mono">{getPath(result.prev, target).map((id) => nodes.find((n) => n.id === id)?.label).join(' → ')}</span></p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Graph Canvas */}
          <div className="xl:col-span-2">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262d38] text-xs text-[#94a3b8]">
                <span>Interactive Graph — click to add nodes, click node then another node to add edge</span>
              </div>
              <div className="bg-[#0b0f17] p-2">
                <svg ref={svgRef} viewBox="0 0 700 400" className="w-full h-[400px] cursor-crosshair" onClick={handleSvgClick}>
                  <defs>
                    <marker id="dijk-arr" viewBox="0 0 10 10" refX="20" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#64748b" />
                    </marker>
                    <marker id="dijk-arr-hl" viewBox="0 0 10 10" refX="20" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#10b981" />
                    </marker>
                  </defs>

                  {/* Edges */}
                  {edges.map((edge, i) => {
                    const from = nodes.find((n) => n.id === edge.from);
                    const to = nodes.find((n) => n.id === edge.to);
                    if (!from || !to) return null;
                    const isPath = target !== null && pathNodes.has(edge.from) && pathNodes.has(edge.to) &&
                      Math.abs([...pathNodes].indexOf(edge.from) - [...pathNodes].indexOf(edge.to)) === 1;
                    const mx = (from.x + to.x) / 2;
                    const my = (from.y + to.y) / 2;
                    return (
                      <g key={i}>
                        <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                          stroke={isPath ? '#10b981' : '#334155'} strokeWidth={isPath ? 3 : 1.5}
                          markerEnd={`url(#${isPath ? 'dijk-arr-hl' : 'dijk-arr'})`}
                        />
                        <rect x={mx - 10} y={my - 9} width={20} height={16} rx={3} fill="#1e293b" stroke="#475569" strokeWidth={1} />
                        <text x={mx} y={my + 1} textAnchor="middle" dominantBaseline="central" fill="#f8fafc" fontSize={10} fontFamily="monospace" fontWeight="bold">{edge.weight}</text>
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {nodes.map((node) => {
                    const isSource = node.id === source;
                    const isVisited = visitedUpToStep.has(node.id);
                    const isInPath = pathNodes.has(node.id);
                    const isAddingFrom = addingEdge === node.id;
                    const dist = currentDist[node.id];
                    const fill = isAddingFrom ? '#f59e0b' : isInPath ? '#10b981' : isSource ? '#3b82f6' : isVisited ? '#6366f1' : '#1e293b';
                    return (
                      <g key={node.id}>
                        <circle cx={node.x} cy={node.y} r={NODE_R} fill={fill} stroke={isAddingFrom ? '#fbbf24' : isInPath ? '#34d399' : '#475569'} strokeWidth={isInPath || isAddingFrom ? 2.5 : 1.5} />
                        <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="central" fill="white" fontSize={13} fontFamily="sans-serif" fontWeight="bold">{node.label}</text>
                        {dist !== undefined && dist !== Infinity && (
                          <text x={node.x} y={node.y + NODE_R + 12} textAnchor="middle" fill="#38bdf8" fontSize={10} fontFamily="monospace" fontWeight="bold">{dist}</text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="px-4 py-2 border-t border-[#262d38] flex gap-4 text-xs text-[#94a3b8]">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block" /> Source</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" /> Visited</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Shortest Path</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500 inline-block" /> Connecting…</span>
              </div>
            </div>
          </div>

          {/* Distance Table */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Distance Table</h2>
              {result ? (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#262d38]">
                      <th className="text-left pb-2 text-[#94a3b8]">Node</th>
                      <th className="text-center pb-2 text-[#94a3b8]">Dist</th>
                      <th className="text-center pb-2 text-[#94a3b8]">Via</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map((n) => (
                      <tr key={n.id} className={`border-b border-[#262d38]/50 ${pathNodes.has(n.id) ? 'bg-emerald-950/20' : ''}`}>
                        <td className="py-1.5 font-bold text-white">{n.label}</td>
                        <td className="py-1.5 text-center font-mono text-blue-300">
                          {currentDist[n.id] === Infinity || currentDist[n.id] === undefined ? '∞' : currentDist[n.id]}
                        </td>
                        <td className="py-1.5 text-center text-[#94a3b8]">
                          {result.prev[n.id] !== null ? nodes.find((x) => x.id === result.prev[n.id])?.label : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-[#94a3b8] text-center py-4">Run algorithm to see distances</p>
              )}
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2 text-xs text-[#94a3b8]">
              <h2 className="text-xs font-bold uppercase tracking-wider">Algorithm</h2>
              <div className="space-y-1.5">
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">1.</span> Set dist[source] = 0, all others = ∞</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">2.</span> Extract min-dist unvisited node u</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">3.</span> Relax neighbours: dist[v] = min(dist[v], dist[u] + w)</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">4.</span> Mark u visited. Repeat until queue empty</div>
                <div className="flex items-start gap-2"><span className="text-emerald-400 mt-0.5">✓</span> Time complexity: O((V + E) log V)</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
