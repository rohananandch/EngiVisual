import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

const rootKeys = [10, 20, 30, 40, 50];

export const BPlusTreePage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [keys, setKeys] = useState<number[]>(rootKeys);

  const history = [
    'Leaf nodes are sorted and linked in key order.',
    'Insert key 25 into the appropriate leaf.',
    'Split the full leaf node into parent and sibling ranges.',
    'Promote the separator key into the internal node.',
    'The B+ tree remains balanced and search remains efficient.'
  ];

  const totalSteps = history.length - 1;
  const currentMessage = history[Math.min(currentStep, totalSteps)] ?? history[0];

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

  const insertValue = (value: number) => {
    setKeys(prev => [...prev, value].sort((a, b) => a - b));
    setCurrentStep(0);
  };

  return (
    <VisualizerLayout
      title="B+ Tree Indexing Visualizer"
      subject="Database Management Systems"
      description="Observe balanced index construction, leaf-node chaining, and overflow handling in a B+ tree."
      timeComplexity="O(log n)"
      spaceComplexity="O(n)"
      isPlaying={isPlaying}
      onPlayToggle={() => setIsPlaying(!isPlaying)}
      onReset={() => {
        setIsPlaying(false);
        setKeys(rootKeys);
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
      statusText={currentMessage}
      explanationText="In a B+ tree, internal nodes guide searches while all records remain in leaf nodes. Leaf nodes maintain pointers so range queries can traverse in order efficiently."
      events={history.slice(0, currentStep + 1)}
      leftPanelContent={
        <div className="space-y-4">
          <button
            onClick={() => insertValue(25)}
            className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 text-white p-2 text-xs font-semibold"
          >
            Insert 25
          </button>
          <button
            onClick={() => insertValue(15)}
            className="w-full rounded-lg bg-slate-800 hover:bg-slate-700 p-2 text-xs font-semibold"
          >
            Insert 15
          </button>
          <button
            onClick={() => insertValue(45)}
            className="w-full rounded-lg bg-slate-800 hover:bg-slate-700 p-2 text-xs font-semibold"
          >
            Insert 45
          </button>
        </div>
      }
    >
      <div className="w-full space-y-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-mono">Root Node</div>
          <div className="flex flex-wrap gap-2">
            {keys.map(key => (
              <span key={key} className="px-3 py-2 rounded-lg bg-sky-500 text-white font-bold">{key}</span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-mono">Leaf 1</div>
            <div className="flex flex-wrap gap-2">
              {keys.filter(key => key <= 20).map(key => (
                <span key={key} className="px-2 py-1 rounded bg-emerald-500 text-white text-xs">{key}</span>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-mono">Leaf 2</div>
            <div className="flex flex-wrap gap-2">
              {keys.filter(key => key > 20).map(key => (
                <span key={key} className="px-2 py-1 rounded bg-violet-500 text-white text-xs">{key}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </VisualizerLayout>
  );
};
