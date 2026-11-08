import React, { useState, useEffect } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { simulate, ALGORITHMS } from '@/engine/scheduling.js';
import { PRESETS } from '@/engine/presets.js';
import { Plus, Trash2, Shuffle } from 'lucide-react';

interface Process {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
}

export const CpuSchedulingPage: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<'fcfs' | 'sjf' | 'srtf' | 'priority-np' | 'priority-p' | 'rr'>('rr');
  const [quantum, setQuantum] = useState<number>(2);
  const [processes, setProcesses] = useState<Process[]>([
    { pid: 'P1', arrival: 0, burst: 5, priority: 2 },
    { pid: 'P2', arrival: 1, burst: 3, priority: 1 },
    { pid: 'P3', arrival: 2, burst: 8, priority: 3 },
    { pid: 'P4', arrival: 3, burst: 6, priority: 2 }
  ]);

  const [currentTick, setCurrentTick] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Run simulation
  const simResult = React.useMemo(() => {
    try {
      return simulate(processes, algorithm, { quantum });
    } catch {
      return null;
    }
  }, [processes, algorithm, quantum]);

  const makespan = simResult ? simResult.makespan : 0;
  const currentSnapshot = simResult && simResult.snapshots[currentTick] ? simResult.snapshots[currentTick] : null;

  // Auto-play clock
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentTick((prev) => {
          if (prev >= makespan) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, makespan, speed]);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTick(0);
  };

  const handleStepPrev = () => {
    setIsPlaying(false);
    setCurrentTick((prev) => Math.max(0, prev - 1));
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    setCurrentTick((prev) => Math.min(makespan, prev + 1));
  };

  const handleRunToEnd = () => {
    setIsPlaying(false);
    setCurrentTick(makespan);
  };

  const handleAddProcess = () => {
    const nextPid = `P${processes.length + 1}`;
    setProcesses([...processes, { pid: nextPid, arrival: 0, burst: 4, priority: 1 }]);
  };

  const handleRemoveProcess = (idx: number) => {
    if (processes.length <= 1) return;
    setProcesses(processes.filter((_, i) => i !== idx));
  };

  const handleUpdateProcess = (idx: number, field: keyof Process, val: any) => {
    const updated = [...processes];
    updated[idx] = { ...updated[idx], [field]: Number(val) };
    setProcesses(updated);
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = PRESETS.find((p: any) => p.id === presetId);
    if (preset && preset.rows) {
      const mapped = preset.rows.map((r: number[], i: number) => ({
        pid: `P${i + 1}`,
        arrival: r[0],
        burst: r[1],
        priority: r[2]
      }));
      setProcesses(mapped);
      if (preset.algorithm) setAlgorithm(preset.algorithm as any);
      if (preset.quantum) setQuantum(preset.quantum);
      setCurrentTick(0);
      setIsPlaying(false);
    }
  };

  const handleRandomize = () => {
    const count = 4;
    const generated: Process[] = [];
    for (let i = 1; i <= count; i++) {
      generated.push({
        pid: `P${i}`,
        arrival: i === 1 ? 0 : Math.floor(Math.random() * 5),
        burst: Math.floor(Math.random() * 7) + 2,
        priority: Math.floor(Math.random() * 4) + 1
      });
    }
    setProcesses(generated);
    setCurrentTick(0);
    setIsPlaying(false);
  };

  const pColors: Record<string, string> = {
    P1: 'bg-blue-600 border-blue-500',
    P2: 'bg-emerald-600 border-emerald-500',
    P3: 'bg-purple-600 border-purple-500',
    P4: 'bg-amber-600 border-amber-500',
    P5: 'bg-rose-600 border-rose-500',
    P6: 'bg-cyan-600 border-cyan-500',
    idle: 'bg-slate-800 border-slate-700 text-slate-500'
  };

  // Compile event logs
  const eventsList: string[] = [];
  if (simResult) {
    for (let i = 0; i <= currentTick; i++) {
      const snap = simResult.snapshots[i];
      if (snap && snap.events) {
        snap.events.forEach((ev: any) => {
          eventsList.push(`[t=${i}] ${ev.type || 'Event'}: ${ev.pid ? `${ev.pid} ` : ''}${ev.reason || ''}`);
        });
      }
    }
  }

  return (
    <VisualizerLayout
      title="CPU Scheduling Algorithms"
      subject="Operating Systems"
      description="Simulate process scheduling policies, visualize Gantt execution blocks, and analyze turnaround, waiting times, and CPU utilization."
      timeComplexity={algorithm === 'rr' ? 'O(Total Burst)' : 'O(N²)'}
      spaceComplexity="O(N)"
      isPlaying={isPlaying}
      onPlayToggle={() => setIsPlaying(!isPlaying)}
      onReset={handleReset}
      onStepPrev={handleStepPrev}
      onStepNext={handleStepNext}
      onRunToEnd={handleRunToEnd}
      currentStep={currentTick}
      totalSteps={makespan}
      speed={speed}
      onSpeedChange={setSpeed}
      onSeek={(step) => {
        setIsPlaying(false);
        setCurrentTick(step);
      }}
      statusText={
        currentTick >= makespan 
          ? 'Completed' 
          : currentSnapshot?.running 
            ? `Running ${currentSnapshot.running}` 
            : 'CPU Idle'
      }
      explanationText="Each unit-time tick evaluates the ready queue according to the scheduling criterion. Preemptive algorithms re-evaluate on each new process arrival or quantum expiration."
      events={eventsList}
      leftPanelContent={
        <div className="space-y-4">
          {/* Algorithm Picker */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Scheduling Policy
            </label>
            <select
              value={algorithm}
              onChange={(e: any) => {
                setAlgorithm(e.target.value);
                setCurrentTick(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
            >
              {Object.values(ALGORITHMS).map((algo: any) => (
                <option key={algo.id} value={algo.id}>
                  {algo.label}
                </option>
              ))}
            </select>
          </div>

          {/* Quantum input for RR */}
          {algorithm === 'rr' && (
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Time Quantum (ticks)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={quantum}
                onChange={(e) => setQuantum(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* Presets & Randomize */}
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
              {PRESETS.filter((p: any) => p.rows).map((p: any) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* Process Table Input */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Processes ({processes.length})
              </span>
              <button
                onClick={handleAddProcess}
                disabled={processes.length >= 6}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" /> Add Process
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-lg">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-2">PID</th>
                    <th className="p-2">Arrival</th>
                    <th className="p-2">Burst</th>
                    <th className="p-2">Priority</th>
                    <th className="p-2 text-center">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {processes.map((p, idx) => (
                    <tr key={p.pid} className="hover:bg-slate-900/40">
                      <td className="p-2 font-bold text-white flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${pColors[p.pid] ? pColors[p.pid].split(' ')[0] : 'bg-slate-500'}`}></span>
                        {p.pid}
                      </td>
                      <td className="p-1">
                        <input
                          type="number"
                          min={0}
                          value={p.arrival}
                          onChange={(e) => handleUpdateProcess(idx, 'arrival', e.target.value)}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-xs text-white"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="number"
                          min={1}
                          value={p.burst}
                          onChange={(e) => handleUpdateProcess(idx, 'burst', e.target.value)}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-xs text-white"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="number"
                          min={1}
                          value={p.priority}
                          onChange={(e) => handleUpdateProcess(idx, 'priority', e.target.value)}
                          className="w-12 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-xs text-white"
                        />
                      </td>
                      <td className="p-1 text-center">
                        <button
                          onClick={() => handleRemoveProcess(idx)}
                          disabled={processes.length <= 1}
                          className="text-slate-500 hover:text-rose-400 disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* Animated Gantt Chart */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3 text-xs font-mono">
            <span className="text-slate-400 font-semibold uppercase">Execution Gantt Chart</span>
            <span className="text-blue-400">Current Tick: t = {currentTick}</span>
          </div>

          {/* Timeline visualization */}
          <div className="relative pt-2 pb-6 overflow-x-auto">
            <div className="flex min-w-[500px] h-12 border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
              {simResult?.gantt.map((block: any, idx: number) => {
                const isPast = block.end <= currentTick;
                const isCurrent = block.start <= currentTick && currentTick < block.end;
                const widthPercent = ((block.end - block.start) / Math.max(1, makespan)) * 100;

                const colorClass = block.pid ? (pColors[block.pid] || 'bg-blue-600') : pColors.idle;

                return (
                  <div
                    key={idx}
                    style={{ width: `${widthPercent}%` }}
                    className={`h-full border-r border-slate-900/60 flex flex-col items-center justify-center font-mono text-xs font-bold text-white transition-opacity ${colorClass} ${
                      isPast || isCurrent ? 'opacity-100' : 'opacity-20'
                    } ${isCurrent ? 'ring-2 ring-blue-400 ring-inset animate-pulse' : ''}`}
                  >
                    <span>{block.pid || 'Idle'}</span>
                    <span className="text-[9px] opacity-75">{block.end - block.start}ms</span>
                  </div>
                );
              })}
            </div>

            {/* Time labels under Gantt */}
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1 px-1">
              <span>0</span>
              <span>{Math.round(makespan / 2)}</span>
              <span>{makespan}</span>
            </div>
          </div>
        </div>

        {/* Current State Indicator: Running & Ready Queue */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Running Process Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold uppercase block mb-2 font-mono">
              CPU In-Flight
            </span>
            {currentSnapshot?.running ? (
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white ${pColors[currentSnapshot.running]}`}>
                  {currentSnapshot.running}
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{currentSnapshot.running} Executing</div>
                  <div className="text-xs font-mono text-slate-400">
                    Remaining: {currentSnapshot.remaining[currentSnapshot.running]} ticks
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 italic py-2">
                {currentTick >= makespan ? 'All processes finished.' : 'CPU is currently idle.'}
              </div>
            )}
          </div>

          {/* Ready Queue Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold uppercase block mb-2 font-mono">
              Ready Queue (Ordered)
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {currentSnapshot?.ready && currentSnapshot.ready.length > 0 ? (
                currentSnapshot.ready.map((pid: string) => (
                  <span
                    key={pid}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold text-white ${pColors[pid]}`}
                  >
                    {pid}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic py-2">Ready queue empty</span>
              )}
            </div>
          </div>
        </div>

        {/* Process Metrics Summary Table */}
        {simResult && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 font-mono">
              Process Scheduling Metrics
            </h4>
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-2">PID</th>
                  <th className="p-2">Arrival</th>
                  <th className="p-2">Burst</th>
                  <th className="p-2">Completion</th>
                  <th className="p-2">Turnaround (TAT)</th>
                  <th className="p-2">Waiting (WT)</th>
                  <th className="p-2">Response (RT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {simResult.processes.map((p: any) => (
                  <tr key={p.pid} className="hover:bg-slate-800/40">
                    <td className="p-2 font-bold text-white">{p.pid}</td>
                    <td className="p-2 text-slate-300">{p.arrival}</td>
                    <td className="p-2 text-slate-300">{p.burst}</td>
                    <td className="p-2 text-blue-400 font-semibold">{p.completion}</td>
                    <td className="p-2 text-amber-300 font-semibold">{p.turnaround}</td>
                    <td className="p-2 text-emerald-300 font-semibold">{p.waiting}</td>
                    <td className="p-2 text-purple-300 font-semibold">{p.response}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </VisualizerLayout>
  );
};
