import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

interface GraphNode {
  id: string;
  x: number;
  y: number;
}

const GRAPH_NODES: GraphNode[] = [
  { id: 'A', x: 250, y: 50 },
  { id: 'B', x: 120, y: 130 },
  { id: 'C', x: 380, y: 130 },
  { id: 'D', x: 80, y: 230 },
  { id: 'E', x: 200, y: 230 },
  { id: 'F', x: 320, y: 230 },
  { id: 'G', x: 420, y: 230 }
];

const ADJ_LIST: Record<string, string[]> = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F', 'G'],
  D: ['B'],
  E: ['B'],
  F: ['C'],
  G: ['C']
};

interface TraversalStep {
  current: string;
  visited: string[];
  frontier: string[]; // Queue (BFS) or Stack (DFS)
  activeEdge?: [string, string];
  desc: string;
}

export const GraphTraversalPage: React.FC = () => {
  const [algo, setAlgo] = useState<'bfs' | 'dfs'>('bfs');
  const [startNode, setStartNode] = useState<string>('A');

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Compute traversal steps
  const steps: TraversalStep[] = React.useMemo(() => {
    const recorded: TraversalStep[] = [];
    const visited = new Set<string>();

    if (algo === 'bfs') {
      const queue: string[] = [startNode];
      visited.add(startNode);
      recorded.push({
        current: startNode,
        visited: [startNode],
        frontier: [...queue],
        desc: `Initialized BFS Queue with source node ${startNode}`
      });

      while (queue.length > 0) {
        const u = queue.shift()!;
        const neighbors = ADJ_LIST[u] || [];

        for (const v of neighbors) {
          if (!visited.has(v)) {
            visited.add(v);
            queue.push(v);
            recorded.push({
              current: v,
              visited: Array.from(visited),
              frontier: [...queue],
              activeEdge: [u, v],
              desc: `Explored edge (${u} → ${v}). Enqueued unvisited vertex ${v}.`
            });
          }
        }
      }
    } else {
      // DFS
      const stack: string[] = [startNode];
      recorded.push({
        current: startNode,
        visited: [],
        frontier: [...stack],
        desc: `Pushed source vertex ${startNode} onto DFS call stack`
      });

      function dfs(u: string) {
        visited.add(u);
        const neighbors = ADJ_LIST[u] || [];
        for (const v of neighbors) {
          if (!visited.has(v)) {
            stack.push(v);
            recorded.push({
              current: v,
              visited: Array.from(visited),
              frontier: [...stack],
              activeEdge: [u, v],
              desc: `Visited vertex ${v} via edge (${u} → ${v}). Stack depth: ${stack.length}`
            });
            dfs(v);
            stack.pop();
          }
        }
      }
      dfs(startNode);
    }

    return recorded;
  }, [algo, startNode]);

  const totalSteps = steps.length - 1;
  const currentSnapshot = steps[currentStep] || steps[0];

  React.useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 900 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, totalSteps, speed]);

  return (
    <VisualizerLayout
      title="Graph Traversals (BFS & DFS)"
      subject="Data Structures & Algorithms"
      description="Step through Breadth-First Search (FIFO queue) and Depth-First Search (LIFO stack) node discoveries and edge relaxations."
      timeComplexity="O(V + E)"
      spaceComplexity="O(V)"
      isPlaying={isPlaying}
      onPlayToggle={() => setIsPlaying(!isPlaying)}
      onReset={() => {
        setIsPlaying(false);
        setCurrentStep(0);
      }}
      onStepPrev={() => {
        setIsPlaying(false);
        setCurrentStep(prev => Math.max(0, prev - 1));
      }}
      onStepNext={() => {
        setIsPlaying(false);
        setCurrentStep(prev => Math.min(totalSteps, prev + 1));
      }}
      onRunToEnd={() => {
        setIsPlaying(false);
        setCurrentStep(totalSteps);
      }}
      currentStep={currentStep}
      totalSteps={totalSteps}
      speed={speed}
      onSpeedChange={setSpeed}
      statusText={currentSnapshot.desc}
      explanationText="BFS explores nodes layer by layer using a queue, finding shortest paths on unweighted graphs. DFS plunges deep down each branch using a call stack/recursion."
      events={steps.slice(0, currentStep + 1).map(s => s.desc)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Traversal Strategy
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setAlgo('bfs');
                  setCurrentStep(0);
                  setIsPlaying(false);
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  algo === 'bfs'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-700'
                }`}
              >
                BFS (Breadth-First)
              </button>
              <button
                onClick={() => {
                  setAlgo('dfs');
                  setCurrentStep(0);
                  setIsPlaying(false);
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  algo === 'dfs'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-700'
                }`}
              >
                DFS (Depth-First)
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Source Vertex
            </label>
            <select
              value={startNode}
              onChange={(e) => {
                setStartNode(e.target.value);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            >
              {GRAPH_NODES.map(n => <option key={n.id} value={n.id}>Vertex {n.id}</option>)}
            </select>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* Frontier State: Queue or Stack */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between font-mono text-xs">
          <span className="text-slate-400 font-semibold uppercase">
            Active Frontier ({algo === 'bfs' ? 'FIFO Queue' : 'LIFO Stack'}):
          </span>
          <div className="flex items-center gap-1.5">
            {currentSnapshot.frontier.map((item, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded bg-blue-600 text-white font-bold"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* SVG Graph Canvas */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex items-center justify-center min-h-[300px]">
          <svg className="w-[500px] h-[280px]" viewBox="0 0 500 280">
            {/* Edges */}
            {Object.entries(ADJ_LIST).flatMap(([u, nbrs]) => {
              const uNode = GRAPH_NODES.find(n => n.id === u)!;
              return nbrs.map(v => {
                if (u > v) return null; // Avoid drawing duplicate undirected edge
                const vNode = GRAPH_NODES.find(n => n.id === v)!;
                const isActive = currentSnapshot.activeEdge && (
                  (currentSnapshot.activeEdge[0] === u && currentSnapshot.activeEdge[1] === v) ||
                  (currentSnapshot.activeEdge[0] === v && currentSnapshot.activeEdge[1] === u)
                );

                return (
                  <line
                    key={`${u}-${v}`}
                    x1={uNode.x}
                    y1={uNode.y}
                    x2={vNode.x}
                    y2={vNode.y}
                    stroke={isActive ? '#3b82f6' : '#334155'}
                    strokeWidth={isActive ? '4' : '2'}
                  />
                );
              });
            })}

            {/* Vertices */}
            {GRAPH_NODES.map(n => {
              const isCurrent = currentSnapshot.current === n.id;
              const isVisited = currentSnapshot.visited.includes(n.id);

              let fill = '#0f172a';
              let stroke = '#475569';
              if (isCurrent) {
                fill = '#2563eb';
                stroke = '#60a5fa';
              } else if (isVisited) {
                fill = '#065f46';
                stroke = '#34d399';
              }

              return (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r="18"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isCurrent ? '3' : '2'}
                    className={isCurrent ? 'filter drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]' : ''}
                  />
                  <text
                    x={n.x}
                    y={n.y + 5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {n.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </VisualizerLayout>
  );
};
