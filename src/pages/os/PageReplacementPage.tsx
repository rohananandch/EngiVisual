import React, { useState, useEffect } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { simulatePaging, parseReferenceString } from '@/engine/paging.js';
import { PRESETS } from '@/engine/presets.js';
import { Shuffle } from 'lucide-react';

export const PageReplacementPage: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<'fifo' | 'lru' | 'opt'>('fifo');
  const [frameCount, setFrameCount] = useState<number>(3);
  const [refStringInput, setRefStringInput] = useState<string>('7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1');
  
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const parsedReferences = React.useMemo(() => {
    try {
      return parseReferenceString(refStringInput);
    } catch {
      return [7, 0, 1, 2, 0, 3, 0, 4, 2, 3];
    }
  }, [refStringInput]);

  const simResult = React.useMemo(() => {
    try {
      return simulatePaging(parsedReferences, frameCount, algorithm);
    } catch {
      return null;
    }
  }, [parsedReferences, frameCount, algorithm]);

  const totalSteps = parsedReferences.length;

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

  const handleLoadPreset = (presetId: string) => {
    const preset = PRESETS.find((p: any) => p.id === presetId);
    if (preset && (preset as any).refs) {
      setRefStringInput((preset as any).refs.join(', '));
      if ((preset as any).frames) setFrameCount((preset as any).frames);
      setCurrentStep(0);
      setIsPlaying(false);
    }
  };

  const handleRandomize = () => {
    const len = 15;
    const pages = Array.from({ length: len }, () => Math.floor(Math.random() * 8));
    setRefStringInput(pages.join(', '));
    setCurrentStep(0);
    setIsPlaying(false);
  };

  // Compile event logs
  const eventsList: string[] = [];
  if (simResult) {
    for (let i = 0; i < currentStep; i++) {
      const step = simResult.steps[i];
      if (step) {
        eventsList.push(
          `Ref #${i + 1} (Page ${step.page}): ${
            step.hit
              ? 'HIT in frame slot ' + step.slot
              : step.evicted !== null
                ? `FAULT — Evicted Page ${step.evicted.page} from slot ${step.slot}`
                : `FAULT — Loaded cold into empty slot ${step.slot}`
          }`
        );
      }
    }
  }

  // Active step info
  const activeStep = currentStep > 0 && simResult ? simResult.steps[currentStep - 1] : null;

  return (
    <VisualizerLayout
      title="Virtual Memory & Page Replacement"
      subject="Operating Systems"
      description="Simulate FIFO, LRU, and Optimal frame allocation. Track page faults, frame hits, cold misses, and detect Belady's Anomaly."
      timeComplexity="O(N × Frames)"
      spaceComplexity="O(Frames)"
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
          : activeStep?.hit 
            ? `Page ${activeStep.page} HIT` 
            : `Page ${activeStep?.page} FAULT (${activeStep?.evicted !== null ? 'Eviction' : 'Cold'})`
      }
      explanationText="When a referenced page is already present in a physical frame, a Hit occurs. If absent, an interrupt triggers a Page Fault and invokes the eviction policy."
      events={eventsList}
      leftPanelContent={
        <div className="space-y-4">
          {/* Algorithm Picker */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Replacement Policy
            </label>
            <select
              value={algorithm}
              onChange={(e: any) => {
                setAlgorithm(e.target.value);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="fifo">First-In, First-Out (FIFO)</option>
              <option value="lru">Least Recently Used (LRU)</option>
              <option value="opt">Optimal (Belady&apos;s Min)</option>
            </select>
          </div>

          {/* Frame count */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Number of Physical Frames: {frameCount}
            </label>
            <input
              type="range"
              min={1}
              max={6}
              value={frameCount}
              onChange={(e) => {
                setFrameCount(Number(e.target.value));
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
            />
          </div>

          {/* Reference string input */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Page Reference String
            </label>
            <textarea
              rows={3}
              value={refStringInput}
              onChange={(e) => {
                setRefStringInput(e.target.value);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-blue-500 resize-none"
              placeholder="7, 0, 1, 2, 0, 3, 0, 4, 2, 3..."
            />
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleRandomize}
              className="flex-1 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Randomize</span>
            </button>
            <select
              onChange={(e) => e.target.value && handleLoadPreset(e.target.value)}
              defaultValue=""
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-300 focus:outline-none"
            >
              <option value="" disabled>Load Preset...</option>
              {PRESETS.filter((p: any) => (p as any).refs).map((p: any) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* Reference String Tape */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3 font-mono">
            Page Reference Stream
          </span>
          <div className="flex items-center gap-1.5 min-w-max pb-2">
            {parsedReferences.map((page, idx) => {
              const isPast = idx < currentStep;
              const isCurrent = idx === currentStep - 1 && currentStep > 0;
              const stepResult = simResult?.steps[idx];

              return (
                <div
                  key={idx}
                  className={`w-9 h-11 rounded-lg flex flex-col items-center justify-center font-mono font-bold text-xs transition-all ${
                    isCurrent
                      ? stepResult?.hit
                        ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 scale-105'
                        : 'bg-rose-600 text-white ring-2 ring-rose-400 scale-105'
                      : isPast
                        ? stepResult?.hit
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                          : 'bg-rose-950/60 text-rose-400 border border-rose-800/60'
                        : 'bg-slate-800 text-slate-400 opacity-60'
                  }`}
                >
                  <span>{page}</span>
                  <span className="text-[8px] uppercase">
                    {isPast || isCurrent ? (stepResult?.hit ? 'H' : 'F') : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Physical Frames Grid at Current Step */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 text-xs font-mono">
            <span className="text-slate-400 font-semibold uppercase">Physical Memory Frame Table</span>
            <span className="text-blue-400 font-semibold">
              Frame Capacity: {frameCount} Slots
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {Array.from({ length: frameCount }).map((_, fIdx) => {
              const currentFrames = currentStep > 0 && simResult?.steps[currentStep - 1]
                ? simResult.steps[currentStep - 1].frames
                : [];
              const slotInfo = currentFrames[fIdx];
              const isTargetFrame = activeStep && activeStep.slot === fIdx;

              return (
                <div
                  key={fIdx}
                  className={`border rounded-xl p-3 flex flex-col items-center justify-center min-h-[90px] transition-all font-mono ${
                    isTargetFrame
                      ? activeStep.hit
                        ? 'bg-emerald-950/40 border-emerald-500 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500'
                        : 'bg-rose-950/40 border-rose-500 shadow-lg shadow-rose-500/10 ring-1 ring-rose-500'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
                    Frame {fIdx}
                  </span>
                  <span className={`text-2xl font-black ${slotInfo ? 'text-white' : 'text-slate-700'}`}>
                    {slotInfo ? slotInfo.page : '—'}
                  </span>
                  {isTargetFrame && (
                    <span className={`text-[9px] font-bold uppercase mt-1 px-1.5 py-0.5 rounded ${
                      activeStep.hit ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {activeStep.hit ? 'Hit' : activeStep.evicted !== null ? `Evicted ${activeStep.evicted.page}` : 'Loaded'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Statistics Panel */}
        {simResult && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Total Hits</span>
              <span className="text-xl font-bold text-emerald-400">{simResult.hits}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Total Faults</span>
              <span className="text-xl font-bold text-rose-400">{simResult.faults}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Fault Rate</span>
              <span className="text-xl font-bold text-amber-400">
                {(simResult.faultRate * 100).toFixed(1)}%
              </span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
              <span className="text-[11px] text-slate-400 block mb-1">Hit Ratio</span>
              <span className="text-xl font-bold text-blue-400">
                {(simResult.hitRate * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        )}
      </div>
    </VisualizerLayout>
  );
};
