import React, { useState, useMemo } from 'react';

export interface GraphStateItem {
  id: number;
  name: string;
  isStart?: boolean;
  isAccept?: boolean;
  subLabel?: string;
}

export interface GraphTransitionItem {
  from: number;
  to: number;
  symbol: string;
}

interface AutomatonGraphViewProps {
  title: string;
  states: GraphStateItem[];
  transitions: GraphTransitionItem[];
  isNfa?: boolean;
}

export const AutomatonGraphView: React.FC<AutomatonGraphViewProps> = ({
  title,
  states,
  transitions,
  isNfa = false
}) => {
  const [showDotModal, setShowDotModal] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);

  // Group transitions between same from -> to
  const edgeMap = useMemo(() => {
    const map = new Map<string, { from: number; to: number; symbols: string[] }>();
    transitions.forEach((t) => {
      const k = `${t.from}->${t.to}`;
      if (!map.has(k)) {
        map.set(k, { from: t.from, to: t.to, symbols: [t.symbol] });
      } else {
        const entry = map.get(k)!;
        if (!entry.symbols.includes(t.symbol)) entry.symbols.push(t.symbol);
      }
    });
    return Array.from(map.values());
  }, [transitions]);

  // Compute node positions (layered or diamond or circular)
  const { positions, width, height } = useMemo(() => {
    const n = states.length;
    const pos = new Map<number, { x: number; y: number }>();
    const w = 700;
    const h = 340;

    if (n === 2) {
      pos.set(states[0].id, { x: 220, y: 170 });
      pos.set(states[1].id, { x: 480, y: 170 });
    } else if (n === 3) {
      pos.set(states[0].id, { x: 180, y: 170 });
      pos.set(states[1].id, { x: 440, y: 110 });
      pos.set(states[2].id, { x: 440, y: 230 });
    } else if (n === 4) {
      pos.set(states[0].id, { x: 140, y: 170 });
      pos.set(states[1].id, { x: 320, y: 100 });
      pos.set(states[2].id, { x: 320, y: 240 });
      pos.set(states[3].id, { x: 500, y: 170 });
    } else if (n === 6 && isNfa) {
      // Canonical Thompson Union Diamond Layout for (a|b) matching Screenshot 2!
      pos.set(states[0].id, { x: 120, y: 170 }); // s0
      pos.set(states[1].id, { x: 270, y: 100 }); // s1
      pos.set(states[2].id, { x: 420, y: 100 }); // s2
      pos.set(states[3].id, { x: 270, y: 240 }); // s3
      pos.set(states[4].id, { x: 420, y: 240 }); // s4
      pos.set(states[5].id, { x: 570, y: 170 }); // s5
    } else {
      // Circle layout for general cases
      const centerX = 350;
      const centerY = 170;
      const radius = Math.min(140, Math.max(90, 220 - n * 8));
      states.forEach((st, i) => {
        const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
        pos.set(st.id, {
          x: Math.round(centerX + radius * Math.cos(angle)),
          y: Math.round(centerY + radius * Math.sin(angle))
        });
      });
    }

    return { positions: pos, width: w, height: h };
  }, [states, isNfa]);

  // Generate Graphviz DOT text for modal
  const dotText = useMemo(() => {
    let dot = `digraph Automaton {\n  rankdir=LR;\n  node [shape=circle, fontname="Helvetica"];\n`;
    states.forEach((s) => {
      const shape = s.isAccept ? 'doublecircle' : 'circle';
      const color = s.isStart ? 'blue' : s.isAccept ? 'green' : 'black';
      dot += `  "${s.name}" [shape=${shape}, color=${color}];\n`;
    });
    transitions.forEach((t) => {
      const fromSt = states.find((s) => s.id === t.from)?.name ?? String(t.from);
      const toSt = states.find((s) => s.id === t.to)?.name ?? String(t.to);
      const sym = t.symbol === 'ε' ? 'eps' : t.symbol;
      dot += `  "${fromSt}" -> "${toSt}" [label="${sym}"];\n`;
    });
    dot += `}\n`;
    return dot;
  }, [states, transitions]);

  return (
    <div className="bg-[#161b22] border border-[#262d38] rounded-[10px] overflow-hidden flex flex-col shadow-sm">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262d38] bg-[#0e1116]/60">
        <span className="text-xs font-semibold text-[#94a3b8] tracking-wide">
          {title}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(1)}
            className="px-2.5 py-1 text-[11px] font-medium bg-[#1e293b] hover:bg-[#334155] border border-[#262d38] rounded text-[#f8fafc] transition-colors"
          >
            Center
          </button>
          <button
            onClick={() => setShowDotModal(true)}
            className="px-2.5 py-1 text-[11px] font-medium bg-[#1e293b] hover:bg-[#334155] border border-[#262d38] rounded text-[#f8fafc] transition-colors"
          >
            View DOT
          </button>
        </div>
      </div>

      {/* SVG Canvas matching Screenshot 2, 3, 4 */}
      <div className="relative w-full h-[360px] bg-[#0b0f17] overflow-hidden flex items-center justify-center p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full select-none"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
        >
          <defs>
            {/* Markers */}
            <marker
              id="arr-gray"
              viewBox="0 0 10 10"
              refX="28"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#94a3b8" />
            </marker>
            <marker
              id="arr-eps"
              viewBox="0 0 10 10"
              refX="28"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#8b5cf6" />
            </marker>
            <marker
              id="arr-start"
              viewBox="0 0 10 10"
              refX="24"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#3b82f6" />
            </marker>
          </defs>

          {/* 1. Transitions / Edges */}
          {edgeMap.map((edge, idx) => {
            const p1 = positions.get(edge.from);
            const p2 = positions.get(edge.to);
            if (!p1 || !p2) return null;

            const isEps = edge.symbols.includes('ε') || edge.symbols.includes('eps');
            const label = edge.symbols.map((s) => (s === 'ε' ? 'eps' : s)).join(',');

            // Self Loop
            if (edge.from === edge.to) {
              const x = p1.x;
              const y = p1.y - 22;
              const pathD = `M ${x - 12} ${y} C ${x - 28} ${y - 45}, ${x + 28} ${y - 45}, ${x + 12} ${y}`;
              return (
                <g key={idx}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isEps ? '#8b5cf6' : '#64748b'}
                    strokeWidth="2"
                    markerEnd={`url(#${isEps ? 'arr-eps' : 'arr-gray'})`}
                  />
                  <rect
                    x={x - 14}
                    y={y - 50}
                    width={28}
                    height={16}
                    rx={4}
                    fill="#1e293b"
                    stroke="#475569"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={y - 40}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isEps ? '#c084fc' : '#38bdf8'}
                    fontFamily="monospace"
                    fontSize={10}
                    fontWeight="bold"
                  >
                    {label}
                  </text>
                </g>
              );
            }

            // Normal Edge
            const reverseEdge = edgeMap.find((e) => e.from === edge.to && e.to === edge.from);
            const isCurved = Boolean(reverseEdge);
            const midX = (p1.x + p2.x) / 2;
            const midY = (p1.y + p2.y) / 2;

            let pathD = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
            let labelX = midX;
            let labelY = midY;

            if (isCurved) {
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const nx = -dy / dist;
              const ny = dx / dist;
              const offset = 26;
              const cx = midX + nx * offset;
              const cy = midY + ny * offset;
              pathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
              labelX = cx;
              labelY = cy;
            }

            const strokeColor = isEps ? '#8b5cf6' : '#64748b';
            const markerId = isEps ? 'arr-eps' : 'arr-gray';

            return (
              <g key={idx}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  markerEnd={`url(#${markerId})`}
                />
                {/* Label pill matching Screenshot 2 & 4 */}
                <g transform={`translate(${labelX}, ${labelY})`}>
                  <rect
                    x={isEps ? -16 : -14}
                    y={-10}
                    width={isEps ? 32 : 28}
                    height={18}
                    rx={5}
                    fill={isEps ? '#8b5cf6' : '#1e293b'}
                    stroke={isEps ? '#a78bfa' : '#3b82f6'}
                    strokeWidth="1"
                  />
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontFamily="monospace"
                    fontSize={10}
                    fontWeight="bold"
                  >
                    {label}
                  </text>
                </g>
              </g>
            );
          })}

          {/* 2. States / Nodes */}
          {states.map((st) => {
            const pos = positions.get(st.id);
            if (!pos) return null;

            const isStart = st.isStart;
            const isAccept = st.isAccept;

            return (
              <g key={st.id} transform={`translate(${pos.x}, ${pos.y})`}>
                {/* Start Arrow */}
                {isStart && (
                  <g transform="translate(-56, 0)">
                    <line
                      x1={0}
                      y1={0}
                      x2={32}
                      y2={0}
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      markerEnd="url(#arr-start)"
                    />
                    <text
                      x={8}
                      y={-6}
                      fill="#60a5fa"
                      fontFamily="sans-serif"
                      fontSize={9}
                      fontWeight="bold"
                    >
                      START
                    </text>
                  </g>
                )}

                {/* State Circle */}
                {isAccept ? (
                  // Double circle for accept state
                  <>
                    <circle
                      r={24}
                      fill="#042f2e"
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                    <circle
                      r={19}
                      fill="#042f2e"
                      stroke="#10b981"
                      strokeWidth="1.5"
                    />
                  </>
                ) : isStart ? (
                  // Single blue circle for start state
                  <circle
                    r={22}
                    fill="#1e3a8a"
                    stroke="#3b82f6"
                    strokeWidth="2"
                  />
                ) : (
                  // Standard node
                  <circle
                    r={22}
                    fill="#1e293b"
                    stroke="#475569"
                    strokeWidth="2"
                  />
                )}

                {/* State Label (e.g. s0, D0, M0) */}
                <text
                  x={0}
                  y={0}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  fontFamily="system-ui, sans-serif"
                  fontWeight="bold"
                  fontSize={13}
                >
                  {st.name}
                </text>

                {/* Subtitle / Subsets under node (e.g. {0, 1, 3}) */}
                {st.subLabel && (
                  <text
                    x={0}
                    y={36}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontFamily="monospace"
                    fontSize={10}
                    fontWeight="500"
                  >
                    {st.subLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend below matching Screenshot 2 */}
      <div className="flex items-center gap-6 px-4 py-2 border-t border-[#262d38] bg-[#0e1116]/80 text-[11px] text-[#94a3b8]">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#1e3a8a] border border-[#3b82f6]" />
          <span>Start</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border-2 border-double border-[#10b981] bg-[#042f2e]" />
          <span>Accept (Double)</span>
        </span>
        {isNfa && (
          <span className="flex items-center gap-2">
            <span className="w-4 h-0.5 bg-[#8b5cf6]" />
            <span>ε-Transition</span>
          </span>
        )}
      </div>

      {/* View DOT Modal */}
      {showDotModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 max-w-lg w-full shadow-2xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#262d38]">
              <h3 className="text-sm font-bold text-white">Graphviz DOT Specification</h3>
              <button
                onClick={() => setShowDotModal(false)}
                className="text-[#94a3b8] hover:text-white text-base"
              >
                ✕
              </button>
            </div>
            <textarea
              readOnly
              rows={12}
              value={dotText}
              className="w-full bg-[#0b0f17] border border-[#262d38] rounded p-2.5 font-mono text-xs text-[#e2e8f0] resize-y"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => navigator.clipboard.writeText(dotText)}
                className="px-3 py-1.5 bg-[#2563eb] hover:bg-blue-600 rounded text-xs font-semibold text-white"
              >
                Copy DOT
              </button>
              <button
                onClick={() => setShowDotModal(false)}
                className="px-3 py-1.5 bg-[#1e293b] hover:bg-[#334155] rounded text-xs text-[#94a3b8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
