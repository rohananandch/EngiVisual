/**
 * ThompsonStepGraph.tsx
 * Renders a single NFA fragment in a beautiful left-to-right layered layout,
 * matching the screenshot style: purple ε edges, cyan literal edges,
 * blue start node, green double-ring accept node.
 */
import React, { useMemo } from 'react';

interface StepState {
  id: number;
  name: string;
  isStart: boolean;
  isAccept: boolean;
}

interface StepTransition {
  from: number;
  to: number;
  symbol: string;
}

interface ThompsonStepGraphProps {
  states: StepState[];
  transitions: StepTransition[];
  startId: number;
  acceptId: number;
}

interface NodePos {
  id: number;
  x: number;
  y: number;
  name: string;
  isStart: boolean;
  isAccept: boolean;
}

const NODE_R = 26;
const COL_W = 150;
const ROW_H = 100;
const PAD_X = 90;
const PAD_Y = 60;

/** BFS-based column assignment from start, then row assignment within each column */
function computeLayout(
  states: StepState[],
  transitions: StepTransition[],
  startId: number
): { nodes: NodePos[]; svgW: number; svgH: number } {
  if (states.length === 0) return { nodes: [], svgW: 300, svgH: 200 };

  const adj = new Map<number, { to: number; sym: string }[]>();
  for (const s of states) adj.set(s.id, []);
  for (const t of transitions) {
    adj.get(t.from)?.push({ to: t.to, sym: t.symbol });
  }

  // BFS: assign columns (depth) — ε transitions count but literal first
  const col = new Map<number, number>();
  const queue: number[] = [startId];
  col.set(startId, 0);

  // Sort so literal edges are visited before ε (makes layout cleaner)
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curCol = col.get(cur)!;
    const edges = [...(adj.get(cur) ?? [])].sort((a, b) =>
      a.sym === 'ε' ? 1 : b.sym === 'ε' ? -1 : 0
    );
    for (const { to } of edges) {
      if (!col.has(to)) {
        col.set(to, curCol + 1);
        queue.push(to);
      }
    }
  }

  // Any unreachable nodes go at the end
  let maxCol = Math.max(0, ...col.values());
  for (const s of states) {
    if (!col.has(s.id)) {
      col.set(s.id, maxCol + 1);
    }
  }
  maxCol = Math.max(0, ...col.values());

  // Group by column, then assign row within column
  const byCol = new Map<number, number[]>();
  for (const [id, c] of col.entries()) {
    if (!byCol.has(c)) byCol.set(c, []);
    byCol.get(c)!.push(id);
  }

  // Sort each column by id for determinism
  for (const [, ids] of byCol) ids.sort((a, b) => a - b);

  // Calculate row positions
  const rowPos = new Map<number, { col: number; row: number; totalInCol: number }>();
  for (const [c, ids] of byCol.entries()) {
    ids.forEach((id, row) => rowPos.set(id, { col: c, row, totalInCol: ids.length }));
  }

  const numCols = maxCol + 1;
  const maxRows = Math.max(1, ...Array.from(byCol.values()).map((a) => a.length));
  const svgW = PAD_X * 2 + numCols * COL_W + 60;
  const svgH = PAD_Y * 2 + Math.max(1, maxRows) * ROW_H;

  const nodes: NodePos[] = states.map((s) => {
    const pos = rowPos.get(s.id)!;
    const { col: c, row, totalInCol } = pos;
    // Center rows vertically
    const totalH = totalInCol * ROW_H;
    const startY = PAD_Y + (svgH - PAD_Y * 2 - totalH) / 2;
    const x = PAD_X + c * COL_W;
    const y = startY + row * ROW_H + ROW_H / 2;
    return { id: s.id, x, y, name: s.name, isStart: s.isStart, isAccept: s.isAccept };
  });

  return { nodes, svgW, svgH };
}

/** Given two node centers, compute an arrow path that curves nicely */
function edgePath(
  sx: number, sy: number,
  ex: number, ey: number,
  curveAmount: number,
  nodeR: number
): string {
  const dx = ex - sx;
  const dy = ey - sy;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 1) return '';

  // Shorten start/end by node radius
  const ux = dx / len;
  const uy = dy / len;
  const x1 = sx + ux * nodeR;
  const y1 = sy + uy * nodeR;
  const x2 = ex - ux * nodeR;
  const y2 = ey - uy * nodeR;

  if (Math.abs(curveAmount) < 0.5) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  // Perpendicular control point
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const perp = { x: -uy, y: ux };
  const cx = mx + perp.x * curveAmount;
  const cy = my + perp.y * curveAmount;
  return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

/** Compute label position for a quadratic bezier */
function labelPos(
  sx: number, sy: number,
  ex: number, ey: number,
  curveAmount: number
): { x: number; y: number } {
  const dx = ex - sx;
  const dy = ey - sy;
  const len = Math.sqrt(dx * dx + dy * dy);
  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  if (Math.abs(curveAmount) < 0.5 || len < 1) return { x: mx, y: my };
  const ux = dx / len;
  const uy = dy / len;
  const perp = { x: -uy, y: ux };
  return {
    x: mx + perp.x * curveAmount * 0.6,
    y: my + perp.y * curveAmount * 0.6,
  };
}

export const ThompsonStepGraph: React.FC<ThompsonStepGraphProps> = ({
  states,
  transitions,
  startId,
  acceptId,
}) => {
  const { nodes, svgW, svgH } = useMemo(
    () => computeLayout(states, transitions, startId),
    [states, transitions, startId]
  );

  const nodeMap = useMemo(() => {
    const m = new Map<number, NodePos>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);

  // Determine curve amounts per edge to avoid overlaps
  // Track parallel edges (same from/to pair)
  const pairCount = new Map<string, number>();
  for (const t of transitions) {
    const key = `${Math.min(t.from, t.to)}-${Math.max(t.from, t.to)}`;
    pairCount.set(key, (pairCount.get(key) ?? 0) + 1);
  }
  const pairCur = new Map<string, number>();

  const edgesWithCurve = transitions.map((t) => {
    const key = `${Math.min(t.from, t.to)}-${Math.max(t.from, t.to)}`;
    const count = pairCount.get(key) ?? 1;
    const idx = pairCur.get(key) ?? 0;
    pairCur.set(key, idx + 1);

    let curve = 0;
    if (count > 1) {
      // Fan out curves: -40, +40 for 2; -50, 0, +50 for 3, etc.
      const spread = 50;
      curve = (idx - (count - 1) / 2) * spread;
    }
    // Self-loops get big curve upward
    if (t.from === t.to) curve = -80;
    return { ...t, curve };
  });

  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-[#4b5563] text-sm">
        No states to display
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto', width: '100%' }}>
      <svg
        width={svgW}
        height={Math.max(220, svgH)}
        viewBox={`0 0 ${svgW} ${Math.max(220, svgH)}`}
        style={{ display: 'block', background: 'transparent', minWidth: svgW }}
      >
        <defs>
          {/* Arrow for ε (purple) */}
          <marker
            id="arrow-eps"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L8,3 z" fill="#8b5cf6" />
          </marker>
          {/* Arrow for literal (cyan/white) */}
          <marker
            id="arrow-lit"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L0,6 L8,3 z" fill="#e6e9ee" />
          </marker>
        </defs>

        {/* Edges */}
        {edgesWithCurve.map((t, i) => {
          const src = nodeMap.get(t.from);
          const dst = nodeMap.get(t.to);
          if (!src || !dst) return null;

          const isEps = t.symbol === 'ε';
          const color = isEps ? '#8b5cf6' : '#e6e9ee';
          const markerId = isEps ? 'arrow-eps' : 'arrow-lit';
          const displaySym = isEps ? 'eps' : t.symbol;

          let path: string;
          let lp: { x: number; y: number };

          if (t.from === t.to) {
            // Self-loop: arc above node
            const lx = src.x;
            const ly = src.y - NODE_R;
            path = `M ${lx - 20} ${ly} C ${lx - 30} ${ly - 60} ${lx + 30} ${ly - 60} ${lx + 20} ${ly}`;
            lp = { x: lx, y: ly - 42 };
          } else {
            path = edgePath(src.x, src.y, dst.x, dst.y, t.curve, NODE_R);
            lp = labelPos(src.x, src.y, dst.x, dst.y, t.curve);
          }

          return (
            <g key={`e-${i}`}>
              <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={1.5}
                markerEnd={`url(#${markerId})`}
                opacity={0.9}
              />
              {/* Label pill */}
              <rect
                x={lp.x - 14}
                y={lp.y - 9}
                width={28}
                height={18}
                rx={5}
                fill={isEps ? '#3b1f6e' : '#1a3a1a'}
                stroke={isEps ? '#8b5cf6' : '#4ade80'}
                strokeWidth={1}
                opacity={0.95}
              />
              <text
                x={lp.x}
                y={lp.y + 4}
                textAnchor="middle"
                fontSize={10}
                fontFamily="monospace"
                fill={isEps ? '#c084fc' : '#86efac'}
                fontWeight="bold"
              >
                {displaySym}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((n) => {
          const isStart = n.id === startId;
          const isAccept = n.id === acceptId;

          return (
            <g key={`n-${n.id}`}>
              {/* START arrow + label */}
              {isStart && (
                <>
                  <line
                    x1={n.x - NODE_R - 44}
                    y1={n.y}
                    x2={n.x - NODE_R - 2}
                    y2={n.y}
                    stroke="#3b82f6"
                    strokeWidth={2}
                    markerEnd="url(#arrow-lit)"
                  />
                  <text
                    x={n.x - NODE_R - 46}
                    y={n.y - 7}
                    textAnchor="end"
                    fontSize={10}
                    fontFamily="monospace"
                    fill="#3b82f6"
                    fontWeight="bold"
                  >
                    START
                  </text>
                </>
              )}

              {/* Accept outer green ring */}
              {isAccept && (
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={NODE_R + 5}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth={2}
                />
              )}

              {/* Main node circle */}
              <circle
                cx={n.x}
                cy={n.y}
                r={NODE_R}
                fill={isStart ? '#1d4ed8' : '#1e293b'}
                stroke={isStart ? '#60a5fa' : isAccept ? '#22c55e' : '#475569'}
                strokeWidth={2}
              />

              {/* State name */}
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontFamily="monospace"
                fill="white"
                fontWeight="bold"
              >
                {n.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
