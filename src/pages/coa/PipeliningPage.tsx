import React, { useState } from 'react';

// Pipelining & Cache Mapping visualizer
type COATab = 'pipelining' | 'cache';

// ─── PIPELINING ───────────────────────────────────────────────────────────
type HazardType = 'none' | 'data' | 'structural' | 'control';
interface PipelineStage { name: string; short: string; color: string; }
const STAGES: PipelineStage[] = [
  { name: 'IF', short: 'IF', color: '#3b82f6' },
  { name: 'ID', short: 'ID', color: '#8b5cf6' },
  { name: 'EX', short: 'EX', color: '#f59e0b' },
  { name: 'MEM', short: 'MEM', color: '#10b981' },
  { name: 'WB', short: 'WB', color: '#ef4444' },
];

interface Instruction { name: string; hazard: HazardType; }

function computePipelineSchedule(instructions: Instruction[], forwardingEnabled: boolean) {
  let maxCycles = instructions.length + STAGES.length - 1 + 6; // extra for stalls
  const starts: number[] = [];

  instructions.forEach((inst, i) => {
    let start = i; // ideally pipelined
    // Stalls for data hazards without forwarding
    if (i > 0 && inst.hazard === 'data' && !forwardingEnabled) {
      start = starts[i - 1] + 2; // 2-cycle stall
    } else if (i > 0 && inst.hazard === 'control') {
      start = starts[i - 1] + 3; // 3-cycle branch penalty
    } else if (i > 0) {
      start = Math.max(i, starts[i - 1] + 1);
    }
    starts.push(start);
    maxCycles = Math.max(maxCycles, start + STAGES.length);
  });

  const slots: (string | null)[][] = Array.from({ length: maxCycles }, () => Array(instructions.length).fill(null));
  instructions.forEach((_inst, i) => {
    STAGES.forEach((s, si) => {
      const c = starts[i] + si;
      if (c < maxCycles) slots[c][i] = s.short;
    });
  });

  const rows2 = instructions.map((inst, i) => ({
    inst: inst.name,
    slots: slots.map((col) => col[i] as string | null),
  }));

  return { rows: rows2, maxCycles, starts };
}

// ─── CACHE MAPPING ────────────────────────────────────────────────────────
type CacheType = 'direct' | 'set-assoc' | 'fully-assoc';

interface CacheAccess { address: number; hit: boolean; set: number; tag: number; block: number; way?: number; }

function runCacheSimulation(addresses: number[], cacheSize: number, blockSize: number, sets: number): CacheAccess[] {
  const cacheLines: { tag: number; valid: boolean }[][] = Array.from({ length: sets }, () =>
    Array.from({ length: cacheSize / blockSize / sets }, () => ({ tag: -1, valid: false }))
  );
  const lruCounters: number[][] = Array.from({ length: sets }, () => Array.from({ length: cacheSize / blockSize / sets }, (_, j) => j));

  return addresses.map((address) => {
    const numBlocks = cacheSize / blockSize;
    const ways = numBlocks / sets;
    const blockNum = Math.floor(address / blockSize);
    const setIdx = blockNum % sets;
    const tag = Math.floor(blockNum / sets);
    const setLines = cacheLines[setIdx];
    let hit = false;
    let wayHit = -1;

    for (let w = 0; w < ways; w++) {
      if (setLines[w].valid && setLines[w].tag === tag) {
        hit = true;
        wayHit = w;
        break;
      }
    }

    if (!hit) {
      // Evict LRU (smallest counter)
      let lruWay = 0;
      for (let w = 1; w < ways; w++) {
        if (lruCounters[setIdx][w] < lruCounters[setIdx][lruWay]) lruWay = w;
      }
      setLines[lruWay] = { tag, valid: true };
      wayHit = lruWay;
    }

    // Update LRU
    const curCount = lruCounters[setIdx][wayHit];
    lruCounters[setIdx] = lruCounters[setIdx].map((c, w) => w === wayHit ? ways - 1 : c > curCount ? c - 1 : c);

    return { address, hit, set: setIdx, tag, block: blockNum, way: wayHit };
  });
}

export const PipeliningPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<COATab>('pipelining');

  // Pipelining state
  const [instructions, setInstructions] = useState<Instruction[]>([
    { name: 'ADD R1, R2, R3', hazard: 'none' },
    { name: 'SUB R4, R1, R5', hazard: 'data' },
    { name: 'MUL R6, R4, R2', hazard: 'data' },
    { name: 'BEQ R1, R0, loop', hazard: 'control' },
    { name: 'LW R7, 0(R8)', hazard: 'none' },
  ]);
  const [forwarding, setForwarding] = useState(false);
  const [pipeResult, setPipeResult] = useState<ReturnType<typeof computePipelineSchedule> | null>(null);

  // Cache state
  const [cacheType, setCacheType] = useState<CacheType>('direct');
  const [cacheSize, setCacheSize] = useState(16); // blocks
  const [blockSize, setBlockSize] = useState(4); // bytes
  const [sets, setSets] = useState(4);
  const [addressInput, setAddressInput] = useState('0 4 8 16 4 0 20 8 4 0');
  const [cacheResult, setCacheResult] = useState<CacheAccess[] | null>(null);

  const runPipeline = () => {
    setPipeResult(computePipelineSchedule(instructions, forwarding));
  };

  const runCache = () => {
    const addresses = addressInput.split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
    const effectiveSets = cacheType === 'direct' ? cacheSize : cacheType === 'fully-assoc' ? 1 : sets;
    setCacheResult(runCacheSimulation(addresses, cacheSize * blockSize, blockSize, effectiveSets));
  };

  const addInst = () => setInstructions((prev) => [...prev, { name: `INST ${prev.length + 1}`, hazard: 'none' }]);
  const updateInst = (i: number, field: 'name' | 'hazard', val: string) => {
    setInstructions((prev) => prev.map((inst, j) => j === i ? { ...inst, [field]: val } : inst));
    setPipeResult(null);
  };

  const hazardColors: Record<HazardType, string> = { none: '#10b981', data: '#f59e0b', structural: '#ef4444', control: '#8b5cf6' };
  const stageColorMap: Record<string, string> = { IF: '#3b82f6', ID: '#8b5cf6', EX: '#f59e0b', MEM: '#10b981', WB: '#ef4444' };

  const hits = cacheResult?.filter((a) => a.hit).length ?? 0;
  const misses = (cacheResult?.length ?? 0) - hits;
  const hitRate = cacheResult ? ((hits / cacheResult.length) * 100).toFixed(1) : '0';

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ COA / Pipelining & Cache Mapping</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Pipelining & Cache Mapping</h1>
            <p className="text-sm text-[#94a3b8] mt-1">Visualize instruction pipeline execution, hazards, stalls, and cache (direct, set-associative, fully-associative) mapping.</p>
          </div>
          <nav className="flex gap-1 bg-[#161b22] border border-[#262d38] rounded-xl p-1">
            {(['pipelining', 'cache'] as COATab[]).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${activeTab === tab ? 'bg-blue-600 text-white' : 'text-[#94a3b8] hover:text-white'}`}>
                {tab === 'pipelining' ? '⚙️ Pipelining' : '🗂️ Cache'}
              </button>
            ))}
          </nav>
        </div>

        {/* PIPELINING TAB */}
        {activeTab === 'pipelining' && (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
            <div className="space-y-4">
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Instructions</h2>
                {instructions.map((inst, i) => (
                  <div key={i} className="space-y-1">
                    <input value={inst.name} onChange={(e) => updateInst(i, 'name', e.target.value)}
                      className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-blue-500" />
                    <select value={inst.hazard} onChange={(e) => updateInst(i, 'hazard', e.target.value)}
                      className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-2 py-1 text-xs text-white focus:outline-none">
                      <option value="none">No Hazard</option>
                      <option value="data">Data Hazard (RAW)</option>
                      <option value="structural">Structural Hazard</option>
                      <option value="control">Control Hazard</option>
                    </select>
                  </div>
                ))}
                <button onClick={addInst} className="w-full py-1 bg-[#1e293b] border border-[#262d38] text-white text-xs rounded hover:bg-[#334155]">+ Add Instruction</button>
              </div>

              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Options</h2>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={forwarding} onChange={(e) => { setForwarding(e.target.checked); setPipeResult(null); }}
                    className="w-4 h-4 accent-blue-500 cursor-pointer" />
                  <span className="text-xs text-[#94a3b8]">Enable Data Forwarding</span>
                </label>
                <button onClick={runPipeline} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">▶ Run Pipeline</button>
              </div>

              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2 text-xs">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Hazard Colors</h2>
                {Object.entries(hazardColors).map(([h, c]) => (
                  <div key={h} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded inline-block flex-shrink-0" style={{ background: c }} />
                    <span className="text-[#94a3b8] capitalize">{h === 'none' ? 'No Hazard' : h + ' Hazard'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-3 space-y-4">
              {pipeResult ? (
                <>
                  <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-4">
                    <h2 className="text-sm font-bold text-white">Pipeline Execution Diagram</h2>
                    <div className="overflow-x-auto">
                      <div className="inline-block min-w-full">
                        {/* Cycle header */}
                        <div className="flex items-center gap-0 mb-2 ml-40">
                          {Array.from({ length: pipeResult.maxCycles }, (_, i) => (
                            <div key={i} className="w-10 text-center text-[10px] text-[#94a3b8] flex-shrink-0">{i + 1}</div>
                          ))}
                        </div>
                        {pipeResult.rows.map((row, i) => (
                          <div key={i} className="flex items-center gap-0 mb-1">
                            <div className="w-40 text-xs text-[#94a3b8] font-mono truncate pr-2 flex-shrink-0 flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: hazardColors[instructions[i]?.hazard ?? 'none'] }} />
                              <span className="truncate">{row.inst}</span>
                            </div>
                            {row.slots.map((slot, ci) => (
                              <div key={ci} className="w-10 h-7 flex items-center justify-center rounded flex-shrink-0 mx-0.5"
                                style={{ background: slot ? stageColorMap[slot] : 'transparent' }}>
                                {slot && <span className="text-[9px] text-white font-bold">{slot}</span>}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 text-center">
                      <div className="text-2xl font-extrabold text-white">{pipeResult.maxCycles}</div>
                      <div className="text-xs text-[#94a3b8]">Total Cycles</div>
                    </div>
                    <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 text-center">
                      <div className="text-2xl font-extrabold text-blue-300">{instructions.length + STAGES.length - 1}</div>
                      <div className="text-xs text-[#94a3b8]">Ideal Cycles</div>
                    </div>
                    <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 text-center">
                      <div className="text-2xl font-extrabold text-amber-300">{pipeResult.maxCycles - (instructions.length + STAGES.length - 1)}</div>
                      <div className="text-xs text-[#94a3b8]">Stall Cycles</div>
                    </div>
                    <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 text-center">
                      <div className="text-2xl font-extrabold text-emerald-300">{(instructions.length / pipeResult.maxCycles * STAGES.length).toFixed(2)}</div>
                      <div className="text-xs text-[#94a3b8]">CPI (IPC inv.)</div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-16 flex flex-col items-center gap-4 text-center text-[#94a3b8]">
                  <div className="text-5xl">⚙️</div>
                  <p className="text-sm">Configure instructions and click <strong className="text-white">Run Pipeline</strong> to visualize execution.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CACHE TAB */}
        {activeTab === 'cache' && (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
            <div className="space-y-4">
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Cache Type</h2>
                {(['direct', 'set-assoc', 'fully-assoc'] as CacheType[]).map((t) => (
                  <button key={t} onClick={() => setCacheType(t)}
                    className={`w-full py-2 px-3 rounded text-xs font-semibold text-left ${cacheType === t ? 'bg-blue-600 text-white' : 'bg-[#0b0f17] border border-[#262d38] text-[#94a3b8] hover:text-white'}`}>
                    {t === 'direct' ? '→ Direct Mapped' : t === 'set-assoc' ? '⊞ Set Associative' : '⊞ Fully Associative'}
                  </button>
                ))}
              </div>

              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Configuration</h2>
                <div>
                  <label className="text-xs text-[#94a3b8] block mb-1">Cache Blocks</label>
                  <select value={cacheSize} onChange={(e) => setCacheSize(+e.target.value)}
                    className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none">
                    {[4, 8, 16, 32].map((s) => <option key={s} value={s}>{s} blocks</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#94a3b8] block mb-1">Block Size (bytes)</label>
                  <select value={blockSize} onChange={(e) => setBlockSize(+e.target.value)}
                    className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none">
                    {[4, 8, 16].map((s) => <option key={s} value={s}>{s} bytes</option>)}
                  </select>
                </div>
                {cacheType === 'set-assoc' && (
                  <div>
                    <label className="text-xs text-[#94a3b8] block mb-1">Number of Sets</label>
                    <select value={sets} onChange={(e) => setSets(+e.target.value)}
                      className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none">
                      {[2, 4, 8].map((s) => <option key={s} value={s}>{s} sets ({cacheSize / s}-way)</option>)}
                    </select>
                  </div>
                )}
                <div>
                  <label className="text-xs text-[#94a3b8] block mb-1">Memory Addresses</label>
                  <textarea value={addressInput} onChange={(e) => setAddressInput(e.target.value)} rows={3}
                    className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-blue-500 resize-none" />
                </div>
                <button onClick={runCache} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">▶ Simulate Cache</button>
              </div>

              {cacheResult && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-emerald-950/30 border border-emerald-500/60 rounded-xl p-3 text-center">
                    <div className="text-xl font-extrabold text-emerald-300">{hits}</div>
                    <div className="text-xs text-[#94a3b8]">Hits</div>
                  </div>
                  <div className="bg-rose-950/30 border border-rose-500/60 rounded-xl p-3 text-center">
                    <div className="text-xl font-extrabold text-rose-300">{misses}</div>
                    <div className="text-xs text-[#94a3b8]">Misses</div>
                  </div>
                  <div className="bg-blue-950/30 border border-blue-500/60 rounded-xl p-3 text-center col-span-2">
                    <div className="text-xl font-extrabold text-blue-300">{hitRate}%</div>
                    <div className="text-xs text-[#94a3b8]">Hit Rate</div>
                  </div>
                </div>
              )}
            </div>

            <div className="xl:col-span-3 space-y-4">
              {cacheResult ? (
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-4">
                  <h2 className="text-sm font-bold text-white">Cache Access Trace ({cacheType === 'direct' ? 'Direct Mapped' : cacheType === 'set-assoc' ? 'Set Associative' : 'Fully Associative'})</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono">
                      <thead>
                        <tr className="border-b border-[#262d38]">
                          <th className="text-left pb-2 text-[#94a3b8]">#</th>
                          <th className="text-center pb-2 text-[#94a3b8]">Address</th>
                          <th className="text-center pb-2 text-[#94a3b8]">Block</th>
                          <th className="text-center pb-2 text-[#94a3b8]">Set</th>
                          <th className="text-center pb-2 text-[#94a3b8]">Tag</th>
                          <th className="text-center pb-2 text-[#94a3b8]">Way</th>
                          <th className="text-center pb-2 text-[#94a3b8]">Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cacheResult.map((acc, i) => (
                          <tr key={i} className={`border-b border-[#262d38]/40 ${acc.hit ? 'bg-emerald-950/20' : 'bg-rose-950/10'}`}>
                            <td className="py-1.5 text-[#94a3b8]">{i + 1}</td>
                            <td className="py-1.5 text-center text-white">{acc.address}</td>
                            <td className="py-1.5 text-center text-[#94a3b8]">{acc.block}</td>
                            <td className="py-1.5 text-center text-blue-300">{acc.set}</td>
                            <td className="py-1.5 text-center text-purple-300">{acc.tag}</td>
                            <td className="py-1.5 text-center text-[#94a3b8]">{acc.way ?? '—'}</td>
                            <td className="py-1.5 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${acc.hit ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white'}`}>
                                {acc.hit ? 'HIT' : 'MISS'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-16 flex flex-col items-center gap-4 text-center text-[#94a3b8]">
                  <div className="text-5xl">🗂️</div>
                  <p className="text-sm">Configure cache parameters and click <strong className="text-white">Simulate Cache</strong>.</p>
                </div>
              )}

              {/* Cache structure explanation */}
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Address Bit Decomposition</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {[
                    { label: 'Block Offset Bits', value: Math.log2(blockSize), desc: `= log₂(${blockSize})` },
                    { label: 'Index / Set Bits', value: Math.log2(cacheType === 'direct' ? cacheSize : cacheType === 'fully-assoc' ? 1 : sets), desc: `= log₂(${cacheType === 'direct' ? cacheSize : cacheType === 'fully-assoc' ? 1 : sets} sets)` },
                    { label: 'Tag Bits', value: 32 - Math.log2(blockSize) - Math.log2(cacheType === 'direct' ? cacheSize : cacheType === 'fully-assoc' ? 1 : sets), desc: '= 32 − offset − index' },
                  ].map(({ label, value, desc }) => (
                    <div key={label} className="bg-[#0b0f17] rounded-lg p-3">
                      <div className="text-[#94a3b8]">{label}</div>
                      <div className="text-2xl font-extrabold text-white">{value}</div>
                      <div className="text-[#94a3b8]">{desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
