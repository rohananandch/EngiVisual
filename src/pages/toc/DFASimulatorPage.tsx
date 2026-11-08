import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

interface DFATransition {
  from: string;
  symbol: string;
  to: string;
}

export const DFASimulatorPage: React.FC = () => {
  const [states] = useState<string[]>(['q0', 'q1', 'q2']);
  const [startState, setStartState] = useState<string>('q0');
  const [acceptStates, setAcceptStates] = useState<string[]>(['q2']);
  const [transitions] = useState<DFATransition[]>([
    { from: 'q0', symbol: '0', to: 'q0' },
    { from: 'q0', symbol: '1', to: 'q1' },
    { from: 'q1', symbol: '0', to: 'q0' },
    { from: 'q1', symbol: '1', to: 'q2' },
    { from: 'q2', symbol: '0', to: 'q2' },
    { from: 'q2', symbol: '1', to: 'q2' }
  ]);

  const [testString, setTestString] = useState<string>('010110');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Compute trace of states
  const trace = React.useMemo(() => {
    const list: { state: string; char: string | null; valid: boolean }[] = [];
    let curr = startState;
    list.push({ state: curr, char: null, valid: true });

    for (let i = 0; i < testString.length; i++) {
      const char = testString[i];
      const trans = transitions.find(t => t.from === curr && t.symbol === char);
      if (trans) {
        curr = trans.to;
        list.push({ state: curr, char, valid: true });
      } else {
        list.push({ state: 'TRAP/DEAD', char, valid: false });
        break;
      }
    }
    return list;
  }, [testString, startState, transitions]);

  const totalSteps = testString.length;
  const currentSnapshot = trace[Math.min(currentStep, trace.length - 1)];
  const isFinished = currentStep === totalSteps;
  const isAccepted = isFinished && acceptStates.includes(currentSnapshot.state);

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

  return (
    <VisualizerLayout
      title="Deterministic Finite Automaton (DFA)"
      subject="Theory of Computation"
      description="Simulate DFA state machines step-by-step. Verify string acceptance, observe state transitions, and test formal language membership."
      timeComplexity="O(|W|)"
      spaceComplexity="O(1)"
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
      onSeek={(step) => {
        setIsPlaying(false);
        setCurrentStep(step);
      }}
      statusText={
        isFinished
          ? isAccepted
            ? 'STRING ACCEPTED ✓'
            : 'STRING REJECTED ✗'
          : `Active State: ${currentSnapshot.state}`
      }
      explanationText="A DFA M = (Q, Σ, δ, q0, F) processes input string W. If the automaton halts in an accept state q ∈ F after consuming W, W ∈ L(M)."
      events={trace.slice(0, currentStep + 1).map((t, idx) => 
        idx === 0 
          ? `Initial state set to ${t.state}` 
          : `Read '${t.char}' → Transitioned to state ${t.state}`
      )}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Input String to Test (W)
            </label>
            <input
              type="text"
              value={testString}
              onChange={(e) => {
                setTestString(e.target.value.replace(/[^01]/g, ''));
                setCurrentStep(0);
                setIsPlaying(false);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-blue-500"
              placeholder="e.g. 010110"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Start State: {startState}
            </label>
            <select
              value={startState}
              onChange={(e) => {
                setStartState(e.target.value);
                setCurrentStep(0);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            >
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Accepting / Final States (F)
            </label>
            <div className="flex gap-2">
              {states.map(s => (
                <button
                  key={s}
                  onClick={() => {
                    setAcceptStates(prev => 
                      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
                    );
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                    acceptStates.includes(s)
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 text-slate-400 border border-slate-700'
                  }`}
                >
                  {s} {acceptStates.includes(s) ? '✓' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Quick presets */}
          <div className="pt-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Automata Presets
            </span>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              <button
                onClick={() => {
                  setTestString('01011');
                  setAcceptStates(['q2']);
                  setCurrentStep(0);
                }}
                className="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
              >
                Accepts strings containing &ldquo;11&rdquo;
              </button>
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-8">
        {/* String tape stream */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-mono">
            Input Tape Head
          </span>
          <div className="flex items-center gap-1.5 min-w-max pb-1">
            {testString.split('').map((ch, idx) => {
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
            })}
          </div>
        </div>

        {/* State nodes visualization */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-8 flex items-center justify-around min-h-[220px]">
          {states.map((st) => {
            const isActive = currentSnapshot.state === st;
            const isAccept = acceptStates.includes(st);
            const isInitial = startState === st;

            return (
              <div key={st} className="flex flex-col items-center relative group">
                {isInitial && (
                  <span className="text-[10px] font-mono text-blue-400 absolute -top-5 uppercase font-bold">
                    Start →
                  </span>
                )}
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center font-mono font-extrabold text-lg transition-all duration-300 ${
                    isActive
                      ? 'bg-blue-600 text-white ring-4 ring-blue-400/80 scale-110 shadow-xl shadow-blue-500/30'
                      : 'bg-slate-950 text-slate-300 border-2 border-slate-700'
                  } ${isAccept ? 'border-double border-4' : ''}`}
                >
                  {st}
                </div>
                <span className="text-xs font-mono text-slate-400 mt-2">
                  {isAccept ? 'Accept State' : 'State'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Transition Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-mono">
            State Transition Table (δ)
          </span>
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2">Current State</th>
                <th className="p-2">Input &lsquo;0&rsquo;</th>
                <th className="p-2">Input &lsquo;1&rsquo;</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {states.map((st) => {
                const to0 = transitions.find(t => t.from === st && t.symbol === '0')?.to || '—';
                const to1 = transitions.find(t => t.from === st && t.symbol === '1')?.to || '—';
                const isCurrent = currentSnapshot.state === st;

                return (
                  <tr key={st} className={isCurrent ? 'bg-blue-900/30 font-bold' : ''}>
                    <td className="p-2 text-white">
                      {startState === st ? '→ ' : ''}{acceptStates.includes(st) ? '* ' : ''}{st}
                    </td>
                    <td className="p-2 text-slate-300">{to0}</td>
                    <td className="p-2 text-slate-300">{to1}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </VisualizerLayout>
  );
};
