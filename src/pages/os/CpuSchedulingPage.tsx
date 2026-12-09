import React, { useState, useEffect, useMemo, useRef } from 'react';
import { OSHeader } from '@/components/OSHeader';
import { simulate, ALGORITHMS } from '@/engine/scheduling.js';
import { compareSchedulingRuns, compareAllSchedulingRuns } from '@/engine/compare.js';
import { PRESETS } from '@/engine/presets.js';
import { randomProcesses } from '@/engine/workload.js';

export const pidColor = (index: number) => `hsl(${Math.round((index * 137.5) % 360)} 50% 40%)`;

const ALL_ALGO_KEYS = ['fcfs', 'sjf', 'srtf', 'priority-np', 'priority-p', 'rr'] as const;

interface ProcessRow {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
}

export const CpuSchedulingPage: React.FC = () => {
  // Preset 'cmp-srtf-sjf' matches the user's uploaded Screenshot 2!
  const [processes, setProcesses] = useState<ProcessRow[]>([
    { pid: 'P1', arrival: 0, burst: 8, priority: 1 },
    { pid: 'P2', arrival: 1, burst: 4, priority: 1 },
    { pid: 'P3', arrival: 2, burst: 9, priority: 1 },
    { pid: 'P4', arrival: 3, burst: 5, priority: 1 }
  ]);

  const [algoA, setAlgoA] = useState<string>('srtf');
  const [quantumA, setQuantumA] = useState<number>(4);

  const [compare, setCompare] = useState<boolean>(true);
  const [algoB, setAlgoB] = useState<string>('sjf');
  const [quantumB, setQuantumB] = useState<number>(4);

  const [showAll, setShowAll] = useState<boolean>(false);
  const [seedInput, setSeedInput] = useState<string>('');

  const [currentTick, setCurrentTick] = useState<number>(26); // Default matching screenshot t=26
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(4); // Default 4 ticks/s matching screenshot

  const ganttContainerRef = useRef<HTMLDivElement>(null);

  // Compute runs
  const runs = useMemo(() => {
    try {
      if (showAll) {
        return ALL_ALGO_KEYS.map((k) =>
          simulate(processes, k, { quantum: quantumA })
        );
      }
      const runA = simulate(processes, algoA as any, { quantum: quantumA });
      if (!compare) return [runA];
      const runB = simulate(processes, algoB as any, { quantum: quantumB });
      return [runA, runB];
    } catch {
      return [];
    }
  }, [processes, algoA, quantumA, algoB, quantumB, compare, showAll]);

  const maxMakespan = useMemo(() => {
    if (!runs.length) return 0;
    return Math.max(...runs.map((r: any) => r.makespan));
  }, [runs]);

  // Keep tick bounded
  useEffect(() => {
    if (currentTick > maxMakespan && maxMakespan > 0) {
      setCurrentTick(maxMakespan);
    }
  }, [maxMakespan, currentTick]);

  // Auto-play timer
  useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentTick((prev) => {
          if (prev >= maxMakespan) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, maxMakespan, speed]);

  // Preset loading
  const handleLoadPreset = (presetId: string) => {
    const p = PRESETS.find((x: any) => x.id === presetId);
    if (!p) return;
    if (p.rows) {
      const mapped: ProcessRow[] = p.rows.map((r: number[], i: number) => ({
        pid: `P${i + 1}`,
        arrival: r[0],
        burst: r[1],
        priority: r[2] ?? 1,
      }));
      setProcesses(mapped);
    }
    if (p.algorithm) setAlgoA(p.algorithm);
    if (p.quantum) setQuantumA(p.quantum);
    if (p.compare) {
      setCompare(true);
      setShowAll(false);
      if (p.versus?.algorithm) setAlgoB(p.versus.algorithm);
      if (p.versus?.quantum) setQuantumB(p.versus.quantum);
    } else if (p.all) {
      setShowAll(true);
      setCompare(false);
    } else {
      setCompare(false);
      setShowAll(false);
    }
    setCurrentTick(0);
    setIsPlaying(false);
  };

  const handleRandomize = () => {
    const seed = seedInput ? Number(seedInput) : Math.floor(Math.random() * 90000) + 10000;
    const rows = randomProcesses({ seed, count: 4 } as any);
    const mapped: ProcessRow[] = rows.map((r: number[], i: number) => ({
      pid: `P${i + 1}`,
      arrival: r[0],
      burst: r[1],
      priority: r[2] ?? 1,
    }));
    setProcesses(mapped);
    setCurrentTick(0);
    setIsPlaying(false);
  };

  const handleAddProcess = () => {
    if (processes.length >= 8) return;
    const nextPid = `P${processes.length + 1}`;
    setProcesses([...processes, { pid: nextPid, arrival: 0, burst: 4, priority: 1 }]);
  };

  const handleRemoveProcess = (idx: number) => {
    if (processes.length <= 1) return;
    const next = processes.filter((_, i) => i !== idx).map((p, i) => ({
      ...p,
      pid: `P${i + 1}`,
    }));
    setProcesses(next);
  };

  const handleUpdateProcess = (idx: number, field: keyof ProcessRow, val: number) => {
    const next = [...processes];
    next[idx] = { ...next[idx], [field]: Math.max(0, val) };
    setProcesses(next);
  };

  const primaryRun = runs[0] ?? null;

  // Comparison metrics if comparing
  const comparison = useMemo(() => {
    if (compare && runs.length >= 2) {
      return compareSchedulingRuns(runs[0], runs[1]);
    }
    if (showAll && runs.length > 1) {
      return compareAllSchedulingRuns(runs);
    }
    return null;
  }, [compare, showAll, runs]);

  // Determine priority column visibility
  const showPriorityCol = useMemo(() => {
    return (
      algoA.includes('priority') ||
      (compare && algoB.includes('priority')) ||
      showAll
    );
  }, [algoA, compare, algoB, showAll]);

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] flex flex-col font-sans">
      <OSHeader currentTab="scheduling" />

      <main className="max-w-[1440px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================= LEFT COLUMN: Workload Configuration ================= */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-4 text-[14px]">
            {/* Header with Preset */}
            <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#262d38]">
              <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Workload</h2>
              <select
                onChange={(e) => e.target.value && handleLoadPreset(e.target.value)}
                defaultValue="cmp-srtf-sjf"
                className="bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1 text-xs text-[#e6e9ee] max-w-[190px] truncate focus:outline-none focus:border-[#6f9bff]"
              >
                <option value="" disabled>Load an example...</option>
                {PRESETS.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Process Table */}
            <div className="overflow-x-auto mb-3">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[#97a1b0] border-b border-[#262d38]">
                    <th className="pb-2 font-semibold">Process</th>
                    <th className="pb-2 font-semibold">Arrival</th>
                    <th className="pb-2 font-semibold">Burst</th>
                    {showPriorityCol && <th className="pb-2 font-semibold">Priority</th>}
                    <th className="pb-2 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262d38]/50">
                  {processes.map((p, idx) => (
                    <tr key={p.pid} className="hover:bg-[#1e242d]/30">
                      <td className="py-1.5 pr-2">
                        <span
                          className="os-pill shadow-sm"
                          style={{ background: pidColor(idx) }}
                        >
                          {p.pid}
                        </span>
                      </td>
                      <td className="py-1.5 pr-2">
                        <input
                          type="number"
                          min={0}
                          value={p.arrival}
                          onChange={(e) => handleUpdateProcess(idx, 'arrival', Number(e.target.value))}
                          className="w-14 bg-[#161b22] border border-[#262d38] rounded px-2 py-1 text-xs text-center font-mono focus:outline-none focus:border-[#6f9bff]"
                        />
                      </td>
                      <td className="py-1.5 pr-2">
                        <input
                          type="number"
                          min={1}
                          value={p.burst}
                          onChange={(e) => handleUpdateProcess(idx, 'burst', Number(e.target.value))}
                          className="w-14 bg-[#161b22] border border-[#262d38] rounded px-2 py-1 text-xs text-center font-mono focus:outline-none focus:border-[#6f9bff]"
                        />
                      </td>
                      {showPriorityCol && (
                        <td className="py-1.5 pr-2">
                          <input
                            type="number"
                            min={1}
                            value={p.priority}
                            onChange={(e) => handleUpdateProcess(idx, 'priority', Number(e.target.value))}
                            className="w-14 bg-[#161b22] border border-[#262d38] rounded px-2 py-1 text-xs text-center font-mono focus:outline-none focus:border-[#6f9bff]"
                          />
                        </td>
                      )}
                      <td className="py-1.5 text-right">
                        <button
                          onClick={() => handleRemoveProcess(idx)}
                          disabled={processes.length <= 1}
                          className="w-6 h-6 rounded flex items-center justify-center text-[#97a1b0] hover:text-[#ff8a80] hover:bg-[#262d38] disabled:opacity-20 transition-colors"
                          title="Remove process"
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={handleAddProcess}
              disabled={processes.length >= 8}
              className="text-xs text-white bg-[#1e242d] hover:bg-[#262d38] border border-[#262d38] rounded-md px-3 py-1.5 font-medium transition-colors disabled:opacity-40"
            >
              + Add process
            </button>

            {/* Random Workload Row */}
            <div className="flex items-center gap-3 mt-4 pt-3 border-t border-[#262d38] text-xs">
              <button
                onClick={handleRandomize}
                className="bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] rounded-md px-3 py-1.5 font-medium text-[#e6e9ee] transition-colors"
              >
                Random workload
              </button>
              <div className="flex items-center gap-1.5 text-[#97a1b0]">
                <span>Seed</span>
                <input
                  type="number"
                  placeholder="auto"
                  value={seedInput}
                  onChange={(e) => setSeedInput(e.target.value)}
                  className="w-16 bg-[#161b22] border border-[#262d38] rounded px-2 py-1 text-xs font-mono text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                />
              </div>
            </div>

            {/* Algorithm A Selection */}
            <div className="mt-4 pt-3 border-t border-[#262d38] space-y-3">
              <div>
                <label className="text-xs text-[#97a1b0] block mb-1 font-medium">
                  {compare ? 'Algorithm A' : 'Algorithm'}
                </label>
                <div className="flex gap-2">
                  <select
                    value={algoA}
                    onChange={(e) => setAlgoA(e.target.value)}
                    className="flex-1 bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                  >
                    {Object.values(ALGORITHMS).map((a: any) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </select>
                  {algoA === 'rr' && (
                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-[#97a1b0]">q:</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={quantumA}
                        onChange={(e) => setQuantumA(Math.max(1, Number(e.target.value)))}
                        className="w-14 bg-[#161b22] border border-[#262d38] rounded px-2 py-1 text-xs font-mono text-center focus:outline-none focus:border-[#6f9bff]"
                      />
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-[#97a1b0] mt-1.5 leading-relaxed">
                  {(ALGORITHMS as any)[algoA]?.hint}
                </p>
              </div>

              {/* Toggles */}
              <div className="pt-2 space-y-2 border-t border-[#262d38]/60 text-xs">
                <label className="flex items-center gap-2 cursor-pointer select-none text-[#e6e9ee]">
                  <input
                    type="checkbox"
                    checked={showAll}
                    onChange={(e) => {
                      setShowAll(e.target.checked);
                      if (e.target.checked) setCompare(false);
                    }}
                    className="rounded bg-[#161b22] border-[#262d38] text-blue-500 focus:ring-0 w-3.5 h-3.5"
                  />
                  <span>Show result of all algorithms on this example</span>
                </label>

                {!showAll && (
                  <label className="flex items-center gap-2 cursor-pointer select-none text-[#e6e9ee]">
                    <input
                      type="checkbox"
                      checked={compare}
                      onChange={(e) => setCompare(e.target.checked)}
                      className="rounded bg-[#161b22] border-[#262d38] text-blue-500 focus:ring-0 w-3.5 h-3.5"
                    />
                    <span>Compare with a second algorithm</span>
                  </label>
                )}
              </div>

              {/* Algorithm B when comparing */}
              {compare && !showAll && (
                <div className="pt-3 border-t border-[#262d38] space-y-1.5">
                  <label className="text-xs text-[#97a1b0] block font-medium">
                    Algorithm B
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={algoB}
                      onChange={(e) => setAlgoB(e.target.value)}
                      className="flex-1 bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                    >
                      {Object.values(ALGORITHMS).map((a: any) => (
                        <option key={a.id} value={a.id}>{a.label}</option>
                      ))}
                    </select>
                    {algoB === 'rr' && (
                      <div className="flex items-center gap-1 text-xs">
                        <span className="text-[#97a1b0]">q:</span>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={quantumB}
                          onChange={(e) => setQuantumB(Math.max(1, Number(e.target.value)))}
                          className="w-14 bg-[#161b22] border border-[#262d38] rounded px-2 py-1 text-xs font-mono text-center focus:outline-none focus:border-[#6f9bff]"
                        />
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-[#97a1b0] mt-1 leading-relaxed">
                    {(ALGORITHMS as any)[algoB]?.hint}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ================= RIGHT COLUMN: Gantt, Now, Results ================= */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Card 1: Gantt Chart */}
          <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Gantt chart</h2>
              <span className="font-mono text-sm font-semibold text-[#6f9bff]">
                t = {currentTick}
              </span>
            </div>

            {/* Gantt Lanes Scroll Area */}
            <div ref={ganttContainerRef} className="overflow-x-auto pb-3 space-y-4">
              {runs.map((run: any, laneIdx: number) => {
                const laneLetter = 'ABCDEF'[laneIdx] ?? String(laneIdx + 1);
                const laneTagClass = laneIdx === 0 ? 'a' : laneIdx === 1 ? 'b' : 'other';
                const span = Math.max(1, maxMakespan);
                const unit = Math.min(48, Math.max(14, 560 / span));
                const width = span * unit + 30;
                const bounds = [0, ...run.gantt.map((g: any) => g.end)];

                return (
                  <div key={laneIdx} className="space-y-1.5 min-w-[500px]">
                    {(compare || showAll) && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#e6e9ee]">
                        <span className={`os-lane-tag ${laneTagClass}`}>{laneLetter}</span>
                        <span>{run.label}{run.quantum ? ` (q=${run.quantum})` : ''}</span>
                      </div>
                    )}

                    <svg
                      width={width}
                      height={76}
                      viewBox={`0 0 ${width} 76`}
                      className="block select-none overflow-visible"
                    >
                      <defs>
                        <pattern
                          id={`hatch-idle-${laneIdx}`}
                          width="8"
                          height="8"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(45)"
                        >
                          <line x1="0" y1="0" x2="0" y2="8" stroke="#97a1b0" strokeWidth="2" strokeOpacity="0.4" />
                        </pattern>
                      </defs>

                      {/* Track background */}
                      <rect
                        x={12}
                        y={8}
                        width={run.makespan * unit}
                        height={40}
                        rx={4}
                        fill="#1e242d"
                      />

                      {/* Execution segments */}
                      {run.gantt.map((g: any, gIdx: number) => {
                        const idle = g.pid === null;
                        const pIdx = idle ? -1 : Number(g.pid.replace('P', '')) - 1;
                        const shownWidth = Math.min(
                          Math.max(currentTick - g.start, 0),
                          g.end - g.start
                        ) * unit;
                        const x = 12 + g.start * unit;

                        if (shownWidth <= 0) return null;

                        return (
                          <g key={gIdx}>
                            <rect
                              x={x}
                              y={8}
                              width={shownWidth}
                              height={40}
                              rx={4}
                              fill={idle ? `url(#hatch-idle-${laneIdx})` : pidColor(pIdx)}
                              className="transition-all duration-75"
                            />
                            {shownWidth >= 20 && (
                              <text
                                x={x + shownWidth / 2}
                                y={28}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill={idle ? '#97a1b0' : '#ffffff'}
                                fontWeight={700}
                                fontSize={12}
                                fontFamily="system-ui, sans-serif"
                                pointerEvents="none"
                              >
                                {idle ? 'idle' : g.pid}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {/* Time axis */}
                      <line
                        x1={12}
                        x2={12 + run.makespan * unit}
                        y1={52}
                        y2={52}
                        stroke="#97a1b0"
                        strokeOpacity="0.5"
                      />

                      {/* Axis ticks at boundaries */}
                      {bounds.map((t: number, bIdx: number) => {
                        const tx = 12 + t * unit;
                        return (
                          <g key={bIdx}>
                            <line
                              x1={tx}
                              x2={tx}
                              y1={52}
                              y2={57}
                              stroke="#97a1b0"
                              strokeOpacity="0.7"
                            />
                            <text
                              x={tx}
                              y={70}
                              textAnchor="middle"
                              fill="#97a1b0"
                              fontSize={11}
                              fontFamily="monospace"
                              fontWeight={500}
                            >
                              {t}
                            </text>
                          </g>
                        );
                      })}

                      {/* Playhead marker */}
                      <line
                        x1={12 + Math.min(currentTick, run.makespan) * unit}
                        x2={12 + Math.min(currentTick, run.makespan) * unit}
                        y1={4}
                        y2={57}
                        stroke="#6f9bff"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>

            {/* Transport controls matching screenshot */}
            <div className="pt-3 border-t border-[#262d38] flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                {/* Control buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTick(0); }}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTick((t) => Math.max(0, t - 1)); }}
                    disabled={currentTick <= 0}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium disabled:opacity-40 transition-colors"
                  >
                    Step −
                  </button>
                  <button
                    onClick={() => {
                      if (currentTick >= maxMakespan) {
                        setCurrentTick(0);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying(!isPlaying);
                      }
                    }}
                    className="px-4 py-1.5 rounded-md bg-[#2456d6] hover:bg-blue-600 text-white font-semibold shadow-sm transition-all flex items-center gap-1"
                  >
                    {isPlaying ? 'Pause' : currentTick >= maxMakespan ? 'Replay' : 'Play'}
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTick((t) => Math.min(maxMakespan, t + 1)); }}
                    disabled={currentTick >= maxMakespan}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium disabled:opacity-40 transition-colors"
                  >
                    Step +
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentTick(maxMakespan); }}
                    disabled={currentTick >= maxMakespan}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium disabled:opacity-40 transition-colors"
                  >
                    End
                  </button>
                </div>

                {/* Speed control */}
                <div className="flex items-center gap-2 text-[#97a1b0]">
                  <span>Speed</span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-24 accent-blue-500 cursor-pointer"
                  />
                  <span className="font-mono text-xs min-w-[54px]">{speed} ticks/s</span>
                </div>
              </div>

              {/* Scrubber slider matching Screenshot 2 */}
              <input
                type="range"
                min={0}
                max={maxMakespan}
                value={currentTick}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentTick(Number(e.target.value));
                }}
                className="w-full accent-blue-500 cursor-pointer h-1.5 bg-[#1e242d] rounded appearance-none"
              />
            </div>
          </section>

          {/* Card 2: Now State */}
          {primaryRun && (
            <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm">
              <h2 className="text-[15px] font-bold text-white tracking-tight mb-3">Now</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                {/* CPU State */}
                <div>
                  <h3 className="text-[#97a1b0] uppercase font-semibold text-[11px] tracking-wider mb-2">CPU</h3>
                  {(() => {
                    const snap = primaryRun.snapshots[currentTick];
                    if (!snap || !snap.running) {
                      return (
                        <span className="text-[#97a1b0] italic">
                          {currentTick >= primaryRun.makespan ? 'Finished' : 'Idle'}
                        </span>
                      );
                    }
                    const pIdx = Number(snap.running.replace('P', '')) - 1;
                    return (
                      <div className="flex items-center gap-2">
                        <span className="os-pill" style={{ background: pidColor(pIdx) }}>
                          {snap.running}
                        </span>
                        <span className="text-[#97a1b0] font-mono">
                          {snap.remaining[snap.running]} left
                        </span>
                      </div>
                    );
                  })()}
                </div>

                {/* Ready Queue */}
                <div>
                  <h3 className="text-[#97a1b0] uppercase font-semibold text-[11px] tracking-wider mb-2">
                    {algoA === 'rr' ? 'Ready queue (front first)' : 'Ready queue'}
                  </h3>
                  {(() => {
                    const snap = primaryRun.snapshots[currentTick];
                    if (!snap || !snap.ready || snap.ready.length === 0) {
                      return <span className="text-[#97a1b0] italic">Empty</span>;
                    }
                    return (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {snap.ready.map((pid: string) => {
                          const pIdx = Number(pid.replace('P', '')) - 1;
                          return (
                            <span key={pid} className="os-pill" style={{ background: pidColor(pIdx) }}>
                              {pid}
                            </span>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Recent Events at this tick */}
                <div className="sm:col-span-2 md:col-span-1">
                  <h3 className="text-[#97a1b0] uppercase font-semibold text-[11px] tracking-wider mb-2">
                    Events at t = {currentTick}
                  </h3>
                  {(() => {
                    const snap = primaryRun.snapshots[currentTick];
                    if (!snap || !snap.events || snap.events.length === 0) {
                      return <span className="text-[#97a1b0] italic">No state changes</span>;
                    }
                    return (
                      <ul className="space-y-1 font-mono text-[11px]">
                        {snap.events.map((ev: any, i: number) => (
                          <li key={i} className="text-[#e6e9ee] flex items-center gap-1.5">
                            <span className="text-blue-400">›</span>
                            <span>
                              {ev.pid ? `${ev.pid} ` : ''}
                              {ev.type === 'arrive' && 'arrives'}
                              {ev.type === 'dispatch' && 'gets CPU'}
                              {ev.type === 'complete' && 'completes'}
                              {ev.type === 'preempt' && (ev.reason === 'quantum' ? 'quantum expired' : 'preempted')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              </div>
            </section>
          )}

          {/* Card 3: Results (EXACTLY matching Screenshot 5!) */}
          {primaryRun && (
            <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-2 border-b border-[#262d38]">
                <h2 className="text-[15px] font-bold text-white tracking-tight m-0">
                  Per-process results and metrics
                </h2>
                <span className="text-xs text-[#97a1b0]">
                  {primaryRun.label}
                </span>
              </div>

              {/* 6 Metric Summary Boxes */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                <div className="os-stat-card">
                  <span className="label">Avg waiting</span>
                  <span className="value">{primaryRun.metrics.avgWaiting.toFixed(2)}</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Avg turnaround</span>
                  <span className="value">{primaryRun.metrics.avgTurnaround.toFixed(1).replace('.0', '')}</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Avg response</span>
                  <span className="value">{primaryRun.metrics.avgResponse.toFixed(2)}</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">CPU utilization</span>
                  <span className="value">{primaryRun.metrics.cpuUtilization.toFixed(1)}%</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Context switches</span>
                  <span className="value">{primaryRun.metrics.contextSwitches}</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Total time</span>
                  <span className="value">{primaryRun.makespan}</span>
                </div>
              </div>

              {/* Process Table with Progress Bar matching Screenshot 5 */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="text-xs text-[#97a1b0] border-b border-[#262d38]">
                      <th className="pb-2.5 font-semibold">Process</th>
                      <th className="pb-2.5 font-semibold">State</th>
                      <th className="pb-2.5 font-semibold">Progress</th>
                      <th className="pb-2.5 font-semibold text-right">Done at</th>
                      <th className="pb-2.5 font-semibold text-right">Turnaround</th>
                      <th className="pb-2.5 font-semibold text-right">Waiting</th>
                      <th className="pb-2.5 font-semibold text-right">Response</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262d38]/60 font-mono text-xs">
                    {primaryRun.processes.map((p: any, idx: number) => {
                      const snap = primaryRun.snapshots[currentTick];
                      let state = 'not arrived';
                      let left = p.burst;

                      if (snap) {
                        left = snap.remaining[p.pid] ?? p.burst;
                        if (snap.running === p.pid) state = 'running';
                        else if (snap.ready?.includes(p.pid)) state = 'ready';
                        else if (left === 0) state = 'done';
                      }

                      const donePct = Math.min(100, Math.max(0, ((p.burst - left) / p.burst) * 100));

                      const stateColor =
                        state === 'done'
                          ? 'text-[#5fd39a]'
                          : state === 'running'
                          ? 'text-[#6f9bff]'
                          : state === 'ready'
                          ? 'text-[#e0b04a]'
                          : 'text-[#97a1b0]';

                      return (
                        <tr key={p.pid} className="hover:bg-[#1e242d]/30">
                          <td className="py-2.5 pr-2 font-sans">
                            <span
                              className="os-pill"
                              style={{ background: pidColor(idx) }}
                            >
                              {p.pid}
                            </span>
                          </td>
                          <td className={`py-2.5 pr-3 font-semibold ${stateColor}`}>
                            {state}
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="w-24 h-2 bg-[#1e242d] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#3b82f6] rounded-full transition-all duration-150"
                                style={{ width: `${donePct}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-2.5 pr-2 text-right text-[#e6e9ee]">{p.completion}</td>
                          <td className="py-2.5 pr-2 text-right text-[#e6e9ee]">{p.turnaround}</td>
                          <td className="py-2.5 pr-2 text-right text-[#e6e9ee]">{p.waiting}</td>
                          <td className="py-2.5 text-right text-[#e6e9ee]">{p.response}</td>
                        </tr>
                      );
                    })}

                    {/* Average Row */}
                    <tr className="border-t-2 border-[#262d38] font-bold text-xs bg-[#1e242d]/20">
                      <td colSpan={3} className="py-3 font-sans text-white">Average</td>
                      <td className="py-3 pr-2 text-right text-[#97a1b0]">–</td>
                      <td className="py-3 pr-2 text-right text-white">
                        {primaryRun.metrics.avgTurnaround.toFixed(1).replace('.0', '')}
                      </td>
                      <td className="py-3 pr-2 text-right text-white">
                        {primaryRun.metrics.avgWaiting.toFixed(2)}
                      </td>
                      <td className="py-3 text-right text-white">
                        {primaryRun.metrics.avgResponse.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Side-by-side comparison tables if comparing */}
              {comparison && compare && runs.length >= 2 && (
                <div className="pt-4 border-t border-[#262d38] space-y-4">
                  <div className="bg-[#1e242d] border border-blue-900/40 rounded-lg p-3 text-xs text-[#e6e9ee]">
                    <span className="font-semibold text-blue-400">Verdict: </span>
                    <span>{comparison.verdict}</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono border-collapse">
                      <thead>
                        <tr className="text-[#97a1b0] border-b border-[#262d38]">
                          <th className="pb-2 text-left font-sans font-semibold">Metric</th>
                          <th className="pb-2 text-center font-sans font-semibold">
                            <span className="os-lane-tag a mr-1">A</span> {runs[0].label}
                          </th>
                          <th className="pb-2 text-center font-sans font-semibold">
                            <span className="os-lane-tag b mr-1">B</span> {runs[1].label}
                          </th>
                          <th className="pb-2 text-right font-sans font-semibold">Difference (B − A)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#262d38]/50">
                        {comparison.metrics.map((m: any) => (
                          <tr key={m.key} className="hover:bg-[#1e242d]/30">
                            <td className="py-2 text-[#e6e9ee] font-sans">{m.label}</td>
                            <td className={`py-2 text-center ${m.winner === 0 ? 'text-[#5fd39a] font-bold bg-[#5fd39a]/10 rounded' : 'text-[#e6e9ee]'}`}>
                              {m.key === 'cpuUtilization' ? `${m.a.toFixed(1)}%` : m.a.toFixed(2).replace(/\.00$/, '')}
                            </td>
                            <td className={`py-2 text-center ${m.winner === 1 ? 'text-[#5fd39a] font-bold bg-[#5fd39a]/10 rounded' : 'text-[#e6e9ee]'}`}>
                              {m.key === 'cpuUtilization' ? `${m.b.toFixed(1)}%` : m.b.toFixed(2).replace(/\.00$/, '')}
                            </td>
                            <td className="py-2 text-right text-[#97a1b0]">
                              {m.delta === 0 ? '0' : `${m.delta > 0 ? '+' : ''}${m.delta.toFixed(2).replace(/\.00$/, '')}`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* WHY IT MATTERS Education Section */}
              <div className="pt-4 border-t border-[#262d38] space-y-2">
                <h3 className="text-xs font-bold text-[#2dd4bf] uppercase tracking-wider">
                  WHY THESE METRICS MATTER
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#97a1b0] leading-relaxed">
                  <div className="bg-[#1e242d]/60 rounded-lg p-3">
                    <span className="text-white font-semibold block mb-1">Turnaround vs Waiting</span>
                    Turnaround time is the total life of a job from arrival to completion. Waiting time isolates how long the process spent sitting idle in the ready queue.
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3">
                    <span className="text-white font-semibold block mb-1">Preemption Trade-offs</span>
                    Preemptive algorithms like SRTF reduce average turnaround by bumping long jobs, but increase context switches and CPU scheduling overhead.
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3">
                    <span className="text-white font-semibold block mb-1">Response Time (RT)</span>
                    Crucial for interactive systems. Measures how fast the user gets the first feedback after initiating a request, even if the total job takes longer.
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
