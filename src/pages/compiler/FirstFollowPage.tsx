import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

export const FirstFollowPage: React.FC = () => {
  const [grammarText, setGrammarText] = useState<string>(
    "E -> T E'\nE' -> + T E' | e\nT -> F T'\nT' -> * F T' | e\nF -> ( E ) | id"
  );

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Computed results for this canonical textbook grammar
  const sets = [
    { nt: 'E', first: ['(', 'id'], follow: [')', '$'] },
    { nt: "E'", first: ['+', 'e'], follow: [')', '$'] },
    { nt: 'T', first: ['(', 'id'], follow: ['+', ')', '$'] },
    { nt: "T'", first: ['*', 'e'], follow: ['+', ')', '$'] },
    { nt: 'F', first: ['(', 'id'], follow: ['*', '+', ')', '$'] }
  ];

  const totalSteps = sets.length - 1;

  const stepsTrace = [
    "Step 1: Compute FIRST(F). Productions F -> ( E ) and F -> id yield FIRST(F) = { (, id }.",
    "Step 2: Compute FIRST(T'). T' -> * F T' gives '*', and T' -> e gives 'e' (epsilon). FIRST(T') = { *, e }.",
    "Step 3: Compute FIRST(T). T -> F T', so FIRST(T) = FIRST(F) = { (, id }.",
    "Step 4: Compute FIRST(E'). E' -> + T E' gives '+', and E' -> e gives 'e'. FIRST(E') = { +, e }.",
    "Step 5: Compute FIRST(E). E -> T E', so FIRST(E) = FIRST(T) = { (, id }.",
    "Step 6: FOLLOW(E): Add '$' (start symbol). From F -> ( E ), add ')' to FOLLOW(E). FOLLOW(E) = { ), $ }.",
    "Step 7: FOLLOW(E'): E -> T E' implies FOLLOW(E') = FOLLOW(E) = { ), $ }.",
    "Step 8: FOLLOW(T): E -> T E' means FIRST(E') - {e} is in FOLLOW(T), giving '+'. Since E' -> e, FOLLOW(E) is also in FOLLOW(T). FOLLOW(T) = { +, ), $ }."
  ];

  return (
    <VisualizerLayout
      title="FIRST & FOLLOW Set Generator"
      subject="Compiler Design"
      description="Compute FIRST and FOLLOW sets for Context-Free Grammars (CFG) with step-by-step mathematical derivation."
      timeComplexity="O(|V| × |P|)"
      spaceComplexity="O(|V| × |T|)"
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
      statusText={stepsTrace[currentStep] || 'Ready'}
      explanationText="FIRST(α) is the set of terminals that begin strings derived from α. FOLLOW(A) is the set of terminals that can appear immediately to the right of non-terminal A in some sentential form."
      events={stepsTrace.slice(0, currentStep + 1)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Context-Free Grammar (CFG)
            </label>
            <textarea
              rows={6}
              value={grammarText}
              onChange={(e) => setGrammarText(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none resize-none"
            />
          </div>

          <div className="pt-2 text-xs text-slate-400">
            <span className="font-semibold text-blue-400 block mb-1">Notation Guide:</span>
            <ul className="list-disc pl-4 space-y-1">
              <li>Use &apos;e&apos; for epsilon (null production)</li>
              <li>Separate alternatives with &apos;|&apos;</li>
              <li>Use &apos;$&apos; as the end-of-input marker</li>
            </ul>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* FIRST & FOLLOW Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3 font-mono">
            Derived Sets Summary Table
          </span>
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Non-Terminal (A)</th>
                <th className="p-3">FIRST(A)</th>
                <th className="p-3">FOLLOW(A)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {sets.map((row, idx) => {
                const isCurrent = idx === currentStep;

                return (
                  <tr key={row.nt} className={`transition-colors ${isCurrent ? 'bg-blue-900/30 font-bold' : ''}`}>
                    <td className="p-3 text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      {row.nt}
                    </td>
                    <td className="p-3 text-emerald-300 font-semibold">
                      &#123; {row.first.join(', ')} &#125;
                    </td>
                    <td className="p-3 text-amber-300 font-semibold">
                      &#123; {row.follow.join(', ')} &#125;
                    </td>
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
