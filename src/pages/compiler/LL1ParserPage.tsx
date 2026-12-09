import React, { useState } from 'react';

// LL(1) parser generator
interface Grammar {
  rules: { nonTerminal: string; production: string[] }[];
  startSymbol: string;
}

type FirstFollow = Record<string, Set<string>>;
type ParseTable = Record<string, Record<string, string>>;

function tokenizeProduction(prod: string): string[] {
  if (prod === 'ε' || prod === 'eps' || prod === '') return ['ε'];
  return prod.trim().split(/\s+/);
}

function computeFirst(grammar: Grammar, terminals: Set<string>): FirstFollow {
  const first: FirstFollow = {};
  const nts = new Set(grammar.rules.map((r) => r.nonTerminal));

  // Init
  nts.forEach((nt) => { first[nt] = new Set(); });
  terminals.forEach((t) => { first[t] = new Set([t]); });
  first['ε'] = new Set(['ε']);

  let changed = true;
  while (changed) {
    changed = false;
    for (const rule of grammar.rules) {
      const { nonTerminal: nt, production } = rule;
      for (const prod of production) {
        const tokens = tokenizeProduction(prod);
        let allNullable = true;
        for (const token of tokens) {
          const tokenFirst = first[token] ?? new Set([token]);
          for (const sym of tokenFirst) {
            if (sym !== 'ε' && !first[nt].has(sym)) { first[nt].add(sym); changed = true; }
          }
          if (!tokenFirst.has('ε')) { allNullable = false; break; }
        }
        if (allNullable && !first[nt].has('ε')) { first[nt].add('ε'); changed = true; }
      }
    }
  }
  return first;
}

function computeFollow(grammar: Grammar, first: FirstFollow): FirstFollow {
  const nts = new Set(grammar.rules.map((r) => r.nonTerminal));
  const follow: FirstFollow = {};
  nts.forEach((nt) => { follow[nt] = new Set(); });
  follow[grammar.startSymbol].add('$');

  let changed = true;
  while (changed) {
    changed = false;
    for (const rule of grammar.rules) {
      const { nonTerminal: lhs, production } = rule;
      for (const prod of production) {
        const tokens = tokenizeProduction(prod);
        if (tokens[0] === 'ε') continue;
        for (let i = 0; i < tokens.length; i++) {
          const B = tokens[i];
          if (!nts.has(B)) continue;
          // Add First(β) \ {ε} to Follow(B)
          let nullable = true;
          for (let j = i + 1; j < tokens.length; j++) {
            const betaFirst = first[tokens[j]] ?? new Set([tokens[j]]);
            for (const sym of betaFirst) {
              if (sym !== 'ε' && !follow[B].has(sym)) { follow[B].add(sym); changed = true; }
            }
            if (!betaFirst.has('ε')) { nullable = false; break; }
          }
          // If β is nullable or B is at end, add Follow(lhs)
          if (nullable) {
            for (const sym of follow[lhs]) {
              if (!follow[B].has(sym)) { follow[B].add(sym); changed = true; }
            }
          }
        }
      }
    }
  }
  return follow;
}

function buildParseTable(grammar: Grammar, first: FirstFollow, follow: FirstFollow): { table: ParseTable; conflicts: string[] } {
  const nts = new Set(grammar.rules.map((r) => r.nonTerminal));
  const table: ParseTable = {};
  const conflicts: string[] = [];

  nts.forEach((nt) => { table[nt] = {}; });

  for (const rule of grammar.rules) {
    const { nonTerminal: nt, production } = rule;
    for (const prod of production) {
      const tokens = tokenizeProduction(prod);
      const prodStr = tokens.join(' ');
      const firstSet = new Set<string>();
      let allNullable = true;
      for (const token of tokens) {
        const tf = first[token] ?? new Set([token]);
        for (const sym of tf) { if (sym !== 'ε') firstSet.add(sym); }
        if (!tf.has('ε')) { allNullable = false; break; }
      }
      if (allNullable) firstSet.add('ε');

      for (const sym of firstSet) {
        if (sym === 'ε') {
          for (const f of follow[nt]) {
            if (table[nt][f] && table[nt][f] !== prodStr) {
              conflicts.push(`Conflict at [${nt}, ${f}]`);
            }
            table[nt][f] = prodStr;
          }
        } else {
          if (table[nt][sym] && table[nt][sym] !== prodStr) {
            conflicts.push(`Conflict at [${nt}, ${sym}]`);
          }
          table[nt][sym] = prodStr;
        }
      }
    }
  }

  return { table, conflicts };
}

function parseString(inputStr: string, startSymbol: string, table: ParseTable): { accepted: boolean; trace: { stack: string; input: string; action: string }[] } {
  const tokens = inputStr.trim().split(/\s+/).filter(Boolean);
  tokens.push('$');
  let pos = 0;
  const stack: string[] = ['$', startSymbol];
  const trace: { stack: string; input: string; action: string }[] = [];

  while (stack.length > 0) {
    const top = stack[stack.length - 1];
    const inp = tokens[pos] ?? '$';
    const stackStr = [...stack].reverse().join(' ');
    const inputStr2 = tokens.slice(pos).join(' ');

    if (top === '$' && inp === '$') {
      trace.push({ stack: stackStr, input: inputStr2, action: 'ACCEPT ✓' });
      return { accepted: true, trace };
    }
    if (top === inp) {
      trace.push({ stack: stackStr, input: inputStr2, action: `Match '${inp}' — pop & advance` });
      stack.pop();
      pos++;
    } else if (table[top] && table[top][inp]) {
      const prod = table[top][inp];
      trace.push({ stack: stackStr, input: inputStr2, action: `${top} → ${prod}` });
      stack.pop();
      if (prod !== 'ε') {
        const tokens2 = prod.split(' ').reverse();
        tokens2.forEach((t) => stack.push(t));
      }
    } else {
      trace.push({ stack: stackStr, input: inputStr2, action: `ERROR — no rule for [${top}, ${inp}]` });
      return { accepted: false, trace };
    }
    if (trace.length > 50) break;
  }
  return { accepted: false, trace };
}

const DEFAULT_GRAMMAR_TEXT = `E → T E'
E' → + T E' | ε
T → F T'
T' → * F T' | ε
F → ( E ) | id`;

function parseGrammarText(text: string): Grammar | null {
  try {
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const rules: { nonTerminal: string; production: string[] }[] = [];

    for (const line of lines) {
      const parts = line.split(/→|->/).map((p) => p.trim());
      if (parts.length !== 2) return null;
      const nt = parts[0].trim();
      const prods = parts[1].split('|').map((p) => p.trim());
      rules.push({ nonTerminal: nt, production: prods });
    }
    return { rules, startSymbol: rules[0]?.nonTerminal ?? 'S' };
  } catch {
    return null;
  }
}

function getTerminals(grammar: Grammar): Set<string> {
  const nts = new Set(grammar.rules.map((r) => r.nonTerminal));
  const terminals = new Set<string>();
  for (const rule of grammar.rules) {
    for (const prod of rule.production) {
      const tokens = tokenizeProduction(prod);
      for (const t of tokens) {
        if (t !== 'ε' && !nts.has(t)) terminals.add(t);
      }
    }
  }
  return terminals;
}

export const LL1ParserPage: React.FC = () => {
  const [grammarText, setGrammarText] = useState(DEFAULT_GRAMMAR_TEXT);
  const [inputString, setInputString] = useState('id + id * id');
  const [result, setResult] = useState<{
    grammar: Grammar; first: FirstFollow; follow: FirstFollow;
    table: ParseTable; terminals: Set<string>; nts: string[];
    conflicts: string[]; parseResult: ReturnType<typeof parseString> | null;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'first' | 'follow' | 'table' | 'parse'>('first');

  const analyse = () => {
    const g = parseGrammarText(grammarText);
    if (!g) { setError('Invalid grammar format. Use: NT → prod1 | prod2'); setResult(null); return; }
    const terminals = getTerminals(g);
    const first = computeFirst(g, terminals);
    const follow = computeFollow(g, first);
    const { table, conflicts } = buildParseTable(g, first, follow);
    const nts = g.rules.map((r) => r.nonTerminal).filter((v, i, a) => a.indexOf(v) === i);
    setError(null);
    setResult({ grammar: g, first, follow, table, terminals, nts, conflicts, parseResult: null });
  };

  const parseInput = () => {
    if (!result) return;
    const pr = parseString(inputString, result.grammar.startSymbol, result.table);
    setResult((prev) => prev ? { ...prev, parseResult: pr } : null);
    setActiveTab('parse');
  };

  const allTerminals = result ? [...result.terminals].sort() : [];
  const tableTerminals = [...allTerminals, '$'];

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ Compiler Design / LL(1) Parser</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">LL(1) Parser — Predictive Table Generator</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Enter a context-free grammar to compute FIRST & FOLLOW sets, build the LL(1) parse table, and simulate top-down parsing.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Input */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Grammar</h2>
              <textarea value={grammarText} onChange={(e) => setGrammarText(e.target.value)} rows={8}
                className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-blue-500 resize-none"
                placeholder="E → T E'&#10;E' → + T E' | ε" />
              <p className="text-xs text-[#94a3b8]">Use → or -&gt;. Separate alternatives with |. Use ε for empty.</p>
              {error && <div className="p-2 bg-rose-950/40 border border-rose-700/40 rounded text-xs text-rose-300">{error}</div>}
              <button onClick={analyse} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">⚡ Analyse Grammar</button>
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Parse String</h2>
              <input type="text" value={inputString} onChange={(e) => setInputString(e.target.value)}
                className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                placeholder="id + id * id" />
              <p className="text-xs text-[#94a3b8]">Separate tokens with spaces. $ is added automatically.</p>
              <button onClick={parseInput} disabled={!result}
                className="w-full py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white font-bold rounded-lg text-sm">▶ Parse String</button>
            </div>

            {result?.conflicts && result.conflicts.length > 0 && (
              <div className="bg-rose-950/30 border border-rose-500/60 rounded-xl p-4 space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400">⚠ Conflicts ({result.conflicts.length})</h2>
                <div className="space-y-1 text-xs font-mono text-rose-300">
                  {result.conflicts.map((c, i) => <div key={i}>{c}</div>)}
                </div>
                <p className="text-xs text-rose-400">Grammar is NOT LL(1).</p>
              </div>
            )}

            {result && result.conflicts.length === 0 && (
              <div className="bg-emerald-950/30 border border-emerald-500/60 rounded-xl p-4">
                <p className="text-xs font-bold text-emerald-300">✓ Grammar is LL(1) — no conflicts detected.</p>
              </div>
            )}
          </div>

          {/* Output Tabs */}
          <div className="xl:col-span-3 space-y-4">
            {result ? (
              <>
                <nav className="flex gap-1 border-b border-[#262d38]">
                  {(['first', 'follow', 'table', 'parse'] as const).map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 text-xs font-bold rounded-t capitalize ${activeTab === tab ? 'bg-[#161b22] text-blue-400 border-b-2 border-blue-400' : 'text-[#94a3b8] hover:text-white'}`}>
                      {tab === 'first' ? 'FIRST Sets' : tab === 'follow' ? 'FOLLOW Sets' : tab === 'table' ? 'Parse Table' : 'Parse Trace'}
                    </button>
                  ))}
                </nav>

                {activeTab === 'first' && (
                  <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">FIRST Sets</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono">
                        <thead><tr className="border-b border-[#262d38]"><th className="text-left pb-2 text-[#94a3b8]">Non-Terminal</th><th className="text-left pb-2 text-[#94a3b8]">FIRST( · )</th></tr></thead>
                        <tbody>
                          {result.nts.map((nt) => (
                            <tr key={nt} className="border-b border-[#262d38]/50">
                              <td className="py-2 font-bold text-blue-300">{nt}</td>
                              <td className="py-2 text-white">{`{ ${[...result.first[nt]].join(', ')} }`}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'follow' && (
                  <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">FOLLOW Sets</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono">
                        <thead><tr className="border-b border-[#262d38]"><th className="text-left pb-2 text-[#94a3b8]">Non-Terminal</th><th className="text-left pb-2 text-[#94a3b8]">FOLLOW( · )</th></tr></thead>
                        <tbody>
                          {result.nts.map((nt) => (
                            <tr key={nt} className="border-b border-[#262d38]/50">
                              <td className="py-2 font-bold text-purple-300">{nt}</td>
                              <td className="py-2 text-white">{`{ ${[...result.follow[nt]].join(', ')} }`}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'table' && (
                  <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                    <h2 className="text-sm font-bold text-white">LL(1) Predictive Parse Table M[A, a]</h2>
                    <div className="overflow-x-auto max-h-[500px]">
                      <table className="text-xs font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-[#262d38]">
                            <th className="text-left pb-2 pr-4 text-[#94a3b8]">NT \ Terminal</th>
                            {tableTerminals.map((t) => <th key={t} className="text-center pb-2 px-3 text-amber-300">{t}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {result.nts.map((nt) => (
                            <tr key={nt} className="border-b border-[#262d38]/40">
                              <td className="py-2 pr-4 font-bold text-blue-300">{nt}</td>
                              {tableTerminals.map((t) => {
                                const cell = result.table[nt]?.[t];
                                return (
                                  <td key={t} className={`py-2 px-3 text-center ${cell ? 'text-white' : 'text-[#2d3748]'}`}>
                                    {cell ? `${nt} → ${cell}` : '—'}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'parse' && (
                  <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-white">Parse Trace for "{inputString}"</h2>
                      {result.parseResult && (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${result.parseResult.accepted ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                          {result.parseResult.accepted ? '✓ ACCEPTED' : '✕ REJECTED'}
                        </span>
                      )}
                    </div>
                    {result.parseResult ? (
                      <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-xs font-mono">
                          <thead><tr className="border-b border-[#262d38]">
                            <th className="text-left pb-2 text-[#94a3b8]">Stack</th>
                            <th className="text-left pb-2 text-[#94a3b8]">Input</th>
                            <th className="text-left pb-2 text-[#94a3b8]">Action</th>
                          </tr></thead>
                          <tbody>
                            {result.parseResult.trace.map((row, i) => (
                              <tr key={i} className={`border-b border-[#262d38]/40 ${row.action.includes('ACCEPT') ? 'bg-emerald-950/20' : row.action.includes('ERROR') ? 'bg-rose-950/20' : ''}`}>
                                <td className="py-1.5 pr-4 text-blue-300">{row.stack}</td>
                                <td className="py-1.5 pr-4 text-amber-300">{row.input}</td>
                                <td className={`py-1.5 ${row.action.includes('ACCEPT') ? 'text-emerald-300 font-bold' : row.action.includes('ERROR') ? 'text-rose-300 font-bold' : 'text-[#94a3b8]'}`}>{row.action}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-xs text-[#94a3b8] text-center py-8">Enter an input string and click "Parse String" to simulate.</p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-16 flex flex-col items-center gap-4 text-center text-[#94a3b8]">
                <div className="text-5xl">⚙️</div>
                <p className="text-sm">Enter a grammar and click <strong className="text-white">Analyse Grammar</strong> to generate FIRST/FOLLOW sets and the parse table.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
