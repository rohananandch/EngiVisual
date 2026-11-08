import React, { useMemo, useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

type ProductionMap = Record<string, string[][]>;

type TableEntry = {
  production: string;
  action: string;
};

function normalizeSymbol(symbol: string): string {
  return symbol.trim();
}

function parseGrammar(text: string): ProductionMap {
  const productions: ProductionMap = {};
  const lines = text.split(/\n+/).map(line => line.trim()).filter(Boolean);

  for (const line of lines) {
    const arrowIndex = line.indexOf('->');
    if (arrowIndex < 0) continue;
    const lhs = normalizeSymbol(line.slice(0, arrowIndex).trim());
    const rhsText = line.slice(arrowIndex + 2).trim();
    const alternatives = rhsText.split('|').map(part => part.trim()).filter(Boolean);
    productions[lhs] = alternatives.map(alt => {
      const symbols = alt === 'e' || alt === 'ε' ? ['ε'] : alt.split(/\s+/).filter(Boolean);
      return symbols;
    });
  }

  return productions;
}

function getNonTerminals(grammar: ProductionMap): string[] {
  return Object.keys(grammar);
}

function getTerminals(grammar: ProductionMap): string[] {
  const set = new Set<string>();
  for (const alternatives of Object.values(grammar)) {
    for (const sequence of alternatives) {
      for (const symbol of sequence) {
        if (symbol !== 'ε' && !/^[A-Z']+$/.test(symbol)) set.add(symbol);
      }
    }
  }
  return [...set];
}

function firstOfSequence(grammar: ProductionMap, sequence: string[], firstCache: Map<string, Set<string>>, visited: Set<string>): Set<string> {
  const result = new Set<string>();
  if (sequence.length === 0) {
    result.add('ε');
    return result;
  }

  for (const symbol of sequence) {
    const firstSet = new Set<string>();
    if (/^[A-Z']+$/.test(symbol)) {
      if (!firstCache.has(symbol)) {
        const production = grammar[symbol] ?? [];
        const generated = new Set<string>();
        for (const alt of production) {
          if (alt.length === 1 && alt[0] === 'ε') {
            generated.add('ε');
          } else {
            const inner = firstOfSequence(grammar, alt, firstCache, visited);
            for (const item of inner) generated.add(item);
          }
        }
        firstCache.set(symbol, generated);
      }
      for (const item of firstCache.get(symbol) ?? []) {
        if (item !== 'ε') firstSet.add(item);
      }
      if (!(firstCache.get(symbol) ?? new Set()).has('ε')) {
        for (const item of firstSet) result.add(item);
        break;
      }
      for (const item of firstSet) result.add(item);
    } else {
      result.add(symbol);
      break;
    }

    if (symbol !== 'ε') {
      const current = firstCache.get(symbol) ?? new Set();
      if (!current.has('ε')) break;
    }
  }

  if (sequence.every(symbol => /^(?:[A-Z']+|ε)$/.test(symbol)) && sequence.length > 0) {
    const first = firstCache.get(sequence[0]) ?? new Set();
    if (first.has('ε') && sequence.length > 1) {
      const tail = sequence.slice(1);
      const tailFirst = firstOfSequence(grammar, tail, firstCache, visited);
      for (const item of tailFirst) result.add(item);
    }
  }

  return result;
}

function computeFirst(grammar: ProductionMap): Record<string, Set<string>> {
  const cache = new Map<string, Set<string>>();
  for (const nonTerminal of getNonTerminals(grammar)) {
    const set = new Set<string>();
    for (const alternative of grammar[nonTerminal]) {
      const first = firstOfSequence(grammar, alternative, cache, new Set());
      for (const item of first) set.add(item);
    }
    cache.set(nonTerminal, set);
  }
  return Object.fromEntries(Array.from(cache.entries()).map(([key, value]) => [key, new Set(value)]));
}

function computeFollow(grammar: ProductionMap): Record<string, Set<string>> {
  const nonTerminals = getNonTerminals(grammar);
  const follow: Record<string, Set<string>> = Object.fromEntries(nonTerminals.map(nt => [nt, new Set<string>()]));
  const firstSets = computeFirst(grammar);
  const start = nonTerminals[0];
  follow[start].add('$');

  let changed = true;
  while (changed) {
    changed = false;
    for (const [lhs, alternatives] of Object.entries(grammar)) {
      for (const sequence of alternatives) {
        for (let i = 0; i < sequence.length; i++) {
          const symbol = sequence[i];
          if (!/^[A-Z']+$/.test(symbol)) continue;
          const remaining = sequence.slice(i + 1);
          const firstTail = new Set<string>();
          if (remaining.length === 0) {
            firstTail.add('$');
          } else {
            const firstValue = firstSets[symbol] ?? new Set();
            for (const item of firstValue) firstTail.add(item);
          }

          let addFromTail = true;
          if (remaining.length > 0) {
            const nextFirst = firstOfSequence(grammar, remaining, new Map(), new Set());
            for (const item of nextFirst) {
              if (item !== 'ε') firstTail.add(item);
            }
            if (nextFirst.has('ε')) {
              addFromTail = true;
            } else {
              addFromTail = false;
            }
          }

          if (addFromTail && remaining.length > 0) {
            const nextFirst = firstOfSequence(grammar, remaining, new Map(), new Set());
            for (const item of nextFirst) if (item !== 'ε') firstTail.add(item);
          }

          const active = remaining.length > 0 ? firstOfSequence(grammar, remaining, new Map(), new Set()) : new Set<string>(['$']);
          for (const item of active) {
            if (item !== 'ε') {
              const before = follow[symbol].size;
              follow[symbol].add(item);
              if (follow[symbol].size !== before) changed = true;
            }
          }

          if (remaining.length === 0 || active.has('ε')) {
            for (const item of follow[lhs]) {
              const before = follow[symbol].size;
              follow[symbol].add(item);
              if (follow[symbol].size !== before) changed = true;
            }
          }
        }
      }
    }
  }

  return follow;
}

function buildParseTable(grammar: ProductionMap): Record<string, Record<string, TableEntry | undefined>> {
  const followSets = computeFollow(grammar);
  const table: Record<string, Record<string, TableEntry | undefined>> = {};

  for (const [lhs, alternatives] of Object.entries(grammar)) {
    table[lhs] = {};
    for (const sequence of alternatives) {
      const first = firstOfSequence(grammar, sequence, new Map(), new Set());
      for (const symbol of first) {
        if (symbol === 'ε') {
          for (const followSymbol of followSets[lhs] ?? []) {
            table[lhs][followSymbol] = { production: `${lhs} -> ${sequence.join(' ') || 'ε'}`, action: 'Use production' };
          }
        } else {
          table[lhs][symbol] = { production: `${lhs} -> ${sequence.join(' ') || 'ε'}`, action: 'Use production' };
        }
      }
    }
  }

  return table;
}

function parseLL1(input: string, grammar: ProductionMap): { accepted: boolean; steps: string[] } {
  const table = buildParseTable(grammar);
  const stack = ['$', Object.keys(grammar)[0]];
  const tokens = input.length === 0 ? ['$'] : [...input.split(''), '$'];
  const steps: string[] = [];
  let pointer = 0;

  while (stack.length > 0) {
    const top = stack[stack.length - 1];
    const current = tokens[pointer];
    steps.push(`Stack: ${stack.join(' ')} | Input: ${tokens.slice(pointer).join(' ')} | Top: ${top}`);

    if (top === '$') {
      if (current === '$') {
        steps.push('Accepted. End-of-input reached.');
        return { accepted: true, steps };
      }
      break;
    }

    if (top === current) {
      stack.pop();
      pointer += 1;
      continue;
    }

    if (top in table && current in (table[top] ?? {})) {
      const production = table[top][current];
      stack.pop();
      if (production && production.production.includes('ε')) {
        steps.push(`Applied ε-production: ${production.production}`);
      } else if (production) {
        const rhsSymbols = production.production.split(' -> ')[1]?.split(' ') ?? [];
        const reversed = [...rhsSymbols].reverse();
        for (const item of reversed) {
          if (item !== 'ε') stack.push(item);
        }
        steps.push(`Applied production: ${production.production}`);
      }
    } else {
      steps.push(`Rejected: no valid production for ${top} on symbol ${current}.`);
      return { accepted: false, steps };
    }
  }

  return { accepted: false, steps };
}

export const LL1ParserPage: React.FC = () => {
  const [grammarText, setGrammarText] = useState<string>(
    "E -> T E'\nE' -> + T E' | e\nT -> F T'\nT' -> * F T' | e\nF -> ( E ) | id"
  );
  const [sourceString, setSourceString] = useState<string>('id + id * id');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const grammar = useMemo(() => parseGrammar(grammarText), [grammarText]);
  const firstSets = useMemo(() => computeFirst(grammar), [grammar]);
  const followSets = useMemo(() => computeFollow(grammar), [grammar]);
  const parseTable = useMemo(() => buildParseTable(grammar), [grammar]);
  const parseResult = useMemo(() => parseLL1(sourceString.replace(/\s+/g, ''), grammar), [sourceString, grammar]);

  const totalSteps = Math.max(0, parseResult.steps.length - 1);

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

  const tableRows = Object.keys(grammar);

  return (
    <VisualizerLayout
      title="LL(1) Predictive Parsing Table"
      subject="Compiler Design"
      description="Parse an input string using FIRST and FOLLOW sets, inspect the LL(1) table, and follow the predictive stack-based derivation step by step."
      timeComplexity="O(n)"
      spaceComplexity="O(n)"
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
      statusText={parseResult.steps[Math.min(currentStep, totalSteps)] ?? 'Ready'}
      explanationText="The LL(1) predictive parser uses FIRST(A) to select productions and FOLLOW(A) to resolve epsilon cases. If the table contains multiple entries for the same nonterminal-terminal pair, the grammar is not LL(1)."
      events={parseResult.steps.slice(0, currentStep + 1)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Grammar</label>
            <textarea
              value={grammarText}
              rows={8}
              onChange={event => setGrammarText(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Input String</label>
            <input
              value={sourceString}
              onChange={event => setSourceString(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 overflow-x-auto">
          <div className="text-xs font-semibold uppercase text-slate-400 mb-2">FIRST / FOLLOW</div>
          <table className="w-full text-left text-xs font-mono">
            <thead className="text-slate-400">
              <tr>
                <th className="p-2">Nonterminal</th>
                <th className="p-2">FIRST</th>
                <th className="p-2">FOLLOW</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map(nonTerminal => (
                <tr key={nonTerminal} className="border-t border-slate-800">
                  <td className="p-2 text-white">{nonTerminal}</td>
                  <td className="p-2 text-emerald-300">{[...firstSets[nonTerminal] ?? []].join(', ') || '∅'}</td>
                  <td className="p-2 text-amber-300">{[...followSets[nonTerminal] ?? []].join(', ') || '∅'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 overflow-x-auto">
          <div className="text-xs font-semibold uppercase text-slate-400 mb-2">Predictive Parse Table</div>
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="text-slate-400">
                <th className="p-2">Nonterminal</th>
                {getTerminals(grammar).map(terminal => (
                  <th key={terminal} className="p-2">{terminal}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map(nonTerminal => (
                <tr key={`${nonTerminal}-row`} className="border-t border-slate-800">
                  <td className="p-2 text-white">{nonTerminal}</td>
                  {getTerminals(grammar).map(terminal => {
                    const entry = parseTable[nonTerminal]?.[terminal];
                    return (
                      <td key={`${nonTerminal}-${terminal}`} className="p-2 text-sky-300">
                        {entry ? entry.production : '—'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </VisualizerLayout>
  );
};
