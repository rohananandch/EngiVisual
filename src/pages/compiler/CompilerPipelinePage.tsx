import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { runFullCompilerPipeline } from '@/engine/compilerPipeline';
import { SyntaxTreeView } from '@/components/SyntaxTreeView';

const PRESETS = [
  {
    label: 'Program + Folding',
    code: `int a = 2 + 3 * 4;\nint b = a + 0;\nfloat c = (a + b) * 2.0;\nint d = b * 1;`,
  },
  {
    label: 'Arithmetic Expr',
    code: `x = a + b * c - d / 2;`,
  },
  {
    label: 'Common Subexpr',
    code: `t1 = a * b + c;\nt2 = a * b + d;`,
  },
  {
    label: 'Bare Expression',
    code: `(a + b) * (c - 5)`,
  },
];

export const CompilerPipelinePage: React.FC = () => {
  const [source, setSource] = useState<string>(PRESETS[0].code);
  const [activePhase, setActivePhase] = useState<number>(1);

  const result = useMemo(() => {
    try {
      return runFullCompilerPipeline(source);
    } catch {
      return null;
    }
  }, [source]);

  const phases = [
    { id: 1, label: 'Lexical Analysis' },
    { id: 2, label: 'Syntax Tree (AST)' },
    { id: 3, label: 'Semantic Analysis' },
    { id: 4, label: 'IR (TAC)' },
    { id: 5, label: 'Quadruples & Triples' },
    { id: 6, label: 'Code Optimization' },
    { id: 7, label: 'All Phases' },
  ];

  const tokenBadgeColor = (type: string) => {
    switch (type) {
      case 'KEYWORD':
        return 'bg-purple-950/60 text-purple-300 border-purple-700/40';
      case 'IDENTIFIER':
        return 'bg-emerald-950/60 text-emerald-300 border-emerald-700/40';
      case 'INT_LITERAL':
      case 'FLOAT_LITERAL':
        return 'bg-cyan-950/60 text-cyan-300 border-cyan-700/40';
      case 'OPERATOR':
      case 'ASSIGN':
        return 'bg-amber-950/60 text-amber-300 border-amber-700/40';
      default:
        return 'bg-[#0b0f17] text-[#94a3b8] border-[#262d38]';
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans flex flex-col">
      {/* Compiler Design Header */}
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-white">Compiler Design Studio</span>
          <nav className="flex gap-1 text-xs font-semibold">
            <Link
              to="/compiler-design/pipeline"
              className="px-3 py-1.5 rounded bg-blue-600/20 text-blue-400 border border-blue-500/40"
            >
              Full Compiler Pipeline
            </Link>
            <Link
              to="/compiler-design/first-follow"
              className="px-3 py-1.5 rounded text-[#94a3b8] hover:text-white hover:bg-[#1e293b]"
            >
              FIRST &amp; FOLLOW
            </Link>
            <Link
              to="/compiler-design/ll1-parser"
              className="px-3 py-1.5 rounded text-[#94a3b8] hover:text-white hover:bg-[#1e293b]"
            >
              LL(1) Parser
            </Link>
          </nav>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-purple-950/60 text-purple-300 border border-purple-800/40">
          6-Phase Compiler
        </span>
      </div>

      <main className="max-w-[1440px] w-full mx-auto p-4 sm:p-6 space-y-5">
        {/* Source Code Input */}
        <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
              SOURCE CODE / PROGRAM / EXPRESSION INPUT
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-[#94a3b8]">Presets:</span>
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => setSource(p.code)}
                  className="px-2.5 py-1 rounded-full bg-[#0b0f17] hover:bg-[#1e293b] border border-[#262d38] text-xs text-[#94a3b8] hover:text-white cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={4}
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Enter program statements (e.g. int a = 2 + 3 * 4; int b = a + 0;) or any expression..."
            className="w-full bg-[#0b0f17] border border-[#262d38] rounded-md px-4 py-3 font-mono text-sm text-[#e6e9ee] focus:outline-none focus:border-[#3b82f6] resize-y"
          />
        </section>

        {/* Phase Tabs */}
        <nav className="flex gap-2 overflow-x-auto border-b-2 border-[#262d38] pb-0.5 text-xs select-none">
          {phases.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePhase(p.id)}
              className={`px-4 py-3 rounded-t-lg font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                activePhase === p.id
                  ? 'bg-[#161b22] text-[#3b82f6] border-b-2 border-[#3b82f6]'
                  : 'text-[#94a3b8] hover:text-white hover:bg-[#1e293b]/50'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  activePhase === p.id
                    ? 'bg-[#3b82f6] text-white'
                    : 'bg-[#0b0f17] text-[#94a3b8] border border-[#262d38]'
                }`}
              >
                {p.id}
              </span>
              <span>{p.label}</span>
            </button>
          ))}
        </nav>

        {result && (
          <div className="space-y-6">
            {/* PHASE 1: LEXICAL ANALYSIS */}
            {(activePhase === 1 || activePhase === 7) && (
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#262d38] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white m-0">1. Lexical Analysis (Tokens)</h2>
                    <p className="text-xs text-[#94a3b8] mt-0.5 m-0">
                      Scans source characters into lexemes and classifies each into a token type.
                    </p>
                  </div>
                  <span className="studio-stat-pill">
                    Tokens: <strong>{result.tokens.length}</strong>
                  </span>
                </div>

                {/* Token Stream Pills */}
                <div className="flex flex-wrap gap-2 bg-[#0b0f17] p-3 rounded-lg border border-[#262d38]">
                  {result.tokens.map((t) => (
                    <span
                      key={t.index}
                      className={`px-2.5 py-1 rounded border text-xs font-mono flex items-center gap-1.5 ${tokenBadgeColor(t.type)}`}
                    >
                      <strong className="text-white">{t.lexeme}</strong>
                      <span className="text-[10px] opacity-80">{t.type}</span>
                    </span>
                  ))}
                </div>

                {/* Token Table */}
                <div className="overflow-x-auto max-h-72">
                  <table className="studio-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>LEXEME</th>
                        <th>TOKEN TYPE</th>
                        <th>LINE : COL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.tokens.map((t) => (
                        <tr key={t.index}>
                          <td className="text-[#94a3b8]">{t.index}</td>
                          <td className="font-mono font-bold text-white">{t.lexeme}</td>
                          <td>
                            <span className={`px-2 py-0.5 rounded border text-[11px] font-mono ${tokenBadgeColor(t.type)}`}>
                              {t.type}
                            </span>
                          </td>
                          <td className="font-mono text-[#94a3b8]">{t.line}:{t.col}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* PHASE 2: SYNTAX ANALYSIS (SYNTAX TREE / AST) */}
            {(activePhase === 2 || activePhase === 7) && (
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#262d38] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white m-0">2. Syntax Analysis — Abstract Syntax Tree (AST)</h2>
                    <p className="text-xs text-[#94a3b8] mt-0.5 m-0">
                      Hierarchical parse structure constructed respecting operator precedence and statement grammar.
                    </p>
                  </div>
                  <span className="studio-stat-pill">
                    Statements: <strong>{result.ast.children.length}</strong>
                  </span>
                </div>
                <SyntaxTreeView ast={result.ast} showTypes={false} />
              </section>
            )}

            {/* PHASE 3: SEMANTIC ANALYSIS */}
            {(activePhase === 3 || activePhase === 7) && (
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#262d38] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white m-0">3. Semantic Analysis — Symbol Table &amp; Type Checking</h2>
                    <p className="text-xs text-[#94a3b8] mt-0.5 m-0">
                      Verifies declarations, infers expression types, and builds the Symbol Table.
                    </p>
                  </div>
                  <span className="studio-stat-pill">
                    Symbols: <strong>{result.symbolTable.length}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Symbol Table */}
                  <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Symbol Table</h3>
                    <table className="studio-table">
                      <thead>
                        <tr>
                          <th>NAME</th>
                          <th>TYPE</th>
                          <th>SCOPE</th>
                          <th>LINE</th>
                          <th>INIT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.symbolTable.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="text-center text-[#94a3b8]">No variables declared.</td>
                          </tr>
                        ) : (
                          result.symbolTable.map((s) => (
                            <tr key={s.name}>
                              <td className="font-mono font-bold text-emerald-300">{s.name}</td>
                              <td className="font-mono text-cyan-300">{s.type}</td>
                              <td className="text-[#94a3b8]">{s.scope}</td>
                              <td className="font-mono text-[#94a3b8]">{s.line}</td>
                              <td>{s.initialized ? '✓' : '—'}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Diagnostics */}
                  <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Type-Checking Diagnostics</h3>
                    <div className="space-y-2">
                      {result.diagnostics.map((d, i) => (
                        <div
                          key={i}
                          className={`p-2.5 rounded border text-xs font-mono ${
                            d.severity === 'error'
                              ? 'bg-rose-950/30 border-rose-700/40 text-rose-300'
                              : d.severity === 'warning'
                              ? 'bg-amber-950/30 border-amber-700/40 text-amber-300'
                              : 'bg-emerald-950/30 border-emerald-700/40 text-emerald-300'
                          }`}
                        >
                          [{d.severity.toUpperCase()}] {d.message}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Type-annotated AST */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Type-Annotated Syntax Tree</h3>
                  <SyntaxTreeView ast={result.ast} showTypes={true} />
                </div>
              </section>
            )}

            {/* PHASE 4: INTERMEDIATE REPRESENTATION (TAC) */}
            {(activePhase === 4 || activePhase === 7) && (
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#262d38] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white m-0">4. Intermediate Code — Three-Address Code (TAC)</h2>
                    <p className="text-xs text-[#94a3b8] mt-0.5 m-0">
                      Linearized intermediate representation with at most one operator per instruction.
                    </p>
                  </div>
                  <span className="studio-stat-pill">
                    Instructions: <strong>{result.tac.length}</strong>
                  </span>
                </div>

                <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-1.5 font-mono text-sm">
                  {result.tac.length === 0 ? (
                    <p className="text-xs text-[#94a3b8]">No TAC instructions generated.</p>
                  ) : (
                    result.tac.map((t) => (
                      <div key={t.index} className="flex items-center gap-4 py-1 border-b border-[#262d38]/40">
                        <span className="text-xs text-[#64748b] w-8">({t.index})</span>
                        <span className="text-cyan-300 font-bold">{t.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {/* PHASE 5: QUADRUPLES, TRIPLES & INDIRECT TRIPLES */}
            {(activePhase === 5 || activePhase === 7) && (
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-4">
                <div className="border-b border-[#262d38] pb-3">
                  <h2 className="text-base font-bold text-white m-0">5. IR Tables — Quadruples, Triples &amp; Indirect Triples</h2>
                  <p className="text-xs text-[#94a3b8] mt-0.5 m-0">
                    Standard compiler intermediate code table representations.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {/* Quadruples */}
                  <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400">Quadruples</h3>
                    <table className="studio-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>OP</th>
                          <th>ARG1</th>
                          <th>ARG2</th>
                          <th>RESULT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.quadruples.map((q) => (
                          <tr key={q.index}>
                            <td className="text-[#94a3b8]">{q.index}</td>
                            <td className="text-amber-300 font-bold">{q.op}</td>
                            <td>{q.arg1}</td>
                            <td>{q.arg2}</td>
                            <td className="text-emerald-300 font-bold">{q.result}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Triples */}
                  <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400">Triples</h3>
                    <table className="studio-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>OP</th>
                          <th>ARG1</th>
                          <th>ARG2</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.triples.map((t) => (
                          <tr key={t.index}>
                            <td className="text-[#94a3b8]">({t.index})</td>
                            <td className="text-amber-300 font-bold">{t.op}</td>
                            <td className="text-cyan-300">{t.arg1}</td>
                            <td className="text-cyan-300">{t.arg2}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Indirect Triples */}
                  <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Indirect Triples (Pointer Array)</h3>
                    <table className="studio-table">
                      <thead>
                        <tr>
                          <th>PTR</th>
                          <th>STATEMENT REF</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.indirectTriples.map((it) => (
                          <tr key={it.pointer}>
                            <td className="text-[#94a3b8]">{it.pointer}</td>
                            <td className="text-emerald-300 font-mono">→ ({it.tripleRef})</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* PHASE 6: CODE OPTIMIZATION */}
            {(activePhase === 6 || activePhase === 7) && (
              <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#262d38] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white m-0">6. Code Optimization (TAC &amp; IR Reduction)</h2>
                    <p className="text-xs text-[#94a3b8] mt-0.5 m-0">
                      Applies Constant Folding, Algebraic Identities, Common Subexpression Elimination, Copy Propagation, and Dead Code Elimination.
                    </p>
                  </div>
                  <span className="studio-stat-pill highlight">
                    {result.tac.length} → {result.optimizedTac.length} Instructions
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Before */}
                  <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Before Optimization ({result.tac.length})</h3>
                    <div className="space-y-1 font-mono text-xs">
                      {result.tac.map((t) => (
                        <div key={t.index} className="py-1 border-b border-[#262d38]/40 text-[#94a3b8]">
                          <span className="text-[#475569] mr-3">({t.index})</span>
                          {t.text}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* After */}
                  <div className="bg-[#0b0f17] border border-emerald-600/40 rounded-lg p-4 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">After Optimization ({result.optimizedTac.length})</h3>
                    <div className="space-y-1 font-mono text-xs">
                      {result.optimizedTac.map((t) => (
                        <div key={t.index} className="py-1 border-b border-[#262d38]/40 text-emerald-300 font-bold">
                          <span className="text-[#475569] mr-3 font-normal">({t.index})</span>
                          {t.text}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Optimization Pass Log */}
                <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400">Optimization Passes Applied</h3>
                  <div className="space-y-1.5 font-mono text-xs">
                    {result.optimizationLog.map((log, i) => (
                      <div key={i} className="p-2 rounded bg-[#161b22] border border-[#262d38] text-[#e6e9ee]">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
