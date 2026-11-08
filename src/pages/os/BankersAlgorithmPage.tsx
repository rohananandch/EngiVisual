import React, { useMemo, useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

type ProcessId = 'P0' | 'P1' | 'P2' | 'P3';

const resources = ['R1', 'R2', 'R3'];

const defaultAllocation = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
] as const;

const defaultMax = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
] as const;

export const BankersAlgorithmPage: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const steps = useMemo(() => {
    const allocation = [...defaultAllocation.map(row => [...row])];
    const max = [...defaultMax.map(row => [...row])];
    const work = [3, 3, 2];
    const finish = new Array(4).fill(false);
    const safeSequence: ProcessId[] = [];
    const trace: { label: string; work: number[]; finish: boolean[]; safe: ProcessId[] }[] = [];

    trace.push({
      label: 'Initial state',
      work: [...work],
      finish: [...finish],
      safe: [...safeSequence],
    });

    let progress = true;
    while (progress) {
      progress = false;
      for (let i = 0; i < allocation.length; i++) {
        if (finish[i]) continue;
        const need = max[i].map((value, idx) => value - allocation[i][idx]);
        const canFulfill = need.every((value, idx) => value <= work[idx]);
        if (canFulfill) {
          for (let j = 0; j < work.length; j++) {
            work[j] += allocation[i][j];
          }
          finish[i] = true;
          safeSequence.push(`P${i}` as ProcessId);
          progress = true;
          trace.push({
            label: `Process P${i} is allocated resources and released back to the system.`,
            work: [...work],
            finish: [...finish],
            safe: [...safeSequence],
          });
        }
      }
    }

    if (safeSequence.length !== allocation.length) {
      trace.push({
        label: 'System is unsafe: at least one process cannot finish.',
        work: [...work],
        finish: [...finish],
        safe: [...safeSequence],
      });
    }

    return trace;
  }, []);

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

  return (
    <VisualizerLayout
      title="Banker's Deadlock Avoidance"
      subject="Operating Systems"
      description="Check whether a resource-allocation state is safe and identify a valid sequence of process completions without deadlock."
      timeComplexity="O(P × R × P)"
      spaceComplexity="O(P × R)"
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
      statusText={currentSnapshot.label}
      explanationText="Banker's algorithm compares each process's remaining need against the current available resources. If a process can finish with the existing work vector, it is granted resources and releases them for the next process."
      events={steps.slice(0, currentStep + 1).map(step => step.label)}
      leftPanelContent={
        <div className="space-y-4 text-xs">
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div className="font-semibold text-slate-200 mb-2">Current availability</div>
            <div className="grid grid-cols-3 gap-2 font-mono">
              {resources.map((resource, index) => (
                <div key={resource} className="rounded bg-slate-800 px-2 py-1 text-center">
                  {resource}: {currentSnapshot.work[index]}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
            <div className="font-semibold text-slate-200 mb-2">Safe sequence</div>
            <div className="font-mono text-slate-300">
              {currentSnapshot.safe.length > 0 ? currentSnapshot.safe.join(' → ') : 'No process selected'}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800">
                <th className="p-2">Process</th>
                <th className="p-2">Allocation</th>
                <th className="p-2">Max</th>
                <th className="p-2">Need</th>
              </tr>
            </thead>
            <tbody>
              {defaultAllocation.map((allocationRow, index) => {
                const needRow = defaultMax[index].map((value, colIndex) => value - allocationRow[colIndex]);
                return (
                  <tr key={`process-${index}`} className="border-b border-slate-800/60">
                    <td className="p-2 text-white font-semibold">P{index}</td>
                    <td className="p-2 text-sky-300">[{allocationRow.join(', ')}]</td>
                    <td className="p-2 text-amber-300">[{defaultMax[index].join(', ')}]</td>
                    <td className="p-2 text-emerald-300">[{needRow.join(', ')}]</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </VisualizerLayout>
  );
};
