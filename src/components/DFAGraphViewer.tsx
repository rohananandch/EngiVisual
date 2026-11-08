import React from 'react';
import { DFAGraphState, DFAGraphTransition } from '@/engine/dfaGenerator';

interface DFAGraphViewerProps {
  states: DFAGraphState[];
  transitions: DFAGraphTransition[];
  activeStateId?: number | null;
  activeTransition?: { from: number; to: number; symbol: string } | null;
}

export const DFAGraphViewer: React.FC<DFAGraphViewerProps> = ({
  states,
  transitions,
  activeStateId,
  activeTransition
}) => {
  // Layout nodes along a well-spaced circle or grid based on count
  const radius = 140;
  const centerX = 280;
  const centerY = 160;

  const nodePositions = React.useMemo(() => {
    const posMap = new Map<number, { x: number; y: number }>();
    const n = states.length;

    if (n <= 4) {
      // 4-corner or linear layout
      states.forEach((st, i) => {
        if (n === 2) {
          posMap.set(st.id, { x: 150 + i * 260, y: centerY });
        } else if (n === 3) {
          posMap.set(st.id, { x: 120 + i * 160, y: i === 1 ? 100 : 180 });
        } else {
          // n === 4: diamond or box
          const coords = [
            { x: 100, y: 160 }, // q0 left
            { x: 260, y: 80 },  // q1 top
            { x: 420, y: 160 }, // q2 right
            { x: 260, y: 240 }  // q3 bottom / trap
          ];
          posMap.set(st.id, coords[i] || { x: 100 + i * 100, y: 160 });
        }
      });
    } else {
      // Circle layout for >= 5 states
      states.forEach((st, i) => {
        const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
        posMap.set(st.id, {
          x: Math.round(centerX + radius * Math.cos(angle)),
          y: Math.round(centerY + radius * Math.sin(angle))
        });
      });
    }
    return posMap;
  }, [states, radius, centerX, centerY]);

  // Group transitions by from -> to
  const groupedTransitions = React.useMemo(() => {
    const map = new Map<string, { from: number; to: number; symbols: string[] }>();
    transitions.forEach(t => {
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

  return (
    <div className="w-full bg-[#070b12] border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
      <div className="w-full flex items-center justify-between border-b border-slate-800/80 pb-2 mb-2 text-xs font-mono">
        <span className="text-slate-400 font-semibold uppercase flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Formal State Transition Topology (δ Graph)
        </span>
        <span className="text-slate-500 text-[11px]">
          Double Circle = Accept State (F) • Incoming Arrow = Start State (q₀)
        </span>
      </div>

      <svg className="w-full max-w-[620px] h-[340px]" viewBox="0 0 560 320">
        <defs>
          {/* Arrowhead markers */}
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="26"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
          </marker>
          <marker
            id="arrow-active"
            viewBox="0 0 10 10"
            refX="26"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
          </marker>
          <marker
            id="arrow-start"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
          </marker>
        </defs>

        {/* Transition Edges */}
        {groupedTransitions.map((gt, idx) => {
          const fromPos = nodePositions.get(gt.from);
          const toPos = nodePositions.get(gt.to);
          if (!fromPos || !toPos) return null;

          const isSelfLoop = gt.from === gt.to;
          const isReverseAlsoPresent = groupedTransitions.some(
            other => other.from === gt.to && other.to === gt.from && gt.from !== gt.to
          );

          const isEdgeActive = activeTransition &&
            activeTransition.from === gt.from &&
            activeTransition.to === gt.to &&
            gt.symbols.includes(activeTransition.symbol);

          const stroke = isEdgeActive ? '#3b82f6' : '#475569';
          const strokeWidth = isEdgeActive ? '3' : '1.75';
          const markerId = isEdgeActive ? 'url(#arrow-active)' : 'url(#arrow)';

          if (isSelfLoop) {
            // Loop back on top of node
            const loopPath = `M ${fromPos.x - 12} ${fromPos.y - 20} A 22 22 0 1 1 ${fromPos.x + 12} ${fromPos.y - 20}`;
            return (
              <g key={`loop-${idx}`}>
                <path
                  d={loopPath}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  markerEnd={markerId}
                />
                <text
                  x={fromPos.x}
                  y={fromPos.y - 48}
                  fill={isEdgeActive ? '#60a5fa' : '#cbd5e1'}
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {gt.symbols.join(', ')}
                </text>
              </g>
            );
          }

          if (isReverseAlsoPresent) {
            // Curve the path to avoid collision with reverse edge
            const dx = toPos.x - fromPos.x;
            const dy = toPos.y - fromPos.y;
            const midX = (fromPos.x + toPos.x) / 2;
            const midY = (fromPos.y + toPos.y) / 2;
            const norm = Math.sqrt(dx * dx + dy * dy) || 1;
            const offset = 28;
            const ctrlX = midX - (dy / norm) * offset;
            const ctrlY = midY + (dx / norm) * offset;

            const curvedPath = `M ${fromPos.x} ${fromPos.y} Q ${ctrlX} ${ctrlY} ${toPos.x} ${toPos.y}`;
            return (
              <g key={`curve-${idx}`}>
                <path
                  d={curvedPath}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  markerEnd={markerId}
                />
                <rect
                  x={ctrlX - 12}
                  y={ctrlY - 10}
                  width="24"
                  height="16"
                  rx="4"
                  fill="#0b0f17"
                  opacity="0.8"
                />
                <text
                  x={ctrlX}
                  y={ctrlY + 3}
                  fill={isEdgeActive ? '#60a5fa' : '#cbd5e1'}
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {gt.symbols.join(', ')}
                </text>
              </g>
            );
          }

          // Straight line edge
          const midX = (fromPos.x + toPos.x) / 2;
          const midY = (fromPos.y + toPos.y) / 2;

          return (
            <g key={`straight-${idx}`}>
              <line
                x1={fromPos.x}
                y1={fromPos.y}
                x2={toPos.x}
                y2={toPos.y}
                stroke={stroke}
                strokeWidth={strokeWidth}
                markerEnd={markerId}
              />
              <rect
                x={midX - 12}
                y={midY - 18}
                width="24"
                height="16"
                rx="4"
                fill="#0b0f17"
                opacity="0.85"
              />
              <text
                x={midX}
                y={midY - 6}
                fill={isEdgeActive ? '#60a5fa' : '#cbd5e1'}
                fontSize="11"
                fontWeight="bold"
                textAnchor="middle"
                fontFamily="monospace"
              >
                {gt.symbols.join(', ')}
              </text>
            </g>
          );
        })}

        {/* State Nodes */}
        {states.map(st => {
          const pos = nodePositions.get(st.id);
          if (!pos) return null;

          const isActive = activeStateId === st.id;
          const isAccept = st.isAccept;
          const isStart = st.isStart;

          let fill = '#0f172a';
          let stroke = '#64748b';

          if (isActive) {
            fill = '#1d4ed8';
            stroke = '#60a5fa';
          } else if (isAccept) {
            fill = '#064e3b';
            stroke = '#34d399';
          } else if (isStart) {
            fill = '#1e293b';
            stroke = '#38bdf8';
          }

          return (
            <g key={st.id} className="cursor-pointer transition-all">
              {/* Start state incoming arrow */}
              {isStart && (
                <g>
                  <line
                    x1={pos.x - 55}
                    y1={pos.y}
                    x2={pos.x - 24}
                    y2={pos.y}
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    markerEnd="url(#arrow-start)"
                  />
                  <text
                    x={pos.x - 62}
                    y={pos.y - 6}
                    fill="#38bdf8"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    START
                  </text>
                </g>
              )}

              {/* Outer circle for accepting state (Double circle standard) */}
              {isAccept && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="27"
                  fill="none"
                  stroke={isActive ? '#60a5fa' : '#34d399'}
                  strokeWidth="2"
                  className={isActive ? 'animate-pulse' : ''}
                />
              )}

              {/* Main Node Circle */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r="22"
                fill={fill}
                stroke={stroke}
                strokeWidth={isActive ? '3' : '2'}
                className={isActive ? 'filter drop-shadow-[0_0_12px_rgba(59,130,246,0.9)]' : ''}
              />

              {/* Node Label */}
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="extrabold"
                fontFamily="monospace"
              >
                {st.name}
              </text>

              {/* Role descriptor tooltip text below node */}
              <text
                x={pos.x}
                y={pos.y + 36}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="sans-serif"
                className="max-w-[100px] truncate"
              >
                {st.isAccept ? 'Accept State' : st.isStart ? 'Start State' : ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
