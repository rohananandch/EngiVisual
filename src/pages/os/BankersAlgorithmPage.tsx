import React, { useState, useCallback } from 'react';

interface Process {
  id: string;
  allocation: number[];
  max: number[];
  need?: number[];
}

const DEFAULT_AVAILABLE = [3, 3, 2];
const DEFAULT_PROCESSES: Process[] = [
  { id: 'P0', allocation: [0, 1, 0], max: [7, 5, 3] },
  { id: 'P1', allocation: [2, 0, 0], max: [3, 2, 2] },
  { id: 'P2', allocation: [3, 0, 2], max: [9, 0, 2] },
  { id: 'P3', allocation: [2, 1, 1], max: [2, 2, 2] },
  { id: 'P4', allocation: [0, 0, 2], max: [4, 3, 3] },
];
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#14b8a6'];

function runBankersAlgorithm(processes: Process[], available: number[]) {
  const procs = processes.map((p) => ({
    ...p,
    need: p.max.map((m, i) => Math.max(0, m - (p.allocation[i] ?? 0))),
  }));
  const work = [...available];
  const finished = new Array(procs.length).fill(false);
  const safeSeq: string[] = [];
  const steps: string[] = [];

  steps.push(`Initial Available: [${work.join(', ')}]`);

  let found = true;
  while (found && safeSeq.length < procs.length) {
    found = false;
    for (let i = 0; i < procs.length; i++) {
      if (!finished[i]) {
        const need = procs[i].need!;
        const canAllocate = need.every((n, j) => n <= work[j]);
        if (canAllocate) {
          steps.push(`✓ ${procs[i].id} → Need[${need.join(',')}] ≤ Available[${work.join(',')}]`);
          work.forEach((_, j) => { work[j] += procs[i].allocation[j]; });
          finished[i] = true;
          safeSeq.push(procs[i].id);
          steps.push(`  ${procs[i].id} done. Available → [${work.join(', ')}]`);
          found = true;
        }
      }
    }
  }

  const isSafe = safeSeq.length === procs.length;
  steps.push(isSafe
    ? `✅ Safe sequence: ${safeSeq.join(' → ')}`
    : `❌ UNSAFE STATE — Deadlock possible. No safe sequence.`);

  return { safeSequence: isSafe ? safeSeq : null, steps, isSafe, procs };
}

export const BankersAlgorithmPage: React.FC = () => {
  const [available, setAvailable] = useState([...DEFAULT_AVAILABLE]);
  const [processes, setProcesses] = useState<Process[]>([...DEFAULT_PROCESSES]);
  const [result, setResult] = useState<ReturnType<typeof runBankersAlgorithm> | null>(null);
  const labels = ['A', 'B', 'C'];

  const withNeed = processes.map((p) => ({
    ...p,
    need: p.max.map((m, i) => Math.max(0, m - (p.allocation[i] ?? 0))),
  }));

  const run = useCallback(() => {
    setResult(runBankersAlgorithm(processes, available));
  }, [processes, available]);

  const updateAllocation = (pi: number, ri: number, val: number) => {
    setProcesses((prev) => prev.map((p, i) => i === pi ? { ...p, allocation: p.allocation.map((a, j) => j === ri ? val : a) } : p));
    setResult(null);
  };
  const updateMax = (pi: number, ri: number, val: number) => {
    setProcesses((prev) => prev.map((p, i) => i === pi ? { ...p, max: p.max.map((m, j) => j === ri ? val : m) } : p));
    setResult(null);
  };
  const addProcess = () => {
    if (processes.length >= 8) return;
    setProcesses((prev) => [...prev, { id: `P${prev.length}`, allocation: [0, 0, 0], max: [0, 0, 0] }]);
    setResult(null);
  };
  const removeProcess = (idx: number) => {
    setProcesses((prev) => prev.filter((_, i) => i !== idx).map((p, i) => ({ ...p, id: `P${i}` })));
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      {/* Header */}
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">OS Visualizer</span>
        <nav className="flex gap-1">
          {['CPU scheduling', 'Paging', 'Fragmentation', "Banker's Algorithm"].map((tab) => (
            <a key={tab} href={tab === 'CPU scheduling' ? '/os/cpu-scheduling' : tab === 'Paging' ? '/os/page-replacement' : tab === 'Fragmentation' ? '/os/memory-allocation' : '#'}
              className={`px-4 py-2 rounded-t text-xs font-semibold ${tab === "Banker's Algorithm" ? 'text-blue-400 border-b-2 border-blue-400' : 'text-[#94a3b8] hover:text-white'}`}
            >{tab}</a>
          ))}
        </nav>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-6">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">Banker's Algorithm — Deadlock Avoidance</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Safe-state detection using Dijkstra's Banker's Algorithm. Configure allocation, max demand and available resources.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* LEFT: Setup */}
          <div className="xl:col-span-2 space-y-5">
            {/* Available */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Available Resources</h2>
              <div className="flex flex-wrap gap-4">
                {labels.map((lbl, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#94a3b8] w-4">{lbl}</span>
                    <input type="number" min={0} max={20} value={available[i]}
                      onChange={(e) => { const v = [...available]; v[i] = parseInt(e.target.value) || 0; setAvailable(v); setResult(null); }}
                      className="w-16 bg-[#0b0f17] border border-[#262d38] rounded px-2 py-1 text-sm text-white text-center focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Allocation & Maximum Demand</h2>
                <button onClick={addProcess} className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-md">+ Add Process</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#262d38]">
                      <th className="text-left pb-2 text-[#94a3b8] font-semibold pr-4">Process</th>
                      {labels.map((l) => <th key={`al-${l}`} className="text-center pb-2 text-blue-400 font-semibold px-2">Alloc {l}</th>)}
                      {labels.map((l) => <th key={`mx-${l}`} className="text-center pb-2 text-purple-400 font-semibold px-2">Max {l}</th>)}
                      {result && labels.map((l) => <th key={`nd-${l}`} className="text-center pb-2 text-amber-400 font-semibold px-2">Need {l}</th>)}
                      <th className="text-center pb-2 text-[#94a3b8] font-semibold">Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {withNeed.map((p, pi) => (
                      <tr key={p.id} className="border-b border-[#262d38]/50 hover:bg-[#0b0f17]">
                        <td className="py-2 pr-4">
                          <span className="inline-block px-2 py-0.5 rounded text-white font-bold text-xs" style={{ background: COLORS[pi % COLORS.length] }}>{p.id}</span>
                        </td>
                        {p.allocation.map((a, ri) => (
                          <td key={ri} className="py-1 px-2 text-center">
                            <input type="number" min={0} max={15} value={a}
                              onChange={(e) => updateAllocation(pi, ri, parseInt(e.target.value) || 0)}
                              className="w-12 bg-[#0b0f17] border border-[#262d38] rounded px-1 py-0.5 text-blue-300 text-center focus:outline-none focus:border-blue-500"
                            />
                          </td>
                        ))}
                        {p.max.map((m, ri) => (
                          <td key={ri} className="py-1 px-2 text-center">
                            <input type="number" min={0} max={15} value={m}
                              onChange={(e) => updateMax(pi, ri, parseInt(e.target.value) || 0)}
                              className="w-12 bg-[#0b0f17] border border-[#262d38] rounded px-1 py-0.5 text-purple-300 text-center focus:outline-none focus:border-purple-500"
                            />
                          </td>
                        ))}
                        {result && p.need!.map((n, ri) => (
                          <td key={ri} className="py-1 px-2 text-center text-amber-300 font-bold">{n}</td>
                        ))}
                        <td className="py-1 px-2 text-center">
                          <button onClick={() => removeProcess(pi)} className="text-red-400 hover:text-red-300 text-xs">✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button onClick={run} className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all">
                <span>▶</span> Run Banker's Algorithm
              </button>
            </div>
          </div>

          {/* RIGHT: Results */}
          <div className="space-y-5">
            {result ? (
              <>
                <div className={`rounded-xl border p-5 flex flex-col items-center gap-3 text-center ${result.isSafe ? 'bg-emerald-950/30 border-emerald-500/60' : 'bg-rose-950/30 border-rose-500/60'}`}>
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl ${result.isSafe ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                    {result.isSafe ? '✓' : '✕'}
                  </div>
                  <div>
                    <h3 className={`text-xl font-extrabold ${result.isSafe ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {result.isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
                    </h3>
                    <p className="text-xs text-[#94a3b8] mt-1">
                      {result.isSafe ? 'Resources can be allocated without deadlock.' : 'No safe sequence. Deadlock may occur.'}
                    </p>
                  </div>
                  {result.isSafe && result.safeSequence && (
                    <div className="flex flex-wrap gap-2 justify-center pt-1">
                      {result.safeSequence.map((pid, i) => (
                        <React.Fragment key={pid}>
                          <span className="px-3 py-1 rounded-full text-white text-xs font-bold" style={{ background: COLORS[processes.findIndex((p) => p.id === pid) % COLORS.length] }}>{pid}</span>
                          {i < result.safeSequence!.length - 1 && <span className="text-[#94a3b8] self-center">→</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Execution Trace</h3>
                  <div className="space-y-1.5 max-h-72 overflow-y-auto">
                    {result.steps.map((s, i) => (
                      <div key={i} className={`p-2 rounded text-xs font-mono border ${s.startsWith('✅') ? 'bg-emerald-950/30 border-emerald-700/40 text-emerald-300' : s.startsWith('❌') ? 'bg-rose-950/30 border-rose-700/40 text-rose-300' : s.startsWith('✓') ? 'bg-blue-950/30 border-blue-700/40 text-blue-300' : 'bg-[#0b0f17] border-[#262d38] text-[#94a3b8]'}`}>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-8 flex flex-col items-center gap-3 text-center text-[#94a3b8]">
                <div className="text-4xl">🏦</div>
                <p className="text-sm">Configure processes and click <strong className="text-white">Run Banker's Algorithm</strong> to check for safe state.</p>
              </div>
            )}

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2 text-xs text-[#94a3b8]">
              <h3 className="text-xs font-bold uppercase tracking-wider">How It Works</h3>
              <div className="space-y-1.5">
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">●</span> Need = Max − Allocation</div>
                <div className="flex items-start gap-2"><span className="text-emerald-400 mt-0.5">●</span> Safe if Need ≤ Available for some ordering</div>
                <div className="flex items-start gap-2"><span className="text-purple-400 mt-0.5">●</span> Release resources after process finishes</div>
                <div className="flex items-start gap-2"><span className="text-amber-400 mt-0.5">●</span> Safe sequence = deadlock-free execution order</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
