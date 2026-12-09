import React, { useMemo } from 'react';
import { ASTNode } from '@/engine/compilerPipeline';

interface PositionedNode {
  node: ASTNode;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

export const SyntaxTreeView: React.FC<{ ast: ASTNode; showTypes?: boolean }> = ({
  ast,
  showTypes = false,
}) => {
  const { items, width, height } = useMemo(() => {
    const list: PositionedNode[] = [];
    let leafCounter = 0;
    const X_STEP = 86;
    const Y_STEP = 74;

    function layout(node: ASTNode, depth: number): { x: number; y: number } {
      const y = 42 + depth * Y_STEP;
      if (node.children.length === 0) {
        const x = 55 + leafCounter * X_STEP;
        leafCounter++;
        list.push({ node, x, y });
        return { x, y };
      }

      const childCoords = node.children.map((ch) => layout(ch, depth + 1));
      const x = (childCoords[0].x + childCoords[childCoords.length - 1].x) / 2;
      list.push({ node, x, y });

      // Attach parent coords to children
      childCoords.forEach((_cc, idx) => {
        const childItem = list.find((it) => it.node.id === node.children[idx].id);
        if (childItem) {
          childItem.parentX = x;
          childItem.parentY = y;
        }
      });

      return { x, y };
    }

    layout(ast, 0);
    const maxX = Math.max(560, ...list.map((i) => i.x)) + 60;
    const maxY = Math.max(260, ...list.map((i) => i.y)) + 55;
    return { items: list, width: maxX, height: maxY };
  }, [ast]);

  const getNodeStyle = (kind: ASTNode['kind']) => {
    switch (kind) {
      case 'Program':
        return { fill: '#1e3a8a', stroke: '#3b82f6', text: '#ffffff' };
      case 'VarDecl':
      case 'Assign':
        return { fill: '#4c1d95', stroke: '#8b5cf6', text: '#ffffff' };
      case 'BinaryOp':
      case 'UnaryOp':
        return { fill: '#0f172a', stroke: '#f59e0b', text: '#fbbf24' };
      case 'Identifier':
        return { fill: '#064e3b', stroke: '#10b981', text: '#6ee7b7' };
      case 'Literal':
        return { fill: '#1e293b', stroke: '#38bdf8', text: '#7dd3fc' };
      default:
        return { fill: '#1e293b', stroke: '#64748b', text: '#e6e9ee' };
    }
  };

  return (
    <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: Math.max(600, width), height }}
        className="mx-auto select-none"
      >
        {/* Edges */}
        {items.map((item) =>
          item.parentX !== undefined && item.parentY !== undefined ? (
            <line
              key={`edge-${item.node.id}`}
              x1={item.parentX}
              y1={item.parentY + 18}
              x2={item.x}
              y2={item.y - 18}
              stroke="#475569"
              strokeWidth={1.8}
            />
          ) : null
        )}

        {/* Nodes */}
        {items.map((item) => {
          const st = getNodeStyle(item.node.kind);
          const label = item.node.label;
          const pillW = Math.max(54, label.length * 8 + 20);
          return (
            <g key={item.node.id}>
              <rect
                x={item.x - pillW / 2}
                y={item.y - 17}
                width={pillW}
                height={34}
                rx={8}
                fill={st.fill}
                stroke={st.stroke}
                strokeWidth={1.8}
              />
              <text
                x={item.x}
                y={item.y + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fill={st.text}
                fontSize={12}
                fontFamily="monospace"
                fontWeight="bold"
              >
                {label}
              </text>
              {showTypes && item.node.inferredType && (
                <text
                  x={item.x}
                  y={item.y + 28}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize={10}
                  fontFamily="monospace"
                >
                  :{item.node.inferredType}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
