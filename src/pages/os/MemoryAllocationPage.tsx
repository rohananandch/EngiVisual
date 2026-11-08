import React, { useState, useEffect } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { simulateMemory, parseOperations } from '@/engine/fragmentation.js';

export const MemoryAllocationPage: React.FC = () => {
  const [mode, setMode] = useState<'fixed' | 'variable'>('variable');
  const [strategy, setStrategy] = useState<'first' | 'best' | 'worst'>('best');
  const [totalMemory, setTotalMemory] = useState<number>(1000);
  const [partitionsInput, setPartitionsInput] = useState<string>('100, 500, 200, 300, 600');
  const [opsInput, setOpsInput] = useState<string>('P1 212, P2 417, P3 112, P4 426');

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const parsedPartitions = React.useMemo(() => {
    return partitionsInput.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n) && n > 0);
  }, [partitionsInput]);

  const parsedOperations = React.useMemo(() => {
    try {
      return parseOperations(opsInput);
    } catch {
      return [];
    }
  }, [opsInput]);

  const simResult = React.useMemo(() => {
    try {
      const config: any = {
        mode,
        partitions: mode === 'fixed' ? parsedPartitions : [],
        size: totalMemory,
        ops: parsedOperations,
        strategy
      };
      return simulateMemory(config);
    } catch {
      return null;
    }
  }, [mode, strategy, totalMemory, parsedPartitions, parsedOperations]);

  const totalSteps = parsedOperations.length;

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
    return () => clearInterval(timer);
  }, [isPlaying, totalSteps, speed]);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  const handleStepPrev = () => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
  };

  const handleRunToEnd = () => {
    setIsPlaying(false);
    setCurrentStep(totalSteps);
  };

  // Compile event logs
  const eventsList: string[] = [];
  if (simResult) {
    for (let i = 0; i < currentStep; i++) {
      const st = simResult.steps[i];
      if (st) {
        eventsList.push(
          `Op #${i + 1}: ${st.op.type === 'free' ? `Free ${st.op.pid}` : `Allocate ${st.op.pid} (${st.op.size} KB)`} → ${
            st.ok ? 'Placed' : `Refused (${st.reason})`
          }`
        );
      }
    }
  }

  const currentStepData = currentStep > 0 && simResult ? simResult.steps[currentStep - 1] : simResult?.initial;
  const currentBlocks = currentStepData?.blocks || [];
  const currentStats = currentStepData?.stats;

  return (
    <VisualizerLayout
      title="Memory Fragmentation & Allocation"
      subject="Operating Systems"
      description="Simulate First Fit, Best Fit, and Worst Fit allocation policies in Fixed and Variable partitioning. Observe hole merging and external fragmentation."
      timeComplexity="O(N × Holes)"
      spaceComplexity="O(Total Memory)"
      isPlaying={isPlaying}
      onPlayToggle={() => setIsPlaying(!isPlaying)}
      onReset={handleReset}
      onStepPrev={handleStepPrev}
      onStepNext={handleStepNext}
      onRunToEnd={handleRunToEnd}
      currentStep={currentStep}
      totalSteps={totalSteps}
      speed={speed}
      onSpeedChange={setSpeed}
      onSeek={(step) => {
        setIsPlaying(false);
        setCurrentStep(step);
      }}
      statusText={
        currentStep === 0
          ? 'Initialized'
          : (currentStepData as any)?.ok === false
            ? 'Allocation Refused (Insufficient Contiguous Memory)'
            : 'Allocation Placed'
      }
      explanationText="External fragmentation occurs when total free memory exists to satisfy a request, but cannot because it is not contiguous. Fixed partitions also suffer internal fragmentation within allocated blocks."
      events={eventsList}
      leftPanelContent={
        <div className="space-y-4">
          {/* Partition Mode */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Partitioning Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMode('variable');
                  setCurrentStep(0);
                  setIsPlaying(false);
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'variable'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-700'
                }`}
              >
                Variable Partitions
              </button>
              <button
                onClick={() => {
                  setMode('fixed');
                  setCurrentStep(0);
                  setIsPlaying(false);
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'fixed'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-700'
                }`}
              >
                Fixed Partitions
              </button>
            </div>
          </div>

          {/* Strategy */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Placement Strategy
            </label>
            <select
              value={strategy}
              onChange={(e: any) => {
                setStrategy(e.target.value);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="first">First Fit (First hole large enough)</option>
              <option value="best">Best Fit (Smallest hole large enough)</option>
              <option value="worst">Worst Fit (Largest available hole)</option>
            </select>
          </div>

          {/* Configuration based on mode */}
          {mode === 'fixed' ? (
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Partition Sizes (KB)
              </label>
              <input
                type="text"
                value={partitionsInput}
                onChange={(e) => {
                  setPartitionsInput(e.target.value);
                  setCurrentStep(0);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Total Memory (KB): {totalMemory} KB
              </label>
              <input
                type="number"
                min={200}
                max={5000}
                step={100}
                value={totalMemory}
                onChange={(e) => {
                  setTotalMemory(Number(e.target.value));
                  setCurrentStep(0);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
          )}

          {/* Operations Input */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Operations Sequence (e.g. P1 212, P2 417, free P1)
            </label>
            <textarea
              rows={3}
              value={opsInput}
              onChange={(e) => {
                setOpsInput(e.target.value);
                setCurrentStep(0);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 focus:outline-none resize-none"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* Physical Memory Map Visualization */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 text-xs font-mono">
            <span className="text-slate-400 font-semibold uppercase">Memory Allocation Map</span>
            <span className="text-blue-400 font-semibold">
              Mode: {mode.toUpperCase()} • Strategy: {strategy.toUpperCase()}
            </span>
          </div>

          {/* Visual Memory Strip */}
          <div className="w-full h-16 border border-slate-800 rounded-xl overflow-hidden flex bg-slate-950 p-1 gap-1">
            {currentBlocks.length > 0 ? (
              currentBlocks.map((block: any, idx: number) => {
                const isOccupied = block.pid !== null;
                const pName = block.pid;
                const size = block.size;

                return (
                  <div
                    key={idx}
                    style={{ flex: `${size} 0 0%` }}
                    className={`h-full rounded-lg flex flex-col items-center justify-center font-mono text-xs font-bold transition-all ${
                      isOccupied
                        ? 'bg-blue-600 text-white shadow'
                        : 'bg-slate-900/90 text-slate-500 border border-dashed border-slate-700/60'
                    }`}
                  >
                    <span className="truncate px-1">{isOccupied ? pName : 'Hole'}</span>
                    <span className="text-[9px] opacity-80">{size} KB</span>
                  </div>
                );
              })
            ) : (
              <div className="w-full flex items-center justify-center text-xs text-slate-600">
                Memory Uninitialized
              </div>
            )}
          </div>
        </div>

        {/* Real-time Fragmentation Metrics */}
        {currentStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Total Free Memory</span>
              <span className="text-xl font-bold text-emerald-400">{currentStats.freeTotal || 0} KB</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Max Contiguous Hole</span>
              <span className="text-xl font-bold text-blue-400">{currentStats.largestHole || 0} KB</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">External Fragmentation</span>
              <span className="text-xl font-bold text-amber-400">
                {currentStats.external || 0} KB
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Internal Fragmentation</span>
              <span className="text-xl font-bold text-rose-400">
                {currentStats.internal || 0} KB
              </span>
            </div>
          </div>
        )}
      </div>
    </VisualizerLayout>
  );
};
