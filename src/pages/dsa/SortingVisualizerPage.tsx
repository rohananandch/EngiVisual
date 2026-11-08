import React, { useState, useEffect } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { Shuffle } from 'lucide-react';

type SortingAlgo = 'bubble' | 'selection' | 'insertion';

interface SortStep {
  array: number[];
  comparing: number[];
  swapped: number[];
  sortedIndices: number[];
  description: string;
}

export const SortingVisualizerPage: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<SortingAlgo>('bubble');
  const [inputArray, setInputArray] = useState<number[]>([45, 12, 85, 32, 89, 39, 69, 22, 58, 17]);
  const [customInputStr, setCustomInputStr] = useState<string>('45, 12, 85, 32, 89, 39, 69, 22, 58, 17');
  
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Generate steps based on chosen algorithm
  const steps: SortStep[] = React.useMemo(() => {
    const list = [...inputArray];
    const recordedSteps: SortStep[] = [];

    recordedSteps.push({
      array: [...list],
      comparing: [],
      swapped: [],
      sortedIndices: [],
      description: 'Initial array state'
    });

    if (algorithm === 'bubble') {
      const arr = [...list];
      const n = arr.length;
      const sorted: number[] = [];
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          recordedSteps.push({
            array: [...arr],
            comparing: [j, j + 1],
            swapped: [],
            sortedIndices: [...sorted],
            description: `Comparing elements at index ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})`
          });
          if (arr[j] > arr[j + 1]) {
            const temp = arr[j];
            arr[j] = arr[j + 1];
            arr[j + 1] = temp;
            recordedSteps.push({
              array: [...arr],
              comparing: [],
              swapped: [j, j + 1],
              sortedIndices: [...sorted],
              description: `Swapped index ${j} and ${j + 1}`
            });
          }
        }
        sorted.push(n - 1 - i);
      }
      sorted.push(0);
      recordedSteps.push({
        array: [...arr],
        comparing: [],
        swapped: [],
        sortedIndices: Array.from({ length: n }, (_, k) => k),
        description: 'Array is completely sorted!'
      });
    } else if (algorithm === 'selection') {
      const arr = [...list];
      const n = arr.length;
      const sorted: number[] = [];
      for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
          recordedSteps.push({
            array: [...arr],
            comparing: [minIdx, j],
            swapped: [],
            sortedIndices: [...sorted],
            description: `Checking index ${j} (${arr[j]}) against current min at ${minIdx} (${arr[minIdx]})`
          });
          if (arr[j] < arr[minIdx]) {
            minIdx = j;
          }
        }
        if (minIdx !== i) {
          const temp = arr[i];
          arr[i] = arr[minIdx];
          arr[minIdx] = temp;
          recordedSteps.push({
            array: [...arr],
            comparing: [],
            swapped: [i, minIdx],
            sortedIndices: [...sorted, i],
            description: `Placed minimum element ${arr[i]} into sorted position ${i}`
          });
        }
        sorted.push(i);
      }
      sorted.push(n - 1);
      recordedSteps.push({
        array: [...arr],
        comparing: [],
        swapped: [],
        sortedIndices: Array.from({ length: n }, (_, k) => k),
        description: 'Selection sort finished!'
      });
    } else if (algorithm === 'insertion') {
      const arr = [...list];
      const n = arr.length;
      for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= 0 && arr[j] > key) {
          recordedSteps.push({
            array: [...arr],
            comparing: [j, j + 1],
            swapped: [],
            sortedIndices: [],
            description: `Element ${arr[j]} > ${key}, shifting element to the right`
          });
          arr[j + 1] = arr[j];
          j = j - 1;
        }
        arr[j + 1] = key;
        recordedSteps.push({
          array: [...arr],
          comparing: [],
          swapped: [j + 1, i],
          sortedIndices: Array.from({ length: i + 1 }, (_, k) => k),
          description: `Inserted key ${key} into position ${j + 1}`
        });
      }
      recordedSteps.push({
        array: [...arr],
        comparing: [],
        swapped: [],
        sortedIndices: Array.from({ length: n }, (_, k) => k),
        description: 'Insertion sort completed!'
      });
    }

    return recordedSteps;
  }, [inputArray, algorithm]);

  const totalSteps = steps.length - 1;
  const currentSnapshot = steps[currentStep] || steps[0];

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
      }, 700 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, totalSteps, speed]);

  const handleRandomize = () => {
    const len = 10;
    const rand = Array.from({ length: len }, () => Math.floor(Math.random() * 90) + 10);
    setInputArray(rand);
    setCustomInputStr(rand.join(', '));
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handleApplyCustom = () => {
    const parsed = customInputStr.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
    if (parsed.length > 2) {
      setInputArray(parsed);
      setCurrentStep(0);
      setIsPlaying(false);
    }
  };

  const complexities: Record<SortingAlgo, { time: string; space: string }> = {
    bubble: { time: 'O(N²)', space: 'O(1)' },
    selection: { time: 'O(N²)', space: 'O(1)' },
    insertion: { time: 'O(N²)', space: 'O(1)' }
  };

  return (
    <VisualizerLayout
      title="Interactive Sorting Algorithms"
      subject="Data Structures & Algorithms"
      description="Visualize element comparisons, swaps, and sorted boundary partitions across foundational sorting algorithms."
      timeComplexity={complexities[algorithm].time}
      spaceComplexity={complexities[algorithm].space}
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
      onSeek={(step) => {
        setIsPlaying(false);
        setCurrentStep(step);
      }}
      statusText={currentSnapshot.description}
      explanationText="Sorting algorithms rearrange elements into ordered sequence through pairwise comparisons and in-place or partitioned exchanges."
      events={steps.slice(0, currentStep + 1).map(s => s.description)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Select Algorithm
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
              <option value="bubble">Bubble Sort</option>
              <option value="selection">Selection Sort</option>
              <option value="insertion">Insertion Sort</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Array Elements (Comma separated)
            </label>
            <textarea
              rows={2}
              value={customInputStr}
              onChange={(e) => setCustomInputStr(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 focus:outline-none resize-none"
            />
            <button
              onClick={handleApplyCustom}
              className="mt-1.5 w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
            >
              Apply Array
            </button>
          </div>

          <div className="pt-2">
            <button
              onClick={handleRandomize}
              className="w-full py-2 px-3 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-semibold flex items-center justify-center gap-2 border border-blue-500/30"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Generate Random Array</span>
            </button>
          </div>
        </div>
      }
    >
      {/* Bars visualization */}
      <div className="w-full flex flex-col items-center justify-end h-80 px-4 pt-8">
        <div className="flex items-end justify-center gap-2 sm:gap-3 w-full max-w-2xl h-64 border-b border-slate-700 pb-2">
          {currentSnapshot.array.map((val, idx) => {
            const isComparing = currentSnapshot.comparing.includes(idx);
            const isSwapped = currentSnapshot.swapped.includes(idx);
            const isSorted = currentSnapshot.sortedIndices.includes(idx);

            const maxVal = Math.max(...currentSnapshot.array, 100);
            const heightPercent = Math.max(12, (val / maxVal) * 100);

            let barColor = 'bg-blue-600';
            if (isComparing) barColor = 'bg-amber-400 ring-2 ring-amber-300';
            if (isSwapped) barColor = 'bg-rose-500 ring-2 ring-rose-400';
            if (isSorted) barColor = 'bg-emerald-500';

            return (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center justify-end h-full group"
              >
                <span className="text-[10px] font-mono font-bold text-slate-300 mb-1">
                  {val}
                </span>
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-md transition-all duration-200 ${barColor}`}
                ></div>
                <span className="text-[9px] font-mono text-slate-500 mt-1">
                  [{idx}]
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-600 inline-block"></span>
            <span className="text-slate-400">Default</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-400 inline-block"></span>
            <span className="text-slate-400">Comparing</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500 inline-block"></span>
            <span className="text-slate-400">Swapped / Shifted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span>
            <span className="text-slate-400">Sorted In-Place</span>
          </div>
        </div>
      </div>
    </VisualizerLayout>
  );
};
