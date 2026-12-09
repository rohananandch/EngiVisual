import React, { useState, useEffect, useMemo, useRef } from 'react';
import { OSHeader } from '@/components/OSHeader';
import { simulatePaging, parseReferenceString, PAGING_ALGORITHMS } from '@/engine/paging.js';
import { MEMORY_PRESETS } from '@/engine/presets.js';
import { randomReferenceString } from '@/engine/workload.js';

export const PageReplacementPage: React.FC = () => {
  // Matches Screenshot 3 & 4 textbook example
  const [refInput, setRefInput] = useState<string>(
    '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1'
  );
  const [framesA, setFramesA] = useState<number>(3);
  const [algoA, setAlgoA] = useState<string>('fifo');

  const [compare, setCompare] = useState<boolean>(false);
  const [framesB, setFramesB] = useState<number>(4);
  const [algoB, setAlgoB] = useState<string>('fifo');

  const [showAll, setShowAll] = useState<boolean>(false);
  const [seedInput, setSeedInput] = useState<string>('28391');

  const [currentStep, setCurrentStep] = useState<number>(20); // Default to 20 to match screenshot ref 20/20
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(2); // Default 2 refs/s matching screenshot

  const scrollRef = useRef<HTMLDivElement>(null);

  // Parse reference string
  const parsedRefs = useMemo(() => {
    try {
      return parseReferenceString(refInput);
    } catch {
      return [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
    }
  }, [refInput]);

  const totalSteps = parsedRefs.length;

  // Compute runs
  const runs = useMemo(() => {
    try {
      if (showAll) {
        return Object.keys(PAGING_ALGORITHMS).map((k) =>
          simulatePaging(parsedRefs, framesA, k as any)
        );
      }
      const runA = simulatePaging(parsedRefs, framesA, algoA as any);
      if (!compare) return [runA];
      const runB = simulatePaging(parsedRefs, framesB, algoB as any);
      return [runA, runB];
    } catch {
      return [];
    }
  }, [parsedRefs, framesA, algoA, framesB, algoB, compare, showAll]);

  const primaryRun = runs[0] ?? null;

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
    const p = MEMORY_PRESETS.find((x: any) => x.id === presetId);
    if (!p) return;
    if (p.refs) setRefInput(p.refs.join(', '));
    if (p.frames) setFramesA(p.frames);
    if (p.algorithm) setAlgoA(p.algorithm);
    if (p.compare) {
      setCompare(true);
      setShowAll(false);
      if (p.versus?.frames) setFramesB(p.versus.frames);
      if (p.versus?.algorithm) setAlgoB(p.versus.algorithm);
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
    const refs = randomReferenceString({ seed, length: 20, pages: 8 } as any);
    setRefInput(refs.join(', '));
    setCurrentStep(0);
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] flex flex-col font-sans">
      <OSHeader currentTab="paging" />

      <main className="max-w-[1440px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ================= LEFT COLUMN: Page Replacement Config ================= */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-4 text-[14px]">
            {/* Header with Preset */}
            <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#262d38]">
              <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Page replacement</h2>
              <select
                onChange={(e) => e.target.value && handleLoadPreset(e.target.value)}
                defaultValue="textbook"
                className="bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1 text-xs text-[#e6e9ee] max-w-[190px] truncate focus:outline-none focus:border-[#6f9bff]"
              >
                <option value="" disabled>Load an example...</option>
                {MEMORY_PRESETS.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Reference string textarea */}
            <div className="space-y-1.5 mb-3">
              <label className="text-xs text-[#97a1b0] block font-medium">
                Reference string <span className="text-[11px] opacity-75">(page numbers, separated by commas or spaces)</span>
              </label>
              <textarea
                rows={3}
                value={refInput}
                onChange={(e) => {
                  setRefInput(e.target.value);
                  setCurrentStep(0);
                }}
                className="w-full bg-[#161b22] border border-[#262d38] rounded-md p-2.5 font-mono text-xs text-[#e6e9ee] leading-relaxed resize-y focus:outline-none focus:border-[#6f9bff]"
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

            {/* Frames & Algorithm Selection */}
            <div className="pt-3 border-t border-[#262d38] space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="text-xs text-[#97a1b0] block mb-1 font-medium">Frames</label>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={framesA}
                    onChange={(e) => {
                      setFramesA(Math.max(1, Number(e.target.value)));
                      setCurrentStep(0);
                    }}
                    className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs font-mono text-center focus:outline-none focus:border-[#6f9bff]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-[#97a1b0] block mb-1 font-medium">Algorithm</label>
                  <select
                    value={algoA}
                    onChange={(e) => {
                      setAlgoA(e.target.value);
                      setCurrentStep(0);
                    }}
                    className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                  >
                    {Object.values(PAGING_ALGORITHMS).map((a: any) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-[#97a1b0] leading-relaxed">
                {(PAGING_ALGORITHMS as any)[algoA]?.hint}
              </p>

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
                    <span>Compare with a second setup</span>
                  </label>
                )}
              </div>

              {/* Setup B when comparing */}
              {compare && !showAll && (
                <div className="pt-3 border-t border-[#262d38] space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <label className="text-xs text-[#97a1b0] block mb-1 font-medium">Frames B</label>
                      <input
                        type="number"
                        min={1}
                        max={16}
                        value={framesB}
                        onChange={(e) => setFramesB(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs font-mono text-center focus:outline-none focus:border-[#6f9bff]"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs text-[#97a1b0] block mb-1 font-medium">Algorithm B</label>
                      <select
                        value={algoB}
                        onChange={(e) => setAlgoB(e.target.value)}
                        className="w-full bg-[#161b22] border border-[#262d38] rounded-md px-2.5 py-1.5 text-xs text-[#e6e9ee] focus:outline-none focus:border-[#6f9bff]"
                      >
                        {Object.values(PAGING_ALGORITHMS).map((a: any) => (
                          <option key={a.id} value={a.id}>{a.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#97a1b0] leading-relaxed">
                    {(PAGING_ALGORITHMS as any)[algoB]?.hint}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ================= RIGHT COLUMN: Page Frames, Now, Results ================= */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Card 1: Page Frames Grid (EXACTLY matching Screenshot 3 & 4) */}
          <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Page frames</h2>
              <span className="font-mono text-sm font-semibold text-[#6f9bff]">
                ref {currentStep} / {totalSteps}
              </span>
            </div>

            {/* Table Scroll Area */}
            <div ref={scrollRef} className="os-frames-scroll">
              {runs.map((run: any, rIdx: number) => {
                const laneLetter = 'AB'[rIdx] ?? String(rIdx + 1);
                const frameRows = Array.from({ length: run.frames }, (_, f) => f);

                return (
                  <div key={rIdx} className="space-y-2 mb-4">
                    {(compare || showAll) && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#e6e9ee]">
                        <span className={`os-lane-tag ${rIdx === 0 ? 'a' : 'b'}`}>{laneLetter}</span>
                        <span>{run.label} ({run.frames} frames)</span>
                      </div>
                    )}

                    <table className="os-frames-table select-none">
                      <tbody>
                        {/* 1. Reference String Row */}
                        <tr className="ref-row">
                          <th className="lbl">Reference</th>
                          {run.steps.map((s: any, idx: number) => {
                            const isCurrent = idx === currentStep - 1;
                            const isFuture = idx >= currentStep;
                            return (
                              <td
                                key={idx}
                                className={`${isCurrent ? 'current-col' : ''} ${isFuture ? 'future-col' : ''}`}
                              >
                                {s.page}
                              </td>
                            );
                          })}
                        </tr>

                        {/* 2. Frames Rows */}
                        {frameRows.map((fIdx) => (
                          <tr key={fIdx}>
                            <th className="lbl">Frame {fIdx + 1}</th>
                            {run.steps.map((s: any, idx: number) => {
                              const isCurrent = idx === currentStep - 1;
                              const isFuture = idx >= currentStep;
                              const pageInSlot = s.frames[fIdx];
                              const isEvictedHere = !s.hit && s.slot === fIdx && s.evicted !== null;
                              const isLoadedHere = !s.hit && s.slot === fIdx;
                              const isTouchedHere = s.hit && s.slot === fIdx;

                              let cellClass = 'cell';
                              if (!isFuture) {
                                if (isLoadedHere) cellClass += ' loaded';
                                else if (isTouchedHere) cellClass += ' touched';
                              }

                              return (
                                <td
                                  key={idx}
                                  className={`${cellClass} ${isCurrent ? 'current-col' : ''} ${isFuture ? 'future-col' : ''}`}
                                >
                                  {!isFuture && pageInSlot !== null && (
                                    <>
                                      <span className="pg">{pageInSlot}</span>
                                      {isEvictedHere && (
                                        <sup className="ev">−{s.evicted.page}</sup>
                                      )}
                                    </>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}

                        {/* 3. Result Row (F for Fault, H for Hit) */}
                        <tr className="res-row">
                          <th className="lbl">Result</th>
                          {run.steps.map((s: any, idx: number) => {
                            const isCurrent = idx === currentStep - 1;
                            const isFuture = idx >= currentStep;
                            return (
                              <td
                                key={idx}
                                className={`${isCurrent ? 'current-col' : ''} ${isFuture ? 'future-col' : ''}`}
                              >
                                {!isFuture && (
                                  <span className={`font-bold ${s.hit ? 'hit' : 'fault'}`}>
                                    {s.hit ? 'H' : 'F'}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>

            {/* Legend below matching Screenshot 3 & 4 */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#97a1b0] pt-2 mb-3">
              <span className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-[#ff8a80] px-1.5 py-0.5 rounded border border-[#262d38] bg-[#1e242d]">F</span>
                <span>page fault</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-[#5fd39a] px-1.5 py-0.5 rounded border border-[#262d38] bg-[#1e242d]">H</span>
                <span>hit</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-[#ff8a80] px-1.5 py-0.5 rounded border border-[#262d38] bg-[#1e242d]">−7</span>
                <span>page 7 evicted</span>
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
                  <span className="font-mono text-xs min-w-[50px]">{speed} refs/s</span>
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

          {/* Card 2: Now State (matching Screenshot 3 & 4) */}
          {primaryRun && (
            <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm">
              <h2 className="text-[15px] font-bold text-white tracking-tight mb-2">Now</h2>
              {(() => {
                if (currentStep === 0) {
                  return (
                    <p className="text-xs text-[#97a1b0] italic">
                      Press Play or Step + to process the first reference.
                    </p>
                  );
                }
                const step = primaryRun.steps[currentStep - 1];
                if (!step) return null;

                const hit = step.hit;
                const faultsSoFar = step.faultsSoFar;
                const hitsSoFar = currentStep - faultsSoFar;
                const faultRate = ((faultsSoFar / currentStep) * 100).toFixed(1);

                return (
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          hit
                            ? 'bg-[#5fd39a]/20 text-[#5fd39a] border border-[#5fd39a]/30'
                            : 'bg-[#ff8a80]/20 text-[#ff8a80] border border-[#ff8a80]/30'
                        }`}
                      >
                        {hit ? 'HIT' : 'PAGE FAULT'}
                      </span>
                      <span className="text-[#e6e9ee] font-medium">
                        Reference {currentStep} of {totalSteps}: Page {step.page}
                      </span>
                    </div>

                    <p className="text-[#97a1b0] leading-relaxed">
                      {hit
                        ? `Page ${step.page} is already loaded in Frame ${step.slot + 1}. No eviction necessary.`
                        : step.evicted
                        ? `Page ${step.page} is not in memory. All frames occupied; evicted page ${step.evicted.page} from Frame ${step.slot + 1} and loaded page ${step.page}.`
                        : `Page ${step.page} is not in memory. Placed into empty Frame ${step.slot + 1}.`}
                    </p>

                    <div className="flex items-center gap-5 pt-1 text-[#97a1b0] font-mono text-[11px]">
                      <span>Faults: <strong className="text-white">{faultsSoFar}</strong></span>
                      <span>Hits: <strong className="text-white">{hitsSoFar}</strong></span>
                      <span>Fault Rate: <strong className="text-white">{faultRate}%</strong></span>
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {/* Card 3: Results & Metrics */}
          {primaryRun && (
            <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#262d38]">
                <h2 className="text-[15px] font-bold text-white tracking-tight m-0">Results</h2>
                <span className="text-xs text-[#97a1b0]">
                  {primaryRun.label} ({primaryRun.frames} frames)
                </span>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="os-stat-card">
                  <span className="label">Total Faults</span>
                  <span className="value text-[#ff8a80]">{primaryRun.faults}</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Total Hits</span>
                  <span className="value text-[#5fd39a]">{primaryRun.hits}</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Fault Rate</span>
                  <span className="value">{(primaryRun.faultRate * 100).toFixed(1)}%</span>
                </div>
                <div className="os-stat-card">
                  <span className="label">Hit Rate</span>
                  <span className="value">{(primaryRun.hitRate * 100).toFixed(1)}%</span>
                </div>
              </div>

              {/* Comparison table if comparing */}
              {compare && runs.length >= 2 && (
                <div className="pt-3 border-t border-[#262d38] space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#97a1b0]">
                    Side-by-Side Comparison
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono border-collapse">
                      <thead>
                        <tr className="text-[#97a1b0] border-b border-[#262d38]">
                          <th className="pb-2 text-left font-sans font-semibold">Metric</th>
                          <th className="pb-2 text-center font-sans font-semibold">
                            <span className="os-lane-tag a mr-1">A</span> {runs[0].label} ({runs[0].frames}f)
                          </th>
                          <th className="pb-2 text-center font-sans font-semibold">
                            <span className="os-lane-tag b mr-1">B</span> {runs[1].label} ({runs[1].frames}f)
                          </th>
                          <th className="pb-2 text-right font-sans font-semibold">Difference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#262d38]/50">
                        <tr className="hover:bg-[#1e242d]/30">
                          <td className="py-2 text-[#e6e9ee] font-sans">Page Faults</td>
                          <td className={`py-2 text-center ${runs[0].faults <= runs[1].faults ? 'text-[#5fd39a] font-bold' : ''}`}>
                            {runs[0].faults}
                          </td>
                          <td className={`py-2 text-center ${runs[1].faults <= runs[0].faults ? 'text-[#5fd39a] font-bold' : ''}`}>
                            {runs[1].faults}
                          </td>
                          <td className="py-2 text-right text-[#97a1b0]">
                            {runs[1].faults - runs[0].faults > 0 ? `+${runs[1].faults - runs[0].faults}` : runs[1].faults - runs[0].faults}
                          </td>
                        </tr>
                        <tr className="hover:bg-[#1e242d]/30">
                          <td className="py-2 text-[#e6e9ee] font-sans">Fault Rate</td>
                          <td className={`py-2 text-center ${runs[0].faultRate <= runs[1].faultRate ? 'text-[#5fd39a] font-bold' : ''}`}>
                            {(runs[0].faultRate * 100).toFixed(1)}%
                          </td>
                          <td className={`py-2 text-center ${runs[1].faultRate <= runs[0].faultRate ? 'text-[#5fd39a] font-bold' : ''}`}>
                            {(runs[1].faultRate * 100).toFixed(1)}%
                          </td>
                          <td className="py-2 text-right text-[#97a1b0]">
                            {((runs[1].faultRate - runs[0].faultRate) * 100).toFixed(1)}%
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Belady Anomaly Detection Warning */}
                  {runs[0].algorithm === 'fifo' && runs[1].algorithm === 'fifo' && runs[1].frames > runs[0].frames && runs[1].faults > runs[0].faults && (
                    <div className="bg-amber-950/30 border border-amber-600/50 rounded-lg p-3 text-xs text-amber-200">
                      <strong>Belady's Anomaly Detected!</strong> More physical frames ({runs[1].frames} vs {runs[0].frames}) resulted in MORE page faults ({runs[1].faults} vs {runs[0].faults}) under FIFO!
                    </div>
                  )}
                </div>
              )}

              {/* WHY IT MATTERS Education Section */}
              <div className="pt-3 border-t border-[#262d38] space-y-2">
                <h3 className="text-xs font-bold text-[#2dd4bf] uppercase tracking-wider">
                  WHY THESE METRICS MATTER
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-[#97a1b0] leading-relaxed">
                  <div className="bg-[#1e242d]/60 rounded-lg p-3">
                    <span className="text-white font-semibold block mb-1">Page Fault Cost</span>
                    Accessing RAM takes ~100 nanoseconds; handling a page fault by reading from SSD takes ~10 milliseconds (100,000x slower).
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3">
                    <span className="text-white font-semibold block mb-1">Belady's Anomaly</span>
                    FIFO can perform worse with more frames because it does not observe temporal locality. Stack algorithms like LRU never suffer from Belady's anomaly.
                  </div>
                  <div className="bg-[#1e242d]/60 rounded-lg p-3">
                    <span className="text-white font-semibold block mb-1">Optimal (MIN) Benchmark</span>
                    Optimal replacement looks into the future to establish the theoretical minimum fault count for comparison against implementable heuristics.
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
