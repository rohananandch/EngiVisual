import React, { useState } from 'react';

// Attribute Closure and FD Analysis
interface FunctionalDependency {
  lhs: string[];
  rhs: string[];
}

function parseAttributes(str: string): string[] {
  return str.toUpperCase().replace(/[,\s]+/g, '').split('').filter(Boolean);
}

function parseFDs(text: string): FunctionalDependency[] {
  const fds: FunctionalDependency[] = [];
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const parts = line.split(/->|→/).map((p) => p.trim());
    if (parts.length !== 2) continue;
    const lhs = parseAttributes(parts[0]);
    const rhs = parseAttributes(parts[1]);
    if (lhs.length > 0 && rhs.length > 0) fds.push({ lhs, rhs });
  }
  return fds;
}

function computeClosure(attrs: string[], fds: FunctionalDependency[]): { closure: Set<string>; steps: string[] } {
  const closure = new Set(attrs);
  const steps: string[] = [`Start: {${attrs.join(', ')}}`];
  let changed = true;
  while (changed) {
    changed = false;
    for (const fd of fds) {
      if (fd.lhs.every((a) => closure.has(a))) {
        const newAttrs = fd.rhs.filter((a) => !closure.has(a));
        if (newAttrs.length > 0) {
          newAttrs.forEach((a) => closure.add(a));
          steps.push(`Apply {${fd.lhs.join('')}} → {${fd.rhs.join('')}}: add {${newAttrs.join(', ')}}`);
          changed = true;
        }
      }
    }
  }
  steps.push(`Result: {${[...closure].sort().join(', ')}}`);
  return { closure, steps };
}

function findCandidateKeys(attrs: string[], fds: FunctionalDependency[]): string[][] {
  const keys: string[][] = [];

  function isSuperKey(subset: string[]): boolean {
    const { closure } = computeClosure(subset, fds);
    return attrs.every((a) => closure.has(a));
  }

  // Try all subsets
  const n = attrs.length;
  for (let mask = 1; mask < (1 << n); mask++) {
    const subset = attrs.filter((_, i) => mask & (1 << i));
    if (isSuperKey(subset)) {
      // Check minimality
      const isMinimal = !keys.some((k) => k.every((a) => subset.includes(a)));
      if (isMinimal) {
        // Verify no proper subset is a super key
        let minimal = true;
        for (let i = 0; i < subset.length; i++) {
          const reduced = subset.filter((_, j) => j !== i);
          if (isSuperKey(reduced)) { minimal = false; break; }
        }
        if (minimal) keys.push(subset);
      }
    }
  }
  return keys;
}

type NormalForm = '1NF' | '2NF' | '3NF' | 'BCNF';

function checkNormalForms(attrs: string[], fds: FunctionalDependency[], keys: string[][]): Record<NormalForm, { satisfied: boolean; reason: string }> {
  const keyAttrs = new Set(keys.flat());
  const primeAttrs = keyAttrs;
  const nonPrime = attrs.filter((a) => !primeAttrs.has(a));
  const result: Record<NormalForm, { satisfied: boolean; reason: string }> = {
    '1NF': { satisfied: true, reason: 'Assuming all attributes are atomic (1NF holds by definition in relational model).' },
    '2NF': { satisfied: true, reason: 'No partial dependencies on any candidate key.' },
    '3NF': { satisfied: true, reason: 'No transitive dependencies of non-prime attributes on any key.' },
    'BCNF': { satisfied: true, reason: 'Every non-trivial FD has a superkey on the left-hand side.' },
  };

  // Check BCNF: for every FD, LHS must be a superkey
  for (const fd of fds) {
    const { closure } = computeClosure(fd.lhs, fds);
    const isSuperKey = attrs.every((a) => closure.has(a));
    if (!isSuperKey) {
      result['BCNF'] = { satisfied: false, reason: `{${fd.lhs.join('')}} → {${fd.rhs.join('')}}: LHS is not a superkey. Violates BCNF.` };
      result['3NF'] = { satisfied: false, reason: `Partial FD {${fd.lhs.join('')}} → {${fd.rhs.join('')}} found. Check 3NF conditions.` };
    }
  }

  // Check 2NF: no partial dependency of non-prime on a candidate key
  for (const key of keys) {
    if (key.length <= 1) continue;
    for (let i = 0; i < key.length; i++) {
      const partial = [key[i]];
      const { closure } = computeClosure(partial, fds);
      const dependentNonPrime = nonPrime.filter((a) => closure.has(a));
      if (dependentNonPrime.length > 0) {
        result['2NF'] = { satisfied: false, reason: `Partial dependency: {${partial.join('')}} → {${dependentNonPrime.join(', ')}} (non-prime). Violates 2NF.` };
        result['3NF'] = { satisfied: false, reason: 'Violates 2NF (which is a prerequisite for 3NF).' };
        result['BCNF'] = { satisfied: false, reason: 'Violates 2NF (which is a prerequisite for BCNF).' };
      }
    }
  }

  return result;
}

const DEFAULT_ATTRS = 'A B C D E';
const DEFAULT_FDS = `AB → C\nC → D\nD → E\nE → B`;

export const AttributeClosurePage: React.FC = () => {
  const [attrsText, setAttrsText] = useState(DEFAULT_ATTRS);
  const [fdsText, setFdsText] = useState(DEFAULT_FDS);
  const [queryAttrs, setQueryAttrs] = useState('AB');
  const [result, setResult] = useState<{
    attrs: string[];
    fds: FunctionalDependency[];
    queryClosure: { closure: Set<string>; steps: string[] } | null;
    candidateKeys: string[][];
    normalForms: Record<NormalForm, { satisfied: boolean; reason: string }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyse = () => {
    const attrs = parseAttributes(attrsText);
    if (attrs.length === 0) { setError('Enter at least one attribute.'); return; }
    const fds = parseFDs(fdsText);
    if (fds.length === 0) { setError('Enter at least one functional dependency.'); return; }

    const query = parseAttributes(queryAttrs);
    const queryClosure = query.length > 0 ? computeClosure(query, fds) : null;
    const candidateKeys = findCandidateKeys(attrs, fds);
    const normalForms = checkNormalForms(attrs, fds, candidateKeys);

    setError(null);
    setResult({ attrs, fds, queryClosure, candidateKeys, normalForms });
  };

  const nfOrder: NormalForm[] = ['1NF', '2NF', '3NF', 'BCNF'];

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ DBMS / Attribute Closure & Normalization</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">Attribute Closure & FD Analysis</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Compute attribute closures, find candidate keys, and check normal forms (1NF, 2NF, 3NF, BCNF) from functional dependencies.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Input */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Relation Schema</h2>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Attributes (space or comma-separated)</label>
                <input type="text" value={attrsText} onChange={(e) => setAttrsText(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                  placeholder="A B C D E" />
              </div>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Functional Dependencies (one per line)</label>
                <textarea value={fdsText} onChange={(e) => setFdsText(e.target.value)} rows={6}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-blue-500 resize-none"
                  placeholder="AB → C&#10;C → D&#10;D → E" />
              </div>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Attribute Closure Query (X⁺)</label>
                <input type="text" value={queryAttrs} onChange={(e) => setQueryAttrs(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                  placeholder="AB" />
              </div>
              {error && <div className="p-2 bg-rose-950/40 border border-rose-700/40 rounded text-xs text-rose-300">{error}</div>}
              <button onClick={analyse} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">⚡ Analyse</button>
            </div>

            {/* How it works */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2 text-xs text-[#94a3b8]">
              <h2 className="text-xs font-bold uppercase tracking-wider">How It Works</h2>
              <div className="space-y-1.5">
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">1.</span> Start with the given attribute set X</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">2.</span> For each FD α → β, if α ⊆ X⁺, add β to X⁺</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">3.</span> Repeat until no new attributes added</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">4.</span> X is a superkey if X⁺ = all attributes</div>
                <div className="flex items-start gap-2"><span className="text-blue-400 mt-0.5">5.</span> X is a candidate key if X is a minimal superkey</div>
              </div>
            </div>
          </div>

          {/* Output */}
          <div className="xl:col-span-3 space-y-5">
            {result ? (
              <>
                {/* Closure Result */}
                {result.queryClosure && (
                  <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">Attribute Closure: ({queryAttrs.toUpperCase().replace(/\s/g, '')})⁺</h2>
                    <div className={`p-4 rounded-xl border flex items-center gap-4 ${result.attrs.every((a) => result.queryClosure!.closure.has(a)) ? 'bg-emerald-950/30 border-emerald-500/60' : 'bg-[#0b0f17] border-[#262d38]'}`}>
                      <div className="text-4xl font-mono font-black text-white">
                        {`{${[...result.queryClosure.closure].sort().join(', ')}}`}
                      </div>
                      {result.attrs.every((a) => result.queryClosure!.closure.has(a)) && (
                        <span className="px-2 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full">SUPERKEY ✓</span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {result.queryClosure.steps.map((s, i) => (
                        <div key={i} className={`text-xs font-mono px-3 py-1.5 rounded border ${i === result.queryClosure!.steps.length - 1 ? 'bg-blue-950/30 border-blue-700/40 text-blue-200' : 'bg-[#0b0f17] border-[#262d38] text-[#94a3b8]'}`}>{s}</div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Candidate Keys */}
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                  <h2 className="text-sm font-bold text-white">Candidate Keys</h2>
                  <div className="flex flex-wrap gap-2">
                    {result.candidateKeys.length > 0 ? result.candidateKeys.map((key, i) => (
                      <span key={i} className="px-3 py-1.5 bg-blue-950/40 border border-blue-700/40 text-blue-200 rounded-full text-sm font-mono font-bold">
                        {`{${key.join(', ')}}`}
                      </span>
                    )) : <span className="text-[#94a3b8] text-sm">No minimal candidate keys found (check attributes & FDs)</span>}
                  </div>
                  <p className="text-xs text-[#94a3b8]">Prime attributes: {`{${[...new Set(result.candidateKeys.flat())].sort().join(', ')}}`}</p>
                </div>

                {/* Normal Forms */}
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-4">
                  <h2 className="text-sm font-bold text-white">Normal Form Analysis</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {nfOrder.map((nf) => {
                      const { satisfied, reason } = result.normalForms[nf];
                      return (
                        <div key={nf} className={`rounded-xl border p-4 flex flex-col items-center gap-2 text-center ${satisfied ? 'bg-emerald-950/30 border-emerald-500/60' : 'bg-rose-950/30 border-rose-500/60'}`}>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${satisfied ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                            {satisfied ? '✓' : '✕'}
                          </div>
                          <h3 className={`text-lg font-extrabold ${satisfied ? 'text-emerald-300' : 'text-rose-300'}`}>{nf}</h3>
                          <p className="text-xs text-[#94a3b8] leading-tight">{reason}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* All Closures */}
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                  <h2 className="text-sm font-bold text-white">All Attribute Closures</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono">
                      <thead><tr className="border-b border-[#262d38]">
                        <th className="text-left pb-2 text-[#94a3b8]">Attribute Set X</th>
                        <th className="text-left pb-2 text-[#94a3b8]">X⁺ (Closure)</th>
                        <th className="text-center pb-2 text-[#94a3b8]">Superkey?</th>
                      </tr></thead>
                      <tbody>
                        {result.attrs.map((attr) => {
                          const { closure } = computeClosure([attr], result.fds);
                          const isSuperKey = result.attrs.every((a) => closure.has(a));
                          return (
                            <tr key={attr} className="border-b border-[#262d38]/40">
                              <td className="py-1.5 text-blue-300">{`{${attr}}`}</td>
                              <td className="py-1.5 text-white">{`{${[...closure].sort().join(', ')}}`}</td>
                              <td className="py-1.5 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isSuperKey ? 'bg-emerald-700 text-white' : 'text-[#475569]'}`}>{isSuperKey ? 'Yes' : '—'}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-16 flex flex-col items-center gap-4 text-center text-[#94a3b8]">
                <div className="text-5xl">🗄️</div>
                <p className="text-sm">Enter relation attributes and functional dependencies, then click <strong className="text-white">Analyse</strong>.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
