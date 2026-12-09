import React, { useState, useEffect, useMemo, useRef } from 'react';
import { OSHeader } from '@/components/OSHeader';
import {
  MODES,
  STRATEGIES,
  simulateMemory,
  parseOperations,
  parsePartitions,
  formatOperations,
  compareMemoryRuns,
} from '@/engine/fragmentation.js';
import { FRAG_PRESETS } from '@/engine/presets.js';
import { randomMemoryWorkload } from '@/engine/workload.js';

export const pidColor = (index: number) => `hsl(${Math.round((index * 137.5) % 360)} 50% 40%)`;

export const MemoryAllocationPage: React.FC = () => {
  // Preset 'fixed-textbook' matches Screenshot 1 & 6 EXACTLY!
  const [mode, setMode] = useState<'fixed' | 'variable'>('fixed');
  const [partitionsInput, setPartitionsInput] = useState<string>('100, 500, 200, 300, 600');
  const [sizeInput, setSizeInput] = useState<number>(1700);
  const [opsInput, setOpsInput] = useState<string>('P1 212, P2 417, P3 112, P4 426');

  const [strategyA, setStrategyA] = useState<string>('first');
  const [compare, setCompare] = useState<boolean>(false);
  const [strategyB, setStrategyB] = useState<string>('best');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [seedInput, setSeedInput] = useState<string>('');

  const [currentStep, setCurrentStep] = useState<number>(4); // Default 4 to show final state like screenshot
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const containerRef = useRef<HTMLDivElement>(null);

  // Parse operations
  const parsedOps = useMemo(() => {
    try {
      return parseOperations(opsInput);
    } catch {
      return [];
    }
  }, [opsInput]);

  const totalSteps = parsedOps.length;

  // Compute runs
  const runs = useMemo(() => {
    try {
      const config =
        mode === 'fixed'
          ? { partitions: parsePartitions(partitionsInput) }
          : { size: sizeInput };

      if (showAll) {
        return Object.keys(STRATEGIES).map((s) =>
          simulateMemory({ mode, ...config, ops: parsedOps, strategy: s } as any)
        );
      }

      const runA = simulateMemory({ mode, ...config, ops: parsedOps, strategy: strategyA } as any);
      if (!compare) return [runA];
      const runB = simulateMemory({ mode, ...config, ops: parsedOps, strategy: strategyB } as any);
      return [runA, runB];
    } catch {
      return [];
    }
  }, [mode, partitionsInput, sizeInput, opsInput, parsedOps, strategyA, strategyB, compare, showAll]);

  const primaryRun = runs[0] ?? null;

  // Keep colors stable per PID
  const pidColors = useMemo(() => {
    const map = new Map<string, string>();
    let count = 0;
    for (const op of parsedOps) {
      if (op.type === 'alloc' && !map.has(op.pid)) {
        map.set(op.pid, pidColor(count++));
      }
    }
    return map;
  }, [parsedOps]);

  // Auto-play timer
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

  const handleLoadPreset = (presetId: string) => {
    const p = FRAG_PRESETS.find((x: any) => x.id === presetId);
    if (!p) return;
    if (p.mode) setMode(p.mode as any);
    if (p.partitions) setPartitionsInput(p.partitions);
    if (p.size) setSizeInput(p.size);
    if (p.ops) setOpsInput(p.ops);
    if (p.strategy) setStrategyA(p.strategy);
    if (p.compare) {
      setCompare(true);
      setShowAll(false);
      if (p.versus?.strategy) setStrategyB(p.versus.strategy);
    } else if (p.all) {
      setShowAll(true);
      setCompare(false);
    } else {
      setCompare(false);
      setShowAll(false);
    }
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handleRandomize = () => {
    const seed = seedInput ? Number(seedInput) : Math.floor(Math.random() * 90000) + 10000;
    const rnd = randomMemoryWorkload({ seed } as any);
    if (mode === 'fixed') {
      setPartitionsInput(rnd.partitions.join(', '));
    } else {
      setSizeInput(rnd.size);
    }
    setOpsInput(formatOperations(rnd.ops));
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const currentBlocks = useMemo(() => {
    if (!primaryRun) return [];
    if (currentStep === 0) return primaryRun.initial.blocks;
    const step = primaryRun.steps[currentStep - 1];
    return step ? step.blocks : primaryRun.initial.blocks;
  }, [primaryRun, currentStep]);

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] flex flex-col font-sans">
      <OSHeader currentTab="fragmentation" />

      <main className="max-w-[1440px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================= LEFT COLUMN: Partitions & Requests ================= */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-4 text-[14px]">
            {/* Header with Preset */}
            <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#262d38]">
              <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Partitions</h2>
              <select
                onChange={(e) => e.target.value && handleLoadPreset(e.target.value)}
                defaultValue="fixed-textbook"
                className="bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1 text-xs text-[#e6e9ee] max-w-[190px] truncate focus:outline-none focus:border-[#6f9bff]"
              >
                <option value="" disabled>Load an example...</option>
                {FRAG_PRESETS.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Memory Scheme Mode */}
            <div className="space-y-1.5 mb-3">
              <label className="text-xs text-[#97a1b0] block font-medium">Memory scheme</label>
              <select
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value as any);
                  setCurrentStep(0);
                }}
                className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
              >
                {Object.values(MODES).map((m: any) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
              <p className="text-[11px] text-[#97a1b0] leading-relaxed">
                {(MODES as any)[mode]?.hint}
              </p>
            </div>

            {/* Scheme specific inputs */}
            {mode === 'fixed' ? (
              <div className="space-y-1 mb-3">
                <label className="text-xs text-[#97a1b0] block font-medium">
                  Partition sizes <span className="text-[11px] opacity-75">(KB, in address order)</span>
                </label>
                <input
                  type="text"
                  value={partitionsInput}
                  onChange={(e) => {
                    setPartitionsInput(e.target.value);
                    setCurrentStep(0);
                  }}
                  className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs font-mono text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                />
              </div>
            ) : (
              <div className="space-y-1 mb-3">
                <label className="text-xs text-[#97a1b0] block font-medium">
                  Memory size <span className="text-[11px] opacity-75">(KB)</span>
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={sizeInput}
                  onChange={(e) => {
                    setSizeInput(Number(e.target.value));
                    setCurrentStep(0);
                  }}
                  className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs font-mono text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                />
              </div>
            )}

            {/* Requests textarea */}
            <div className="space-y-1 mb-3">
              <label className="text-xs text-[#97a1b0] block font-medium">
                Requests <span className="text-[11px] opacity-75">("P1 212" allocates, "free P1" releases; commas or new lines)</span>
              </label>
              <textarea
                rows={3}
                value={opsInput}
                onChange={(e) => {
                  setOpsInput(e.target.value);
                  setCurrentStep(0);
                }}
                className="w-full bg-[#161b22] border border-[#262d38] rounded-md p-2 font-mono text-xs text-[#e6e9ee] leading-relaxed resize-y focus:outline-none focus:border-[#6f9bff]"
              />
            </div>

            {/* Random workload */}
            <div className="flex items-center gap-3 mb-4 text-xs">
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

            {/* Strategy Selection */}
            <div className="pt-3 border-t border-[#262d38] space-y-3">
              <div>
                <label className="text-xs text-[#97a1b0] block mb-1 font-medium">
                  {compare ? 'Strategy A' : 'Placement strategy'}
                </label>
                <select
                  value={strategyA}
                  onChange={(e) => {
                    setStrategyA(e.target.value);
                    setCurrentStep(0);
                  }}
                  className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                >
                  {Object.values(STRATEGIES).map((s: any) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                <p className="text-[11px] text-[#97a1b0] mt-1.5 leading-relaxed">
                  {(STRATEGIES as any)[strategyA]?.hint}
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
                  <span>Show result of all strategies on this example</span>
                </label>

                {!showAll && (
                  <label className="flex items-center gap-2 cursor-pointer select-none text-[#e6e9ee]">
                    <input
                      type="checkbox"
                      checked={compare}
                      onChange={(e) => setCompare(e.target.checked)}
                      className="rounded bg-[#161b22] border-[#262d38] text-blue-500 focus:ring-0 w-3.5 h-3.5"
                    />
                    <span>Compare with a second strategy</span>
                  </label>
                )}
              </div>

              {/* Strategy B when comparing */}
              {compare && !showAll && (
                <div className="pt-3 border-t border-[#262d38] space-y-1.5">
                  <label className="text-xs text-[#97a1b0] block font-medium">Strategy B</label>
                  <select
                    value={strategyB}
                    onChange={(e) => setStrategyB(e.target.value)}
                    className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                  >
                    {Object.values(STRATEGIES).map((s: any) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#97a1b0] mt-1 leading-relaxed">
                    {(STRATEGIES as any)[strategyB]?.hint}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ================= RIGHT COLUMN: Memory Map, Now, Results ================= */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Card 1: Memory Map Visualization */}
          <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Memory map</h2>
              <span className="font-mono text-sm font-semibold text-[#6f9bff]">
                request {currentStep} / {totalSteps}
              </span>
            </div>

            {/* Memory Map Bar Container */}
            <div ref={containerRef} className="space-y-4 mb-4">
              {runs.map((run: any, rIdx: number) => {
                const laneLetter = 'AB'[rIdx] ?? String(rIdx + 1);
                const step = currentStep > 0 ? run.steps[currentStep - 1] : null;
                const blocks = step ? step.blocks : run.initial.blocks;

                return (
                  <div key={rIdx} className="space-y-1.5">
                    {(compare || showAll) && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#e6e9ee]">
                        <span className={`os-lane-tag ${rIdx === 0 ? 'a' : 'b'}`}>{laneLetter}</span>
                        <span>{run.label}</span>
                      </div>
                    )}

                    <div className="os-memmap select-none">
                      {blocks.map((b: any, bIdx: number) => {
                        const owner = b.pid !== null;
                        const waste = b.size - b.used;
                        const color = owner ? pidColors.get(b.pid) ?? '#3b82f6' : undefined;

                        return (
                          <div
                            key={bIdx}
                            className={`blk ${owner ? 'owner' : 'free'}`}
                            style={{ flexGrow: b.size }}
                            title={
                              owner
                                ? `${b.pid}: ${b.used} KB in ${b.size} KB partition (${waste} KB wasted)`
                                : `Free: ${b.size} KB at ${b.start}`
                            }
                          >
                            {owner ? (
                              <>
                                <div
                                  className="used"
                                  style={{ flexGrow: b.used, background: color }}
                                >
                                  <span>{b.pid}</span>
                                </div>
                                {waste > 0 && (
                                  <div className="waste" style={{ flexGrow: waste }} />
                                )}
                              </>
                            ) : (
                              <span className="free-label">{b.size} KB</span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Address Axis */}
                    <div className="flex justify-between font-mono text-[11px] text-[#97a1b0] px-0.5">
                      <span>0</span>
                      <span>{run.total} KB</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#97a1b0] pt-2 mb-3">
              <span className="flex items-center gap-1.5">
                <span className="w-5 h-3.5 rounded-sm bg-[#3b82f6] border border-[#3b82f6]" />
                <span>process</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-5 h-3.5 rounded-sm border border-[#262d38]"
                  style={{
                    background:
                      'repeating-linear-gradient(135deg, transparent 0 3px, rgba(151,161,176,0.3) 3px 4px)',
                  }}
                />
                <span>free</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-5 h-3.5 rounded-sm border border-[#ff8a80]/50"
                  style={{
                    background:
                      'repeating-linear-gradient(135deg, rgba(255,138,128,0.6) 0 3px, rgba(255,138,128,0.2) 3px 6px)',
                  }}
                />
                <span>internal fragmentation</span>
              </span>
            </div>

            {/* Transport controls */}
            <div className="pt-3 border-t border-[#262d38] flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentStep(0); }}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentStep((s) => Math.max(0, s - 1)); }}
                    disabled={currentStep <= 0}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium disabled:opacity-40 transition-colors"
                  >
                    Step −
                  </button>
                  <button
                    onClick={() => {
                      if (currentStep >= totalSteps) {
                        setCurrentStep(0);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying(!isPlaying);
                      }
                    }}
                    className="px-4 py-1.5 rounded-md bg-[#2456d6] hover:bg-blue-600 text-white font-semibold shadow-sm transition-all flex items-center gap-1"
                  >
                    {isPlaying ? 'Pause' : currentStep >= totalSteps ? 'Replay' : 'Play'}
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentStep((s) => Math.min(totalSteps, s + 1)); }}
                    disabled={currentStep >= totalSteps}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium disabled:opacity-40 transition-colors"
                  >
                    Step +
                  </button>
                  <button
                    onClick={() => { setIsPlaying(false); setCurrentStep(totalSteps); }}
                    disabled={currentStep >= totalSteps}
                    className="px-3 py-1.5 rounded-md bg-[#161b22] hover:bg-[#1e242d] border border-[#262d38] text-[#e6e9ee] font-medium disabled:opacity-40 transition-colors"
                  >
                    End
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[#97a1b0]">
                  <span>Speed</span>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-24 accent-blue-500 cursor-pointer"
                  />
                  <span className="font-mono text-xs min-w-[56px]">{speed} req/s</span>
                </div>
              </div>

              {/* Scrubber slider */}
              <input
                type="range"
                min={0}
                max={totalSteps}
                value={currentStep}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentStep(Number(e.target.value));
                }}
                className="w-full accent-blue-500 cursor-pointer h-1.5 bg-[#1e242d] rounded appearance-none"
              />
            </div>
          </section>

          {/* Card 2: Now State */}
          {primaryRun && (
            <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm">
              <h2 className="text-[15px] font-bold text-white tracking-tight mb-2">Now</h2>
              {(() => {
                if (currentStep === 0) {
                  return (
                    <p className="text-xs text-[#97a1b0] italic">
                      Press Play or Step + to process the first memory request.
                    </p>
                  );
                }
                const step = primaryRun.steps[currentStep - 1];
                if (!step) return null;
                const s = step.stats;

                return (
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          step.ok
                            ? 'bg-[#5fd39a]/20 text-[#5fd39a] border border-[#5fd39a]/30'
                            : 'bg-[#ff8a80]/20 text-[#ff8a80] border border-[#ff8a80]/30'
                        }`}
                      >
                        {step.ok ? (step.op.type === 'alloc' ? 'Placed' : 'Freed') : 'Refused'}
                      </span>
                      <span className="text-[#e6e9ee] font-medium">
                        Request {currentStep} of {totalSteps}:{' '}
                        {step.op.type === 'alloc'
                          ? `${step.op.pid} needs ${step.op.size} KB`
                          : `free ${step.op.pid}`}
                      </span>
                    </div>

                    <p className="text-[#97a1b0] leading-relaxed">
                      {step.note}
                    </p>

                    <div className="flex items-center gap-4 pt-1 text-[#97a1b0] font-mono text-[11px] flex-wrap">
                      <span>Free: <strong className="text-white">{s.freeTotal} KB</strong> in {s.holes} {s.holes === 1 ? 'piece' : 'pieces'}</span>
                      <span>Largest hole: <strong className="text-white">{s.largestHole} KB</strong></span>
                      <span>Internal waste: <strong className="text-white">{s.internal} KB</strong></span>
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {/* Card 3: Fragmentation Results and Memory Metrics (EXACTLY MATCHING SCREENSHOT 1 & 6!) */}
          {primaryRun && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white tracking-tight border-b-2 border-blue-500 pb-2 inline-block">
                Fragmentation results and memory metrics
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Main Results Card (col-span-8) */}
                <div className="lg:col-span-8 bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm space-y-5">
                  <h3 className="text-[15px] font-bold text-white tracking-tight m-0">Results</h3>

                  {/* 6 Metric summary cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    <div className="os-stat-card">
                      <span className="label">Placed</span>
                      <span className="value">{primaryRun.summary.placed}</span>
                    </div>
                    <div className="os-stat-card">
                      <span className="label">Refused</span>
                      <span className="value">{primaryRun.summary.refused}</span>
                    </div>
                    <div className="os-stat-card">
                      <span className="label">Internal fragmentation</span>
                      <span className="value">
                        {primaryRun.summary.internal} <span className="unit">KB</span>
                      </span>
                    </div>
                    <div className="os-stat-card">
                      <span className="label">External fragmentation</span>
                      <span className="value">
                        {primaryRun.summary.external} <span className="unit">KB</span>
                      </span>
                    </div>
                    <div className="os-stat-card">
                      <span className="label">Largest free hole</span>
                      <span className="value">
                        {primaryRun.summary.largestHole} <span className="unit">KB</span>
                      </span>
                    </div>
                    <div className="os-stat-card">
                      <span className="label">Memory in use</span>
                      <span className="value">{primaryRun.summary.utilization.toFixed(1)}%</span>
                    </div>
                  </div>

                  {/* Partitions / Blocks Table matching Screenshot 1 & 6 */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono border-collapse">
                      <thead>
                        <tr className="text-[#97a1b0] border-b border-[#262d38]">
                          <th className="pb-2 font-semibold font-sans">Address</th>
                          <th className="pb-2 font-semibold text-right">Size</th>
                          <th className="pb-2 font-semibold text-center">Holds</th>
                          <th className="pb-2 font-semibold text-right">Wasted</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#262d38]/50">
                        {currentBlocks.map((b: any, idx: number) => {
                          const waste = b.pid !== null && b.size > b.used ? b.size - b.used : 0;
                          const color = b.pid !== null ? pidColors.get(b.pid) : undefined;

                          return (
                            <tr key={idx} className="hover:bg-[#1e242d]/30">
                              <td className="py-2.5 text-[#e6e9ee]">
                                {b.start}–{b.start + b.size - 1}
                              </td>
                              <td className="py-2.5 text-right text-[#e6e9ee]">
                                {b.size} KB
                              </td>
                              <td className="py-2.5 text-center">
                                {b.pid === null ? (
                                  <span className="text-[#97a1b0] italic font-sans">free</span>
                                ) : (
                                  <span
                                    className="os-pill font-bold"
                                    style={{ background: color }}
                                  >
                                    {b.pid}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 text-right text-[#e6e9ee]">
                                {waste > 0 ? `${waste} KB` : '–'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Comparison table if comparing */}
                  {compare && runs.length >= 2 && (
                    <div className="pt-3 border-t border-[#262d38] space-y-3">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#97a1b0]">
                        Strategy Comparison: {runs[0].label} vs {runs[1].label}
                      </h4>
                      {(() => {
                        const cmp = compareMemoryRuns(runs[0], runs[1]);
                        return (
                          <div className="space-y-2">
                            <p className="text-xs text-blue-400 font-semibold">{cmp.verdict}</p>
                            <div className="overflow-x-auto">
                              <table className="w-full text-xs font-mono border-collapse">
                                <thead>
                                  <tr className="text-[#97a1b0] border-b border-[#262d38]">
                                    <th className="pb-2 text-left font-sans">Metric</th>
                                    <th className="pb-2 text-center font-sans">A: {runs[0].label}</th>
                                    <th className="pb-2 text-center font-sans">B: {runs[1].label}</th>
                                    <th className="pb-2 text-right font-sans">B − A</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#262d38]/50">
                                  {cmp.metrics.map((m: any) => (
                                    <tr key={m.key} className="hover:bg-[#1e242d]/30">
                                      <td className="py-2 text-[#e6e9ee] font-sans">{m.label}</td>
                                      <td className={`py-2 text-center ${m.winner === 0 ? 'text-[#5fd39a] font-bold' : ''}`}>
                                        {m.key === 'utilization' ? `${m.a.toFixed(1)}%` : m.a}
                                      </td>
                                      <td className={`py-2 text-center ${m.winner === 1 ? 'text-[#5fd39a] font-bold' : ''}`}>
                                        {m.key === 'utilization' ? `${m.b.toFixed(1)}%` : m.b}
                                      </td>
                                      <td className="py-2 text-right text-[#97a1b0]">
                                        {m.delta === 0 ? '0' : m.delta > 0 ? `+${m.delta}` : m.delta}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Right Side Card: RESULT METRICS (matching Screenshot 1 & 6!) */}
                <div className="lg:col-span-4 bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-[#2dd4bf] uppercase tracking-wider m-0">
                    RESULT METRICS
                  </h3>

                  <ul className="space-y-3.5 text-xs text-[#e6e9ee]">
                    <li className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#2dd4bf] shrink-0" />
                      <span className="font-medium">Placed and refused requests</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#2dd4bf] shrink-0" />
                      <span className="font-medium">Internal fragmentation</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#2dd4bf] shrink-0" />
                      <span className="font-medium">External fragmentation</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#2dd4bf] shrink-0" />
                      <span className="font-medium">Largest free memory block</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#2dd4bf] shrink-0" />
                      <span className="font-medium">Memory utilisation</span>
                    </li>
                  </ul>

                  <div className="pt-3 border-t border-[#262d38] text-[11px] text-[#97a1b0] leading-relaxed">
                    These five core metrics determine memory allocator efficiency, wasted space, and refusal susceptibility across fixed and dynamic partitioning models.
                  </div>
                </div>
              </div>

              {/* Bottom Card: WHY THESE METRICS MATTER (matching Screenshot 1 & 6!) */}
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-[#2dd4bf] uppercase tracking-wider">
                  WHY THESE METRICS MATTER
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-[#97a1b0] leading-relaxed">
                  <div className="bg-[#1e242d]/60 rounded-lg p-3.5 space-y-1">
                    <span className="text-white font-semibold block">Internal Fragmentation</span>
                    Memory allocated to a process that it does not use. Common in fixed partitions when partition size exceeds process request size.
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3.5 space-y-1">
                    <span className="text-white font-semibold block">External Fragmentation</span>
                    Free memory that exists in total but is divided into small non-contiguous holes, making it impossible to satisfy large incoming allocations.
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3.5 space-y-1">
                    <span className="text-white font-semibold block">Largest Free Hole</span>
                    The maximum single contiguous allocation that can be satisfied right now without running compaction or defragmentation routines.
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3.5 space-y-1">
                    <span className="text-white font-semibold block">Memory Utilisation (%)</span>
                    The proportion of physical memory currently storing active process data versus standing idle or lost to fragmentation.
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
