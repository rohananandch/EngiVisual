import React, { useMemo, useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

type NodeId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

type GraphEdge = {
  from: NodeId;
  to: NodeId;
  weight: number;
};

type StepState = {
  current: NodeId | null;
  selected: NodeId | null;
  visited: NodeId[];
  dist: Record<NodeId, number | string>;
  prev: Record<NodeId, NodeId | null>;
  message: string;
};

const graphNodes: Array<{ id: NodeId; x: number; y: number }> = [
  { id: 'A', x: 90, y: 130 },
  { id: 'B', x: 220, y: 60 },
  { id: 'C', x: 220, y: 200 },
  { id: 'D', x: 360, y: 120 },
  { id: 'E', x: 360, y: 230 },
  { id: 'F', x: 520, y: 170 },
];

const graphEdges: GraphEdge[] = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'C', weight: 1 },
  { from: 'B', to: 'D', weight: 5 },
  { from: 'C', to: 'D', weight: 8 },
  { from: 'C', to: 'E', weight: 10 },
  { from: 'D', to: 'E', weight: 2 },
  { from: 'D', to: 'F', weight: 6 },
  { from: 'E', to: 'F', weight: 3 },
];

const nodeIds: NodeId[] = ['A', 'B', 'C', 'D', 'E', 'F'];

function getEdge(from: NodeId, to: NodeId) {
  return graphEdges.find(edge => (edge.from === from && edge.to === to) || (edge.from === to && edge.to === from));
}

function getShortestPath(target: NodeId, prev: Record<NodeId, NodeId | null>) {
  const path: NodeId[] = [];
  let cursor: NodeId | null = target;

  while (cursor) {
    path.unshift(cursor);
    cursor = prev[cursor] ?? null;
  }

  return path;
}

export const DijkstraPage: React.FC = () => {
  const [source, setSource] = useState<NodeId>('A');
  const [target, setTarget] = useState<NodeId>('F');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const steps = useMemo<StepState[]>(() => {
    const dist: Record<NodeId, number | string> = {
      A: Infinity, B: Infinity, C: Infinity, D: Infinity, E: Infinity, F: Infinity,
    };
    const prev: Record<NodeId, NodeId | null> = {
      A: null, B: null, C: null, D: null, E: null, F: null,
    };
    const visited: NodeId[] = [];

    const trace: StepState[] = [];
    dist[source] = 0;
    trace.push({
      current: source,
      selected: source,
      visited: [...visited],
      dist: { ...dist },
      prev: { ...prev },
      message: `Initialize distances. Start vertex ${source} has distance 0.`
    });

    let active: NodeId[] = [source];

    while (active.length > 0) {
      active.sort((a, b) => Number(dist[a]) - Number(dist[b]));
      const current = active.shift()!;
      if (visited.includes(current)) continue;
      visited.push(current);

      const neighbors = graphEdges
        .filter(edge => edge.from === current || edge.to === current)
        .map(edge => (edge.from === current ? edge.to : edge.from));

      for (const neighbor of neighbors) {
        if (visited.includes(neighbor)) continue;
        const edge = getEdge(current, neighbor)!;
        const candidate = Number(dist[current]) + edge.weight;
        if (candidate < Number(dist[neighbor])) {
          dist[neighbor] = candidate;
          prev[neighbor] = current;
        }
        if (!active.includes(neighbor)) active.push(neighbor);
      }

      trace.push({
        current,
        selected: current,
        visited: [...visited],
        dist: { ...dist },
        prev: { ...prev },
        message: `Relax outgoing edges from ${current}. Updated distances and predecessor links.`,
      });
    }

    const shortestPath = getShortestPath(target, prev);
    const totalCost = dist[target];
    trace.push({
      current: target,
      selected: target,
      visited: [...visited],
      dist: { ...dist },
      prev: { ...prev },
      message: `Shortest path to ${target} is ${shortestPath.join(' → ')} with total cost ${totalCost}.`
    });

    return trace;
  }, [source, target]);

  const totalSteps = Math.max(0, steps.length - 1);
  const currentSnapshot = steps[Math.min(currentStep, totalSteps)] ?? steps[0];

  React.useEffect(() => {
    let timer: number | undefined;
    if (isPlaying) {
      timer = window.setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, totalSteps]);

  const destinationPath = getShortestPath(target, currentSnapshot.prev);

  return (
    <VisualizerLayout
      title="Dijkstra's Shortest Path"
      subject="Data Structures & Algorithms"
      description="Select a source and destination, then watch Dijkstra's algorithm relax edges, update distances, and reconstruct the shortest path."
      timeComplexity="O((V + E) log V)"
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
      statusText={currentSnapshot.message}
      explanationText="Dijkstra's algorithm chooses the currently closest unsettled vertex, relaxes all incident edges, and repeats until the destination is settled or all reachable vertices are processed."
      events={steps.slice(0, currentStep + 1).map(step => step.message)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Source Vertex</label>
            <select
              value={source}
              onChange={event => {
                setSource(event.target.value as NodeId);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            >
              {nodeIds.map(node => (
                <option key={node} value={node}>Vertex {node}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Destination Vertex</label>
            <select
              value={target}
              onChange={event => {
                setTarget(event.target.value as NodeId);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            >
              {nodeIds.map(node => (
                <option key={node} value={node}>Vertex {node}</option>
              ))}
            </select>
          </div>

          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-slate-300">
            <div className="font-semibold text-slate-200 mb-2">Distance Table</div>
            <div className="space-y-1 font-mono">
              {nodeIds.map(node => (
                <div key={node} className="flex items-center justify-between">
                  <span>{node}</span>
                  <span className={Number(currentSnapshot.dist[node]) === Infinity ? 'text-slate-500' : 'text-emerald-300'}>
                    {currentSnapshot.dist[node] === Infinity ? '∞' : String(currentSnapshot.dist[node])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-5">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-xs font-mono">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-slate-400 uppercase">Visited:</span>
            {currentSnapshot.visited.length > 0 ? currentSnapshot.visited.map(node => (
              <span key={node} className="px-2 py-1 rounded bg-emerald-600 text-white font-bold">{node}</span>
            )) : <span className="text-slate-500">None</span>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <svg className="w-full h-[320px]" viewBox="0 0 620 300" aria-label="Dijkstra graph">
            {graphEdges.map(edge => {
              const fromNode = graphNodes.find(node => node.id === edge.from)!;
              const toNode = graphNodes.find(node => node.id === edge.to)!;
              const isHighlighted = currentSnapshot.current === edge.from || currentSnapshot.current === edge.to;

              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={isHighlighted ? '#60a5fa' : '#475569'}
                    strokeWidth={isHighlighted ? 3 : 2}
                  />
                  <text
                    x={(fromNode.x + toNode.x) / 2}
                    y={(fromNode.y + toNode.y) / 2 - 8}
                    fill="#dbeafe"
                    fontSize="12"
                    textAnchor="middle"
                  >
                    {edge.weight}
                  </text>
                </g>
              );
            })}

            {graphNodes.map(node => {
              const isVisited = currentSnapshot.visited.includes(node.id);
              const isCurrent = currentSnapshot.current === node.id;
              const isTarget = target === node.id;
              const isSource = source === node.id;

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={28}
                    fill={
                      isCurrent ? '#2563eb' :
                      isVisited ? '#10b981' :
                      isTarget ? '#f59e0b' :
                      isSource ? '#38bdf8' : '#1e293b'
                    }
                    stroke={isCurrent ? '#bfdbfe' : '#94a3b8'}
                    strokeWidth={isCurrent ? 3 : 2}
                  />
                  <text x={node.x} y={node.y + 4} textAnchor="middle" fill="white" fontSize="16" fontWeight="700">
                    {node.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 font-mono text-xs">
          <div className="text-slate-400 uppercase tracking-wider mb-2">Shortest path reconstruction</div>
          <div className="flex items-center gap-2 flex-wrap">
            {destinationPath.length > 0 ? destinationPath.map((node, index) => (
              <React.Fragment key={`${node}-${index}`}>
                <span className={node === target ? 'px-2 py-1 rounded bg-amber-500 text-white font-bold' : 'px-2 py-1 rounded bg-slate-700 text-slate-200'}>{node}</span>
                {index < destinationPath.length - 1 && <span className="text-slate-500">→</span>}
              </React.Fragment>
            )) : <span className="text-slate-500">No route</span>}
          </div>
        </div>
      </div>
    </VisualizerLayout>
  );
};
