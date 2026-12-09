import React, { useState, useMemo } from 'react';

type MintermVal = 0 | 1 | 'X';

interface PrimeImplicant {
  mask: string;
  term: string;
  minterms: number[];
  color: string;
}

const GROUP_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ec4899', // pink
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#f97316', // orange
  '#14b8a6', // teal
];

function toBinary(n: number, bits: number): string {
  return n.toString(2).padStart(bits, '0');
}

function combineMinterms(a: string, b: string): string | null {
  if (a.length !== b.length) return null;
  let diffPos = -1;
  let result = '';
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      if (diffPos !== -1) return null;
      diffPos = i;
      result += '-';
    } else {
      result += a[i];
    }
  }
  return result;
}

function maskMatches(mask: string, bin: string): boolean {
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== '-' && mask[i] !== bin[i]) return false;
  }
  return true;
}

function maskToTerm(mask: string, vars: number, isPOS = false): string {
  const varNames = vars === 2 ? ['A', 'B'] : vars === 3 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];
  const parts: string[] = [];
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === '1') {
      parts.push(isPOS ? `${varNames[i]}'` : varNames[i]);
    } else if (mask[i] === '0') {
      parts.push(isPOS ? varNames[i] : `${varNames[i]}'`);
    }
  }
  if (parts.length === 0) return isPOS ? '0' : '1';
  return isPOS ? `(${parts.join(' + ')})` : parts.join('');
}

function quineMcCluskey(
  targetTerms: number[],
  dontCares: number[],
  vars: number,
  isPOS = false
): PrimeImplicant[] {
  if (targetTerms.length === 0) return [];
  const allNums = Array.from(new Set([...targetTerms, ...dontCares]));
  const totalCells = Math.pow(2, vars);

  if (allNums.length === totalCells && targetTerms.length > 0) {
    return [
      {
        mask: '-'.repeat(vars),
        term: isPOS ? '0' : '1',
        minterms: targetTerms,
        color: GROUP_COLORS[0],
      },
    ];
  }

  let current = allNums.map((n) => toBinary(n, vars));
  const primeSet = new Set<string>();

  while (current.length > 0) {
    const groups: string[][] = Array.from({ length: vars + 1 }, () => []);
    current.forEach((b) => {
      const ones = b.split('').filter((c) => c === '1').length;
      groups[ones].push(b);
    });

    const used = new Set<string>();
    const nextSet = new Set<string>();

    for (let i = 0; i < vars; i++) {
      for (const a of groups[i]) {
        for (const b of groups[i + 1]) {
          const merged = combineMinterms(a, b);
          if (merged) {
            used.add(a);
            used.add(b);
            nextSet.add(merged);
          }
        }
      }
    }

    for (const item of current) {
      if (!used.has(item)) primeSet.add(item);
    }

    current = Array.from(nextSet);
  }

  const allPIs = Array.from(primeSet).map((mask) => {
    const covered = targetTerms.filter((m) => maskMatches(mask, toBinary(m, vars)));
    return { mask, covered };
  }).filter((pi) => pi.covered.length > 0);

  // 1. Essential Prime Implicants
  const selectedMasks = new Set<string>();
  const uncovered = new Set<number>(targetTerms);

  for (const m of targetTerms) {
    const covering = allPIs.filter((pi) => pi.covered.includes(m));
    if (covering.length === 1) {
      selectedMasks.add(covering[0].mask);
      covering[0].covered.forEach((c) => uncovered.delete(c));
    }
  }

  // 2. Greedy cover for remaining uncovered targetTerms (largest cover first)
  while (uncovered.size > 0) {
    let bestPI = allPIs[0];
    let bestCount = -1;
    for (const pi of allPIs) {
      if (selectedMasks.has(pi.mask)) continue;
      const count = pi.covered.filter((c) => uncovered.has(c)).length;
      if (count > bestCount) {
        bestCount = count;
        bestPI = pi;
      }
    }
    if (bestCount <= 0) break;
    selectedMasks.add(bestPI.mask);
    bestPI.covered.forEach((c) => uncovered.delete(c));
  }

  return Array.from(selectedMasks).map((mask, idx) => ({
    mask,
    term: maskToTerm(mask, vars, isPOS),
    minterms: targetTerms.filter((m) => maskMatches(mask, toBinary(m, vars))),
    color: GROUP_COLORS[idx % GROUP_COLORS.length],
  }));
}

const KMAP4_ROWS = ['00', '01', '11', '10'];
const KMAP4_COLS = ['00', '01', '11', '10'];
const KMAP3_ROWS = ['0', '1'];
const KMAP3_COLS = ['00', '01', '11', '10'];
const KMAP2_ROWS = ['0', '1'];
const KMAP2_COLS = ['0', '1'];

function getCell(rowBits: string, colBits: string): number {
  return parseInt(rowBits + colBits, 2);
}

export const KMapPage: React.FC = () => {
  const [vars, setVars] = useState<2 | 3 | 4>(4);
  const [mode, setMode] = useState<'SOP' | 'POS'>('SOP');
  const [cells, setCells] = useState<Record<number, MintermVal>>(() => {
    const c: Record<number, MintermVal> = {};
    for (let i = 0; i < 16; i++) c[i] = 0;
    [0, 1, 2, 5, 8, 9, 10].forEach((m) => { c[m] = 1; });
    [7, 15].forEach((d) => { c[d] = 'X'; });
    return c;
  });
  const [mintermInput, setMintermInput] = useState('0, 1, 2, 5, 8, 9, 10');
  const [dcInput, setDcInput] = useState('7, 15');

  const totalCells = Math.pow(2, vars);
  const varLabels = vars === 2 ? ['A', 'B'] : vars === 3 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D'];

  const syncTextFromCells = (nextCells: Record<number, MintermVal>, limit: number) => {
    const m: number[] = [];
    const d: number[] = [];
    for (let i = 0; i < limit; i++) {
      if (nextCells[i] === 1) m.push(i);
      else if (nextCells[i] === 'X') d.push(i);
    }
    setMintermInput(m.join(', '));
    setDcInput(d.join(', '));
  };

  const cycleCell = (minterm: number) => {
    setCells((prev) => {
      const cur = prev[minterm];
      const nextVal: MintermVal = cur === 0 ? 1 : cur === 1 ? 'X' : 0;
      const updated = { ...prev, [minterm]: nextVal };
      syncTextFromCells(updated, totalCells);
      return updated;
    });
  };

  const applyFromInputs = (mStr: string, dStr: string) => {
    setMintermInput(mStr);
    setDcInput(dStr);
    const ms = new Set(mStr.split(/[\s,]+/).map(Number).filter((n) => !isNaN(n) && n >= 0 && n < totalCells));
    const ds = new Set(dStr.split(/[\s,]+/).map(Number).filter((n) => !isNaN(n) && n >= 0 && n < totalCells));
    const next: Record<number, MintermVal> = {};
    for (let i = 0; i < 16; i++) {
      if (i >= totalCells) next[i] = 0;
      else if (ms.has(i)) next[i] = 1;
      else if (ds.has(i)) next[i] = 'X';
      else next[i] = 0;
    }
    setCells(next);
  };

  const setAll = (val: MintermVal) => {
    const c: Record<number, MintermVal> = {};
    for (let i = 0; i < 16; i++) c[i] = i < totalCells ? val : 0;
    setCells(c);
    syncTextFromCells(c, totalCells);
  };

  const handleVarsChange = (n: 2 | 3 | 4) => {
    setVars(n);
    const limit = Math.pow(2, n);
    const c: Record<number, MintermVal> = {};
    for (let i = 0; i < 16; i++) c[i] = i < limit && cells[i] ? cells[i] : 0;
    setCells(c);
    syncTextFromCells(c, limit);
  };

  const minterms = useMemo(
    () => Array.from({ length: totalCells }, (_, i) => i).filter((i) => cells[i] === 1),
    [cells, totalCells]
  );
  const maxterms = useMemo(
    () => Array.from({ length: totalCells }, (_, i) => i).filter((i) => cells[i] === 0),
    [cells, totalCells]
  );
  const dontCares = useMemo(
    () => Array.from({ length: totalCells }, (_, i) => i).filter((i) => cells[i] === 'X'),
    [cells, totalCells]
  );

  // Live simplification!
  const groups = useMemo(() => {
    return mode === 'SOP'
      ? quineMcCluskey(minterms, dontCares, vars, false)
      : quineMcCluskey(maxterms, dontCares, vars, true);
  }, [minterms, maxterms, dontCares, vars, mode]);

  const expression = useMemo(() => {
    if (mode === 'SOP') {
      if (minterms.length === 0) return '0';
      if (groups.length === 0) return '0';
      return groups.map((g) => g.term).join(' + ');
    } else {
      if (maxterms.length === 0) return '1';
      if (groups.length === 0) return '1';
      return groups.map((g) => g.term).join(' · ');
    }
  }, [groups, mode, minterms.length, maxterms.length]);

  const renderGridCell = (minterm: number) => {
    const val = cells[minterm] ?? 0;
    const cellGroups = groups.filter((g) => g.minterms.includes(minterm));
    const primaryColor = cellGroups[0]?.color;

    return (
      <td key={minterm} className="p-1 text-center">
        <button
          onClick={() => cycleCell(minterm)}
          style={
            primaryColor
              ? { boxShadow: `inset 0 0 0 2px ${primaryColor}` }
              : undefined
          }
          className={`relative w-14 h-14 rounded-lg font-bold text-sm border border-[#262d38] transition-all cursor-pointer flex flex-col items-center justify-center ${
            val === 1
              ? 'bg-blue-600/30 hover:bg-blue-600/45 text-white'
              : val === 'X'
              ? 'bg-amber-600/30 hover:bg-amber-600/45 text-amber-200'
              : 'bg-[#0b0f17] hover:bg-[#1e293b] text-[#94a3b8]'
          }`}
        >
          <span className="text-[10px] opacity-60 font-normal leading-none mb-0.5">{minterm}</span>
          <span className="text-base leading-none">{val === 'X' ? 'X' : val}</span>
          {cellGroups.length > 0 && (
            <div className="flex gap-0.5 mt-1">
              {cellGroups.slice(0, 4).map((g, gi) => (
                <span
                  key={gi}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: g.color }}
                />
              ))}
            </div>
          )}
        </button>
      </td>
    );
  };

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-white">EngiVisual</span>
          <span className="text-[#94a3b8] text-sm">/ Digital Logic / K-Map Simplifier</span>
        </div>
        <a
          href="/digital-logic/logic-gates"
          className="text-xs px-3 py-1 rounded bg-[#0b0f17] border border-[#262d38] text-[#94a3b8] hover:text-white"
        >
          Logic Gates Simulator →
        </a>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Karnaugh Map (K-Map) Simplifier</h1>
            <p className="text-sm text-[#94a3b8] mt-1">
              Click cells to cycle 0 → 1 → X (don&apos;t care), or type minterms directly. Live Quine-McCluskey minimal SOP &amp; POS solver with prime implicant groupings.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#161b22] border border-[#262d38] rounded-lg p-1">
            {(['SOP', 'POS'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
                  mode === m ? 'bg-blue-600 text-white' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {m === 'SOP' ? 'SOP (Sum of Products)' : 'POS (Product of Sums)'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Variables</h2>
              <div className="flex gap-2">
                {([2, 3, 4] as const).map((n) => (
                  <button
                    key={n}
                    onClick={() => handleVarsChange(n)}
                    className={`flex-1 py-2 rounded text-sm font-bold cursor-pointer ${
                      vars === n
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#0b0f17] border border-[#262d38] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    {n} Vars
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#94a3b8]">Variables: {varLabels.join(', ')}</p>
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Direct Minterm Input</h2>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Minterms Σm (1s)</label>
                <input
                  type="text"
                  value={mintermInput}
                  onChange={(e) => applyFromInputs(e.target.value, dcInput)}
                  placeholder="0, 1, 2, 5, 8, 9, 10"
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Don&apos;t Cares d (X)</label>
                <input
                  type="text"
                  value={dcInput}
                  onChange={(e) => applyFromInputs(mintermInput, e.target.value)}
                  placeholder="7, 15"
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Quick Fill</h2>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setAll(1)} className="py-1.5 bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold rounded cursor-pointer">All 1s</button>
                <button onClick={() => setAll(0)} className="py-1.5 bg-[#1e293b] border border-[#262d38] text-white text-xs font-bold rounded cursor-pointer">All 0s</button>
                <button onClick={() => setAll('X')} className="py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-xs font-bold rounded cursor-pointer">All X</button>
                <button
                  onClick={() => {
                    const c: Record<number, MintermVal> = {};
                    for (let i = 0; i < 16; i++) {
                      c[i] = i < totalCells ? (Math.random() > 0.5 ? 1 : 0) : 0;
                    }
                    setCells(c);
                    syncTextFromCells(c, totalCells);
                  }}
                  className="py-1.5 bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold rounded cursor-pointer"
                >
                  Random
                </button>
              </div>
            </div>

            {/* Minimized Result */}
            <div className="bg-[#161b22] border border-blue-500/40 rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Minimized {mode} Expression
              </h2>
              <div className="p-3 bg-[#0b0f17] rounded-lg border border-blue-700/40">
                <p className="text-blue-200 font-mono text-base font-bold break-words m-0">
                  F({varLabels.join(',')}) = {expression}
                </p>
              </div>
              <div className="text-xs text-[#94a3b8] space-y-1 font-mono">
                <div>Σm({minterms.join(', ') || '∅'})</div>
                {dontCares.length > 0 && <div className="text-amber-300">d({dontCares.join(', ')})</div>}
                <div>Prime Implicants: {groups.length}</div>
              </div>
            </div>
          </div>

          {/* K-Map & Groupings */}
          <div className="xl:col-span-3 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* K-Map Grid */}
              <div className="lg:col-span-7 bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white">{vars}-Variable K-Map ({varLabels.join('')})</h2>
                  <span className="text-xs text-[#94a3b8]">Gray Code Order</span>
                </div>

                {vars === 4 && (
                  <div className="overflow-x-auto flex justify-center">
                    <table className="border-collapse text-xs font-mono">
                      <thead>
                        <tr>
                          <th className="w-16 text-[#94a3b8] text-right pr-3 pb-2">AB\CD</th>
                          {KMAP4_COLS.map((c) => <th key={c} className="w-16 text-center pb-2 text-amber-300">{c}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {KMAP4_ROWS.map((r) => (
                          <tr key={r}>
                            <td className="text-right pr-3 text-purple-300 font-bold">{r}</td>
                            {KMAP4_COLS.map((c) => renderGridCell(getCell(r, c)))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {vars === 3 && (
                  <div className="overflow-x-auto flex justify-center">
                    <table className="border-collapse text-xs font-mono">
                      <thead>
                        <tr>
                          <th className="w-14 text-[#94a3b8] text-right pr-3 pb-2">A\BC</th>
                          {KMAP3_COLS.map((c) => <th key={c} className="w-16 text-center pb-2 text-amber-300">{c}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {KMAP3_ROWS.map((r) => (
                          <tr key={r}>
                            <td className="text-right pr-3 text-purple-300 font-bold">{r}</td>
                            {KMAP3_COLS.map((c) => renderGridCell(getCell(r, c)))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {vars === 2 && (
                  <div className="overflow-x-auto flex justify-center">
                    <table className="border-collapse text-xs font-mono">
                      <thead>
                        <tr>
                          <th className="w-14 text-[#94a3b8] text-right pr-3 pb-2">A\B</th>
                          {KMAP2_COLS.map((c) => <th key={c} className="w-16 text-center pb-2 text-amber-300">{c}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {KMAP2_ROWS.map((r) => (
                          <tr key={r}>
                            <td className="text-right pr-3 text-purple-300 font-bold">{r}</td>
                            {KMAP2_COLS.map((c) => renderGridCell(getCell(r, c)))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <p className="text-xs text-[#94a3b8] text-center m-0">
                  Colored borders &amp; dots indicate Prime Implicant groups covering each cell.
                </p>
              </div>

              {/* Implicant Groups */}
              <div className="lg:col-span-5 bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Prime Implicant Groups ({mode})</h2>
                {groups.length === 0 ? (
                  <p className="text-xs text-[#94a3b8] py-4">
                    No {mode === 'SOP' ? '1s' : '0s'} selected to group.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                    {groups.map((g, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-[#0b0f17] border border-[#262d38] flex items-center justify-between gap-3"
                        style={{ borderLeftWidth: 4, borderLeftColor: g.color }}
                      >
                        <div>
                          <div className="font-mono font-bold text-sm text-white">{g.term}</div>
                          <div className="text-[11px] text-[#94a3b8] font-mono">
                            Mask: {g.mask} | Cells: {`{${g.minterms.join(', ')}}`}
                          </div>
                        </div>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                          style={{ background: g.color }}
                        >
                          Group {i + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Truth table */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-white">Truth Table</h2>
              <div className="overflow-x-auto max-h-[320px]">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#262d38]">
                      <th className="text-left pb-2 text-[#94a3b8]">Minterm</th>
                      {varLabels.map((v) => <th key={v} className="text-center pb-2 text-purple-300">{v}</th>)}
                      <th className="text-center pb-2 text-blue-300">F</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: totalCells }, (_, i) => {
                      const bits = toBinary(i, vars).split('');
                      const val = cells[i] ?? 0;
                      return (
                        <tr
                          key={i}
                          onClick={() => cycleCell(i)}
                          className={`border-b border-[#262d38]/40 cursor-pointer hover:bg-[#1e293b]/40 ${
                            val === 1 ? 'bg-blue-950/20' : val === 'X' ? 'bg-amber-950/20' : ''
                          }`}
                        >
                          <td className="py-1.5 text-[#94a3b8]">m{i}</td>
                          {bits.map((b, j) => <td key={j} className="py-1.5 text-center text-white">{b}</td>)}
                          <td className={`py-1.5 text-center font-bold ${val === 1 ? 'text-blue-300' : val === 'X' ? 'text-amber-300' : 'text-[#475569]'}`}>
                            {val}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
