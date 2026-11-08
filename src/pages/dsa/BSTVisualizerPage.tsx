import React, { useState, useEffect } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { Plus, Search, Trash2, Shuffle } from 'lucide-react';

interface BSTNode {
  val: number;
  left: BSTNode | null;
  right: BSTNode | null;
  x?: number;
  y?: number;
}

interface TreeStep {
  root: BSTNode | null;
  activeVal: number | null;
  visitedVals: number[];
  action: 'insert' | 'search' | 'delete' | 'traverse';
  status: string;
}

function cloneTree(node: BSTNode | null): BSTNode | null {
  if (!node) return null;
  return {
    val: node.val,
    left: cloneTree(node.left),
    right: cloneTree(node.right)
  };
}

function insertNode(root: BSTNode | null, val: number, steps: TreeStep[], visited: number[] = []): BSTNode {
  if (!root) {
    steps.push({
      root: null,
      activeVal: val,
      visitedVals: [...visited],
      action: 'insert',
      status: `Inserted node ${val} at empty leaf location`
    });
    return { val, left: null, right: null };
  }

  visited.push(root.val);
  steps.push({
    root: cloneTree(root),
    activeVal: root.val,
    visitedVals: [...visited],
    action: 'traverse',
    status: `Comparing ${val} with current node ${root.val}: ${val < root.val ? `${val} < ${root.val} (traverse Left)` : `${val} > ${root.val} (traverse Right)`}`
  });

  if (val < root.val) {
    root.left = insertNode(root.left, val, steps, visited);
  } else if (val > root.val) {
    root.right = insertNode(root.right, val, steps, visited);
  }
  return root;
}

function searchNode(root: BSTNode | null, val: number, steps: TreeStep[], visited: number[] = []): boolean {
  if (!root) {
    steps.push({
      root: null,
      activeVal: null,
      visitedVals: [...visited],
      action: 'search',
      status: `Value ${val} not found in the BST (reached NULL leaf).`
    });
    return false;
  }

  visited.push(root.val);
  steps.push({
    root: cloneTree(root),
    activeVal: root.val,
    visitedVals: [...visited],
    action: 'search',
    status: `Inspecting node ${root.val}. ${val === root.val ? 'MATCH FOUND!' : val < root.val ? `${val} < ${root.val} → Go Left` : `${val} > ${root.val} → Go Right`}`
  });

  if (root.val === val) {
    return true;
  }
  return val < root.val 
    ? searchNode(root.left, val, steps, visited)
    : searchNode(root.right, val, steps, visited);
}

function findMinNode(node: BSTNode): BSTNode {
  let curr = node;
  while (curr.left !== null) {
    curr = curr.left;
  }
  return curr;
}

function deleteNode(root: BSTNode | null, val: number, steps: TreeStep[], visited: number[] = []): BSTNode | null {
  if (!root) {
    steps.push({
      root: null,
      activeVal: null,
      visitedVals: [...visited],
      action: 'delete',
      status: `Value ${val} not found for deletion.`
    });
    return null;
  }

  visited.push(root.val);
  steps.push({
    root: cloneTree(root),
    activeVal: root.val,
    visitedVals: [...visited],
    action: 'traverse',
    status: `Traversing for deletion: ${val === root.val ? `Target node ${val} found!` : val < root.val ? `${val} < ${root.val} → Go Left` : `${val} > ${root.val} → Go Right`}`
  });

  if (val < root.val) {
    root.left = deleteNode(root.left, val, steps, visited);
  } else if (val > root.val) {
    root.right = deleteNode(root.right, val, steps, visited);
  } else {
    // Found node
    if (!root.left && !root.right) {
      steps.push({
        root: null,
        activeVal: root.val,
        visitedVals: [...visited],
        action: 'delete',
        status: `Node ${val} is a Leaf node (0 children). Simply deleted.`
      });
      return null;
    } else if (!root.left && root.right) {
      steps.push({
        root: null,
        activeVal: root.val,
        visitedVals: [...visited],
        action: 'delete',
        status: `Node ${val} has 1 child (Right child). Replaced with right child ${root.right.val}.`
      });
      return root.right;
    } else if (!root.right && root.left) {
      steps.push({
        root: null,
        activeVal: root.val,
        visitedVals: [...visited],
        action: 'delete',
        status: `Node ${val} has 1 child (Left child). Replaced with left child ${root.left.val}.`
      });
      return root.left;
    } else if (root.right) {
      // 2 children: Find inorder successor (min in right subtree)
      const successor = findMinNode(root.right!);
      steps.push({
        root: cloneTree(root),
        activeVal: root.val,
        visitedVals: [...visited],
        action: 'delete',
        status: `Node ${val} has 2 children. Found inorder successor ${successor.val} in right subtree.`
      });
      root.val = successor.val;
      root.right = deleteNode(root.right, successor.val, steps, visited);
    }
  }
  return root;
}

function assignCoordinates(node: BSTNode | null, x: number, y: number, spread: number) {
  if (!node) return;
  node.x = x;
  node.y = y;
  if (node.left) assignCoordinates(node.left, x - spread, y + 60, spread / 1.8);
  if (node.right) assignCoordinates(node.right, x + spread, y + 60, spread / 1.8);
}

export const BSTVisualizerPage: React.FC = () => {
  const [treeValues, setTreeValues] = useState<number[]>([50, 30, 70, 20, 40, 60, 80]);
  const [inputVal, setInputVal] = useState<number>(35);
  const [searchVal, setSearchVal] = useState<number>(40);
  const [deleteVal, setDeleteVal] = useState<number>(30);

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Operations steps history
  const [activeSteps, setActiveSteps] = useState<TreeStep[]>([]);

  // Generate tree coordinates
  const treeRoot = React.useMemo(() => {
    let r: BSTNode | null = null;
    treeValues.forEach(v => {
      r = insertNode(r, v, []);
    });
    assignCoordinates(r, 260, 40, 110);
    return r;
  }, [treeValues]);

  const totalSteps = Math.max(0, activeSteps.length - 1);
  const currentSnapshot = activeSteps[currentStep] || null;

  // PLAY BUTTON CLOCK (Checked, verified, and fixed)
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, totalSteps, speed]);

  const handleInsert = () => {
    if (treeValues.includes(inputVal)) return;
    const steps: TreeStep[] = [];
    let r: BSTNode | null = null;
    treeValues.forEach(v => {
      r = insertNode(r, v, []);
    });
    insertNode(r, inputVal, steps);
    setActiveSteps(steps);
    setTreeValues([...treeValues, inputVal]);
    setCurrentStep(0);
    setIsPlaying(true); // Automatically starts animation on click
  };

  const handleSearch = () => {
    const steps: TreeStep[] = [];
    searchNode(treeRoot, searchVal, steps);
    setActiveSteps(steps);
    setCurrentStep(0);
    setIsPlaying(true);
  };

  const handleDelete = () => {
    if (!treeValues.includes(deleteVal)) return;
    const steps: TreeStep[] = [];
    let r: BSTNode | null = null;
    treeValues.forEach(v => {
      r = insertNode(r, v, []);
    });
    deleteNode(r, deleteVal, steps);
    setActiveSteps(steps);
    setTreeValues(treeValues.filter(x => x !== deleteVal));
    setCurrentStep(0);
    setIsPlaying(true);
  };

  const handleRandomize = () => {
    const count = 7;
    const nums = new Set<number>();
    while (nums.size < count) {
      nums.add(Math.floor(Math.random() * 90) + 10);
    }
    setTreeValues(Array.from(nums));
    setActiveSteps([]);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  // Flatten nodes and edges for SVG
  const renderElements = React.useMemo(() => {
    const nodes: BSTNode[] = [];
    const edges: { fromX: number; fromY: number; toX: number; toY: number }[] = [];

    function traverse(n: BSTNode | null) {
      if (!n) return;
      nodes.push(n);
      if (n.left && n.x !== undefined && n.y !== undefined && n.left.x !== undefined && n.left.y !== undefined) {
        edges.push({ fromX: n.x, fromY: n.y, toX: n.left.x, toY: n.left.y });
        traverse(n.left);
      }
      if (n.right && n.x !== undefined && n.y !== undefined && n.right.x !== undefined && n.right.y !== undefined) {
        edges.push({ fromX: n.x, fromY: n.y, toX: n.right.x, toY: n.right.y });
        traverse(n.right);
      }
    }
    traverse(treeRoot);
    return { nodes, edges };
  }, [treeRoot]);

  return (
    <VisualizerLayout
      title="Binary Search Tree (BST) Animated"
      subject="Data Structures & Algorithms"
      description="Interactive node-and-edge hierarchical tree operations: Insert, Search, and Delete with complete comparison path animations."
      timeComplexity="Average: O(log N) • Worst: O(N)"
      spaceComplexity="O(N)"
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
      onSeek={(s) => {
        setIsPlaying(false);
        setCurrentStep(s);
      }}
      statusText={currentSnapshot ? currentSnapshot.status : 'BST Ready'}
      explanationText="BST invariant: Inorder traversal (Left, Root, Right) always visits keys in non-decreasing sorted order."
      events={activeSteps.slice(0, currentStep + 1).map(s => s.status)}
      leftPanelContent={
        <div className="space-y-4">
          {/* Insert */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Insert Node
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={inputVal}
                onChange={(e) => setInputVal(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
              />
              <button
                onClick={handleInsert}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-lg shadow-blue-500/20"
              >
                <Plus className="w-3.5 h-3.5" /> Insert
              </button>
            </div>
          </div>

          {/* Search */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Search Key
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={searchVal}
                onChange={(e) => setSearchVal(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
              />
              <button
                onClick={handleSearch}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-lg shadow-emerald-500/20"
              >
                <Search className="w-3.5 h-3.5" /> Search
              </button>
            </div>
          </div>

          {/* Delete */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Delete Node
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={deleteVal}
                onChange={(e) => setDeleteVal(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
              />
              <button
                onClick={handleDelete}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-lg shadow-rose-500/20"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>

          {/* Randomize */}
          <div className="pt-2">
            <button
              onClick={handleRandomize}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Balanced Tree</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="w-full flex items-center justify-center min-h-[360px] relative overflow-auto p-4">
        <svg className="w-[520px] h-[280px]" viewBox="0 0 520 280">
          {/* Tree Edges */}
          {renderElements.edges.map((e, idx) => (
            <line
              key={idx}
              x1={e.fromX}
              y1={e.fromY}
              x2={e.toX}
              y2={e.toY}
              stroke="#334155"
              strokeWidth="2.5"
            />
          ))}

          {/* Tree Nodes */}
          {renderElements.nodes.map((n) => {
            const isActive = currentSnapshot && currentSnapshot.activeVal === n.val;
            const isVisited = currentSnapshot && currentSnapshot.visitedVals.includes(n.val);

            let fill = '#0f172a';
            let stroke = '#3b82f6';
            if (isActive) {
              fill = '#2563eb';
              stroke = '#60a5fa';
            } else if (isVisited) {
              fill = '#065f46';
              stroke = '#34d399';
            }

            return (
              <g key={n.val} className="transition-all duration-300">
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="19"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isActive ? '3.5' : '2'}
                  className={isActive ? 'filter drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]' : ''}
                />
                <text
                  x={n.x}
                  y={(n.y || 0) + 5}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {n.val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </VisualizerLayout>
  );
};
