import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { 
  infixToPostfix, 
  buildThompsonNFA, 
  nfaToDfa, 
  minimizeDfa, 
  dfaToRegex
} from '@/engine/automataStudio';

type ConversionType = 
  | 'regex-to-nfa'
  | 'nfa-to-dfa'
  | 'dfa-to-min-dfa'
  | 'dfa-to-regex';

export const AutomataConversionsPage: React.FC = () => {
  const [conversionType, setConversionType] = useState<ConversionType>('regex-to-nfa');
  const [regexInput, setRegexInput] = useState<string>('(a|b)*abb');

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Compute full pipeline results
  const pipeline = React.useMemo(() => {
    try {
      const postfix = infixToPostfix(regexInput);
      const nfa = buildThompsonNFA(postfix);
      const dfa = nfaToDfa(nfa);
      const minDfa = minimizeDfa(dfa);
      const regexRecovered = dfaToRegex(dfa);

      return {
        postfix,
        nfa,
        dfa,
        minDfa,
        regexRecovered,
        error: null
      };
    } catch (err: any) {
      return {
        postfix: '',
        nfa: null,
        dfa: null,
        minDfa: null,
        regexRecovered: null,
        error: err.message || 'Error processing regular expression'
      };
    }
  }, [regexInput]);

  // Steps depending on selected conversion mode
  const activeStepsList: string[] = React.useMemo(() => {
    if (pipeline.error) return [pipeline.error];
    if (conversionType === 'regex-to-nfa' && pipeline.nfa) {
      return pipeline.nfa.steps.map(s => `[Step ${s.step}] ${s.operator}: ${s.description}`);
    }
    if (conversionType === 'nfa-to-dfa' && pipeline.dfa) {
      return pipeline.dfa.steps.map(s => `[Step ${s.step}] ${s.description}`);
    }
    if (conversionType === 'dfa-to-min-dfa' && pipeline.minDfa) {
      return pipeline.minDfa.steps.map(s => `[Step ${s.step}] ${s.description}`);
    }
    if (conversionType === 'dfa-to-regex' && pipeline.regexRecovered) {
      return pipeline.regexRecovered.steps.map(s => `[Step ${s.step}] ${s.description}`);
    }
    return [];
  }, [conversionType, pipeline]);

  const totalSteps = Math.max(0, activeStepsList.length - 1);

  React.useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStep(prev => {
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

  const handlePreset = (expr: string) => {
    setRegexInput(expr);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  return (
    <VisualizerLayout
      title="Automata Conversions & Synthesis Suite"
      subject="Theory of Computation & Compiler Design"
      description="Step-by-step conversions: Thompson's Construction (Regex → ε-NFA), Subset Construction (NFA → DFA), Hopcroft's Algorithm (DFA Minimization), and State Elimination (DFA → Regex)."
      timeComplexity="O(|Σ| · |Q| log |Q|)"
      spaceComplexity="O(2^|Q|)"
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
      onSeek={(s) => {
        setIsPlaying(false);
        setCurrentStep(s);
      }}
      statusText={activeStepsList[currentStep] || 'Ready'}
      explanationText="Compiler frontends use this exact pipeline: lexer rules are written as regular expressions, compiled to ε-NFAs with Thompson's algorithm, determinized into DFAs with subset construction, and minimized using Hopcroft's algorithm."
      events={activeStepsList.slice(0, currentStep + 1)}
      leftPanelContent={
        <div className="space-y-4">
          {/* Conversion Mode */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Conversion Mode
            </label>
            <select
              value={conversionType}
              onChange={(e: any) => {
                setConversionType(e.target.value);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            >
              <option value="regex-to-nfa">1. Regex → Thompson ε-NFA</option>
              <option value="nfa-to-dfa">2. NFA → Subset Construction DFA</option>
              <option value="dfa-to-min-dfa">3. DFA → Hopcroft Minimized DFA</option>
              <option value="dfa-to-regex">4. DFA → Regular Expression (State Elimination)</option>
            </select>
          </div>

          {/* Regex Input */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Source Regular Expression
            </label>
            <input
              type="text"
              value={regexInput}
              onChange={(e) => {
                setRegexInput(e.target.value);
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
              placeholder="e.g. (a|b)*abb"
            />
          </div>

          {/* Presets */}
          <div className="pt-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Benchmark Regex Presets
            </span>
            <div className="grid grid-cols-1 gap-1.5 text-xs font-mono">
              {[
                { label: "(a|b)*abb", desc: "Ends with 'abb'" },
                { label: "(a|b)*a(a|b)", desc: "2nd-to-last is 'a'" },
                { label: "a(b|c)*", desc: "Prefix with options" },
                { label: "(0|1)*00(0|1)*", desc: "Contains '00'" },
                { label: "a*b*", desc: "Zero or more a's then b's" }
              ].map(p => (
                <button
                  key={p.label}
                  onClick={() => handlePreset(p.label)}
                  className="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 flex items-center justify-between"
                >
                  <span className="text-blue-400 font-bold">{p.label}</span>
                  <span className="text-[10px] text-slate-500 font-sans">{p.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* Pipeline State Comparison Overview Card */}
        {pipeline.nfa && pipeline.dfa && pipeline.minDfa && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <span className="text-[10px] text-slate-400 block mb-0.5">Thompson NFA</span>
              <span className="text-lg font-bold text-blue-400">{pipeline.nfa.states.length} States</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <span className="text-[10px] text-slate-400 block mb-0.5">Powerset DFA</span>
              <span className="text-lg font-bold text-amber-400">{pipeline.dfa.states.length} States</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <span className="text-[10px] text-slate-400 block mb-0.5">Minimized DFA</span>
              <span className="text-lg font-bold text-emerald-400">{pipeline.minDfa.states.length} States</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
              <span className="text-[10px] text-slate-400 block mb-0.5">State Reduction</span>
              <span className="text-lg font-bold text-cyan-400">
                {(((pipeline.nfa.states.length - pipeline.minDfa.states.length) / pipeline.nfa.states.length) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        )}

        {/* Current Conversion Mode State & Representation */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 text-xs font-mono">
            <span className="text-slate-300 font-semibold uppercase">
              Current Active Automaton Display: {conversionType.toUpperCase()}
            </span>
            <span className="text-blue-400">
              Step {currentStep + 1} of {activeStepsList.length}
            </span>
          </div>

          {/* Render State Diagram / Nodes */}
          {conversionType === 'regex-to-nfa' && pipeline.nfa && (
            <div className="space-y-4">
              <div className="text-xs text-slate-400 font-mono">
                Postfix RPN: <span className="text-blue-400 font-bold">{pipeline.postfix}</span>
              </div>
              <div className="flex items-center justify-around flex-wrap gap-3 py-3">
                {pipeline.nfa.states.slice(0, 10).map(s => (
                  <div
                    key={s.id}
                    className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-mono font-bold text-xs ${
                      pipeline.nfa!.acceptStates.includes(s.id)
                        ? 'border-double border-4 border-emerald-500 bg-slate-950 text-emerald-400'
                        : s.id === pipeline.nfa!.startState
                          ? 'border-blue-500 bg-blue-950/60 text-blue-300'
                          : 'border-slate-700 bg-slate-950 text-slate-300'
                    }`}
                  >
                    s{s.id}
                  </div>
                ))}
                {pipeline.nfa.states.length > 10 && (
                  <span className="text-xs text-slate-500 font-mono">+{pipeline.nfa.states.length - 10} more states</span>
                )}
              </div>
            </div>
          )}

          {conversionType === 'nfa-to-dfa' && pipeline.dfa && (
            <div className="space-y-4">
              <div className="flex items-center justify-around flex-wrap gap-4 py-3">
                {pipeline.dfa.states.map(s => (
                  <div key={s.id} className="flex flex-col items-center">
                    <div
                      className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-mono font-bold text-sm ${
                        s.isAccept
                          ? 'border-double border-4 border-emerald-500 bg-slate-950 text-emerald-400'
                          : s.isStart
                            ? 'border-blue-500 bg-blue-950/60 text-blue-300'
                            : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      {s.name}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 mt-1">
                      &#123;{s.nfaSubset.map(x => `s${x}`).join(',')}&#125;
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {conversionType === 'dfa-to-min-dfa' && pipeline.minDfa && (
            <div className="space-y-4">
              <div className="flex items-center justify-around flex-wrap gap-4 py-3">
                {pipeline.minDfa.states.map(s => (
                  <div key={s.id} className="flex flex-col items-center">
                    <div
                      className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-mono font-bold text-sm ${
                        s.isAccept
                          ? 'border-double border-4 border-emerald-500 bg-slate-950 text-emerald-400'
                          : s.isStart
                            ? 'border-blue-500 bg-blue-950/60 text-blue-300'
                            : 'border-slate-700 bg-slate-950 text-slate-300'
                      }`}
                    >
                      {s.name}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 mt-1">
                      [{s.originalStates.map(x => `q${x}`).join(',')}]
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {conversionType === 'dfa-to-regex' && pipeline.regexRecovered && (
            <div className="space-y-4 font-mono">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-xs text-slate-400 block mb-1">Synthesized Regular Expression:</span>
                <span className="text-xl font-bold text-emerald-400">
                  {pipeline.regexRecovered.regularExpression}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </VisualizerLayout>
  );
};
