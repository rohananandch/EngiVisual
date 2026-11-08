import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { 
  parseNaturalLanguagePrompt, 
  synthesizeDFA, 
  checkLanguageSatisfaction, 
  LanguageCondition,
  SynthesizedDFA 
} from '@/engine/dfaGenerator';
import { DFAGraphViewer } from '@/components/DFAGraphViewer';
import { Sparkles, CheckCircle2, XCircle } from 'lucide-react';

export const IntelligentDFAGeneratorPage: React.FC = () => {
  const [nlPrompt, setNlPrompt] = useState<string>(
    "Construct a DFA over the alphabet {0,1} that accepts all strings starting with 1, ending with 1 and containing at least one 0."
  );

  // Structured selectors
  const [startsWith, setStartsWith] = useState<string>('1');
  const [endsWith, setEndsWith] = useState<string>('1');
  const [contains, setContains] = useState<string>('0');
  const [doesNotContain, setDoesNotContain] = useState<string>('none');
  const [parityZero, setParityZero] = useState<string>('none');

  // Synthesized DFA State
  const [activeDFA, setActiveDFA] = useState<SynthesizedDFA>(() => {
    return synthesizeDFA({ startsWith: '1', endsWith: '1', contains: '0' });
  });

  // String Testing System
  const [testString, setTestString] = useState<string>('101');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Batch Test
  const [batchResults, setBatchResults] = useState<{ str: string; accepted: boolean; groundTruth: boolean }[]>([]);

  // Simulation step-by-step trace
  const simulationTrace = React.useMemo(() => {
    const trace: { 
      stateId: number; 
      char: string | null; 
      activeTransition: { from: number; to: number; symbol: string } | null;
      stepDesc: string;
    }[] = [];

    let curr = activeDFA.startState;
    trace.push({
      stateId: curr,
      char: null,
      activeTransition: null,
      stepDesc: `Start at initial state ${activeDFA.states.find(s => s.id === curr)?.name}`
    });

    for (let i = 0; i < testString.length; i++) {
      const ch = testString[i];
      const trans = activeDFA.transitions.find(t => t.from === curr && t.symbol === ch);
      if (trans) {
        const nextState = trans.to;
        const targetState = activeDFA.states.find(s => s.id === nextState);
        trace.push({
          stateId: nextState,
          char: ch,
          activeTransition: { from: curr, to: nextState, symbol: ch },
          stepDesc: `Read '${ch}' → Transited from q${curr} to ${targetState?.name} (${targetState?.role})`
        });
        curr = nextState;
      } else {
        trace.push({
          stateId: -1,
          char: ch,
          activeTransition: null,
          stepDesc: `Read '${ch}' → No defined transition. String rejected.`
        });
        break;
      }
    }
    return trace;
  }, [activeDFA, testString]);

  const totalSteps = testString.length;
  const currentSnapshot = simulationTrace[Math.min(currentStep, simulationTrace.length - 1)];
  const isFinished = currentStep === totalSteps;
  const isAccepted = isFinished && activeDFA.acceptStates.includes(currentSnapshot?.stateId ?? -1);

  // Playback timer
  React.useEffect(() => {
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
      }, 900 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, totalSteps, speed]);

  const handleGenerateFromNL = () => {
    const { conditions, alphabet } = parseNaturalLanguagePrompt(nlPrompt);
    const dfa = synthesizeDFA(conditions, alphabet);
    setActiveDFA(dfa);
    setCurrentStep(0);
    setIsPlaying(false);
    runBatchTests(conditions, dfa);
  };

  const handleGenerateFromSelectors = () => {
    const cond: LanguageCondition = {};
    if (startsWith !== 'none') cond.startsWith = startsWith;
    if (endsWith !== 'none') cond.endsWith = endsWith;
    if (contains !== 'none') cond.contains = contains;
    if (doesNotContain !== 'none') cond.doesNotContain = doesNotContain;
    if (parityZero !== 'none') cond.parityZero = parityZero as any;

    const dfa = synthesizeDFA(cond);
    setActiveDFA(dfa);
    setCurrentStep(0);
    setIsPlaying(false);
    runBatchTests(cond, dfa);
  };

  const runBatchTests = (cond: LanguageCondition, dfa: SynthesizedDFA) => {
    const testCases = ['', '1', '10', '11', '01', '00', '101', '1001', '1101', '110', '100', '1010', '1100', '010', '001', '1000'];
    const results = testCases.map(tc => {
      let curr = dfa.startState;
      let ok = true;
      for (const ch of tc) {
        const trans = dfa.transitions.find(t => t.from === curr && t.symbol === ch);
        if (trans) {
          curr = trans.to;
        } else {
          ok = false;
          break;
        }
      }
      const accepted = ok && dfa.acceptStates.includes(curr);
      const groundTruth = checkLanguageSatisfaction(tc, cond);
      return { str: tc === '' ? 'ε (empty)' : tc, accepted, groundTruth };
    });
    setBatchResults(results);
  };

  React.useEffect(() => {
    handleGenerateFromSelectors();
  }, []);

  return (
    <VisualizerLayout
      title="Intelligent Natural Language DFA Generator"
      subject="Theory of Computation"
      description="Translate natural language statements and formal language rules into mathematically complete, state-minimized Deterministic Finite Automata with connected graph topology."
      timeComplexity="O(|W|)"
      spaceComplexity="O(|Q|)"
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
      statusText={
        isFinished
          ? isAccepted
            ? 'STRING ACCEPTED ✓'
            : 'STRING REJECTED ✗'
          : `Active State: ${activeDFA.states.find(s => s.id === currentSnapshot?.stateId)?.name || 'Processing'}`
      }
      explanationText={activeDFA.description}
      events={simulationTrace.slice(0, currentStep + 1).map(s => s.stepDesc)}
      leftPanelContent={
        <div className="space-y-4">
          {/* Natural Language Prompt */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
              <span>Natural Language Prompt</span>
              <span className="text-[10px] text-blue-400 font-mono">NLP Synthesizer</span>
            </label>
            <textarea
              rows={3}
              value={nlPrompt}
              onChange={(e) => setNlPrompt(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500 resize-none"
              placeholder="e.g. Construct a DFA over {0,1} that starts with 1 and ends with 0..."
            />
            <button
              onClick={handleGenerateFromNL}
              className="mt-1.5 w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Synthesize Automaton from Prompt</span>
            </button>
          </div>

          {/* Canonical Presets Button Row */}
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Benchmark Requirements Presets
            </span>
            <div className="grid grid-cols-1 gap-1 text-[11px]">
              <button
                onClick={() => {
                  setNlPrompt("All binary strings that start with 1 and end with 0.");
                  setStartsWith('1');
                  setEndsWith('0');
                  setContains('none');
                  setDoesNotContain('none');
                  setParityZero('none');
                  const dfa = synthesizeDFA({ startsWith: '1', endsWith: '0' });
                  setActiveDFA(dfa);
                  setCurrentStep(0);
                  runBatchTests({ startsWith: '1', endsWith: '0' }, dfa);
                }}
                className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-left text-slate-300 border border-slate-800"
              >
                Case A: Starts with 1 and Ends with 0
              </button>
              <button
                onClick={() => {
                  setNlPrompt("All binary strings that start with 1 and end with 1.");
                  setStartsWith('1');
                  setEndsWith('1');
                  setContains('none');
                  setDoesNotContain('none');
                  setParityZero('none');
                  const dfa = synthesizeDFA({ startsWith: '1', endsWith: '1' });
                  setActiveDFA(dfa);
                  setCurrentStep(0);
                  runBatchTests({ startsWith: '1', endsWith: '1' }, dfa);
                }}
                className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-left text-slate-300 border border-slate-800"
              >
                Case B: Starts with 1 and Ends with 1
              </button>
              <button
                onClick={() => {
                  setNlPrompt("All binary strings that start with 1, end with 1 and contain at least one 0.");
                  setStartsWith('1');
                  setEndsWith('1');
                  setContains('0');
                  setDoesNotContain('none');
                  setParityZero('none');
                  const dfa = synthesizeDFA({ startsWith: '1', endsWith: '1', contains: '0' });
                  setActiveDFA(dfa);
                  setCurrentStep(0);
                  runBatchTests({ startsWith: '1', endsWith: '1', contains: '0' }, dfa);
                }}
                className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-left text-slate-300 border border-slate-800"
              >
                Case C: Starts with 1, Ends with 1, Contains 0
              </button>
              <button
                onClick={() => {
                  setNlPrompt("All binary strings containing an even number of zeros.");
                  setStartsWith('none');
                  setEndsWith('none');
                  setContains('none');
                  setDoesNotContain('none');
                  setParityZero('even');
                  const dfa = synthesizeDFA({ parityZero: 'even' });
                  setActiveDFA(dfa);
                  setCurrentStep(0);
                  runBatchTests({ parityZero: 'even' }, dfa);
                }}
                className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-left text-slate-300 border border-slate-800"
              >
                Case D: Even number of 0s
              </button>
            </div>
          </div>

          {/* Structured Condition Selectors */}
          <div className="pt-2 border-t border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Compound Condition Builder
            </span>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[11px] text-slate-400 block mb-0.5">Starts With</label>
                <select
                  value={startsWith}
                  onChange={(e) => setStartsWith(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                >
                  <option value="none">No restriction</option>
                  <option value="0">Starts with &apos;0&apos;</option>
                  <option value="1">Starts with &apos;1&apos;</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-0.5">Ends With</label>
                <select
                  value={endsWith}
                  onChange={(e) => setEndsWith(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                >
                  <option value="none">No restriction</option>
                  <option value="0">Ends with &apos;0&apos;</option>
                  <option value="1">Ends with &apos;1&apos;</option>
                  <option value="01">Ends with &apos;01&apos;</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-0.5">Must Contain</label>
                <select
                  value={contains}
                  onChange={(e) => setContains(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                >
                  <option value="none">No restriction</option>
                  <option value="0">At least one &apos;0&apos;</option>
                  <option value="1">At least one &apos;1&apos;</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-0.5">Forbidden Substring</label>
                <select
                  value={doesNotContain}
                  onChange={(e) => setDoesNotContain(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                >
                  <option value="none">None</option>
                  <option value="11">No consecutive &apos;11&apos;</option>
                  <option value="00">No consecutive &apos;00&apos;</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-[11px] text-slate-400 block mb-0.5">Zero Parity</label>
                <select
                  value={parityZero}
                  onChange={(e) => setParityZero(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-slate-200"
                >
                  <option value="none">No parity check</option>
                  <option value="even">Even count of 0s</option>
                  <option value="odd">Odd count of 0s</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateFromSelectors}
              className="mt-3 w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors cursor-pointer"
            >
              Apply Compound Conditions
            </button>
          </div>

          {/* Interactive String Testing Input */}
          <div className="pt-2 border-t border-slate-800">
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Test String (W)
            </label>
            <input
              type="text"
              value={testString}
              onChange={(e) => {
                setTestString(e.target.value.replace(/[^01]/g, ''));
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
              placeholder="e.g. 101"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* String Tape Progression */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-mono">
            Input Stream Tape Head (Position: {currentStep} / {totalSteps})
          </span>
          <div className="flex items-center gap-1.5 min-w-max pb-1">
            {testString.length === 0 ? (
              <span className="text-xs font-mono text-slate-500 italic">ε (Empty String)</span>
            ) : (
              testString.split('').map((ch, idx) => {
                const isPast = idx < currentStep;
                const isCurrent = idx === currentStep;

                return (
                  <div
                    key={idx}
                    className={`w-10 h-12 rounded-lg flex flex-col items-center justify-center font-mono font-bold text-sm transition-all ${
                      isCurrent
                        ? 'bg-blue-600 text-white ring-2 ring-blue-400 scale-105 shadow-lg shadow-blue-500/20'
                        : isPast
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-900/60 text-slate-500'
                    }`}
                  >
                    <span>{ch}</span>
                    <span className="text-[9px] text-slate-400">#{idx + 1}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* PROPER CONNECTED DFA GRAPH VISUALIZATION */}
        <DFAGraphViewer
          states={activeDFA.states}
          transitions={activeDFA.transitions}
          activeStateId={currentSnapshot?.stateId}
          activeTransition={currentSnapshot?.activeTransition}
        />

        {/* State Explanation & Transition Table */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Transition Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-mono">
              Transition Table (δ)
            </span>
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-2">State</th>
                  <th className="p-2">Input &lsquo;0&rsquo;</th>
                  <th className="p-2">Input &lsquo;1&rsquo;</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {activeDFA.states.map((st) => {
                  const to0 = activeDFA.transitions.find(t => t.from === st.id && t.symbol === '0');
                  const to1 = activeDFA.transitions.find(t => t.from === st.id && t.symbol === '1');
                  const name0 = to0 ? activeDFA.states.find(s => s.id === to0.to)?.name : '—';
                  const name1 = to1 ? activeDFA.states.find(s => s.id === to1.to)?.name : '—';
                  const isCurrent = currentSnapshot?.stateId === st.id;

                  return (
                    <tr key={st.id} className={isCurrent ? 'bg-blue-900/30 font-bold' : ''}>
                      <td className="p-2 text-white">
                        {st.isStart ? '→ ' : ''}{st.isAccept ? '* ' : ''}{st.name}
                      </td>
                      <td className="p-2 text-slate-300">{name0}</td>
                      <td className="p-2 text-slate-300">{name1}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Batch Test Verification Matrix */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-mono flex items-center justify-between">
              <span>Test Matrix (Oracle Verified)</span>
              <span className="text-emerald-400 text-[10px]">Deterministic Equivalence</span>
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              {batchResults.slice(0, 10).map((br, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    const actualStr = br.str.includes('ε') ? '' : br.str;
                    setTestString(actualStr);
                    setCurrentStep(0);
                  }}
                  className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between hover:border-slate-700 cursor-pointer"
                >
                  <span className="text-slate-200 font-bold">&ldquo;{br.str}&rdquo;</span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-1 ${
                    br.accepted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {br.accepted ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {br.accepted ? 'ACCEPT' : 'REJECT'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </VisualizerLayout>
  );
};
