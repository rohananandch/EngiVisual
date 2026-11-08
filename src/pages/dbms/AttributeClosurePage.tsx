import React, { useMemo, useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

type FD = { left: string[]; right: string[] };

function parseRelation(relationText: string): string[] {
  const match = relationText.match(/R\(([^)]+)\)/i);
  if (!match) return ['A', 'B', 'C', 'D'];
  return match[1].split(',').map(part => part.trim());
}

function parseFDs(text: string): FD[] {
  return text
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [leftText, rightText] = line.split('->').map(part => part.trim());
      return {
        left: leftText.split(/\s*[, ]\s*/).filter(Boolean),
        right: rightText.split(/\s*[, ]\s*/).filter(Boolean),
      };
    });
}

function closureOf(attributes: string[], fds: FD[]): string[] {
  const result = new Set(attributes);
  let changed = true;

  while (changed) {
    changed = false;
    for (const fd of fds) {
      const lhs = new Set(fd.left);
      if ([...lhs].every(item => result.has(item))) {
        const before = result.size;
        for (const attr of fd.right) result.add(attr);
        if (result.size !== before) changed = true;
      }
    }
  }

  return [...result].sort();
}

export const AttributeClosurePage: React.FC = () => {
  const [relationText, setRelationText] = useState<string>('R(A, B, C, D)');
  const [fdText, setFDText] = useState<string>('A -> B\nB -> C\nAC -> D');
  const [selectedSet, setSelectedSet] = useState<string>('A');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const attributes = useMemo(() => parseRelation(relationText), [relationText]);
  const fds = useMemo(() => parseFDs(fdText), [fdText]);
  const closure = useMemo(() => closureOf(selectedSet.split(',').map(part => part.trim()).filter(Boolean), fds), [fds, selectedSet]);
  const allAttributes = useMemo(() => closureOf(attributes, fds), [attributes, fds]);
  const candidateKeys = useMemo(() => {
    const keys: string[][] = [];
    const walk = (options: string[], index: number, chosen: string[]) => {
      if (index === options.length) {
        const value = closureOf(chosen, fds);
        if (value.length === attributes.length && chosen.length > 0) keys.push([...chosen]);
        return;
      }
      walk(options, index + 1, chosen);
      walk(options, index + 1, [...chosen, options[index]]);
    };
    walk(attributes, 0, []);
    const minimalLengths = keys.length === 0 ? [Infinity] : keys.map(key => key.length);
    const minLength = Math.min(...minimalLengths);
    return keys.filter(key => key.length === minLength);
  }, [attributes, fds]);

  const totalSteps = 2;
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

  const currentMessage = currentStep === 0
    ? `Closure(${selectedSet}) = { ${closure.join(', ')} }.`
    : `Relation closure = { ${allAttributes.join(', ')} }. Candidate keys are { ${candidateKeys.flat().join(', ') || 'none'} }.`;

  return (
    <VisualizerLayout
      title="Functional Dependencies & Attribute Closure"
      subject="Database Management Systems"
      description="Compute closure, identify candidate keys, and reason about prime/non-prime attributes for a relation and dependency set."
      timeComplexity="O(n × f)"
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
      statusText={currentMessage}
      explanationText="Attribute closure X+ is the set of all attributes derivable from X using the given functional dependencies. A candidate key is a minimal set of attributes whose closure equals the full relation."
      events={[`Closure(${selectedSet}) = { ${closure.join(', ')} }`, `Candidate key analysis: { ${candidateKeys.flat().join(', ') || 'none'} }`]}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Relation</label>
            <input
              value={relationText}
              onChange={event => setRelationText(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Functional Dependencies</label>
            <textarea
              rows={6}
              value={fdText}
              onChange={event => setFDText(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-100 resize-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Attribute Set to Close</label>
            <input
              value={selectedSet}
              onChange={event => setSelectedSet(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-mono">Closure</div>
          <div className="text-lg font-bold text-emerald-300">{closure.join(', ') || '∅'}</div>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 overflow-x-auto">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-mono">FD Summary</div>
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="text-slate-400">
                <th className="p-2">Left</th>
                <th className="p-2">Right</th>
              </tr>
            </thead>
            <tbody>
              {fds.map((fd, index) => (
                <tr key={`${fd.left.join('')}-${index}`} className="border-t border-slate-800">
                  <td className="p-2 text-sky-300">{fd.left.join(', ')}</td>
                  <td className="p-2 text-amber-300">{fd.right.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </VisualizerLayout>
  );
};
