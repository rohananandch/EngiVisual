import React, { useMemo, useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

type ListType = 'singly' | 'doubly' | 'circular';

const defaultValues = [10, 20, 30, 40];

export const LinkedListPage: React.FC = () => {
  const [listType, setListType] = useState<ListType>('singly');
  const [values, setValues] = useState<number[]>(defaultValues);
  const [valueInput, setValueInput] = useState<string>('25');
  const [positionInput, setPositionInput] = useState<string>('2');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [history, setHistory] = useState<string[]>([
    'List initialized with values 10 → 20 → 30 → 40.'
  ]);

  const totalSteps = Math.max(0, history.length - 1);
  const currentMessage = history[Math.min(currentStep, history.length - 1)] ?? history[0];

  React.useEffect(() => {
    let timer: number | undefined;
    if (isPlaying) {
      timer = window.setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= history.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    return () => window.clearInterval(timer);
  }, [history.length, isPlaying, speed]);

  const performOperation = (op: 'insert-front' | 'insert-end' | 'insert-pos' | 'delete-front' | 'delete-end' | 'delete-pos' | 'search' | 'update' | 'reverse') => {
    const currentValues = [...values];
    let nextValues = currentValues;
    let message = '';

    if (op === 'insert-front') {
      const v = Number(valueInput) || 0;
      nextValues = [v, ...currentValues];
      message = `Inserted ${v} at the beginning.`;
    } else if (op === 'insert-end') {
      const v = Number(valueInput) || 0;
      nextValues = [...currentValues, v];
      message = `Inserted ${v} at the end.`;
    } else if (op === 'insert-pos') {
      const v = Number(valueInput) || 0;
      const pos = Math.max(0, Math.min(currentValues.length, Number(positionInput) || 0));
      nextValues = [...currentValues.slice(0, pos), v, ...currentValues.slice(pos)];
      message = `Inserted ${v} at position ${pos}.`;
    } else if (op === 'delete-front') {
      nextValues = currentValues.slice(1);
      message = 'Deleted the first node.';
    } else if (op === 'delete-end') {
      nextValues = currentValues.slice(0, -1);
      message = 'Deleted the last node.';
    } else if (op === 'delete-pos') {
      const pos = Math.max(0, Math.min(currentValues.length - 1, Number(positionInput) || 0));
      nextValues = currentValues.filter((_, index) => index !== pos);
      message = `Deleted the element at position ${pos}.`;
    } else if (op === 'search') {
      const target = Number(valueInput) || 0;
      const found = currentValues.includes(target) ? `Element ${target} exists in the structure.` : `Element ${target} was not found.`;
      setHistory(prev => [...prev, found]);
      setCurrentStep(prev => prev + 1);
      setIsPlaying(false);
      return;
    } else if (op === 'update') {
      const target = Number(valueInput) || 0;
      const pos = Math.max(0, Math.min(currentValues.length - 1, Number(positionInput) || 0));
      nextValues = currentValues.map((item, index) => (index === pos ? target : item));
      message = `Updated position ${pos} to ${target}.`;
    } else if (op === 'reverse') {
      nextValues = [...currentValues].reverse();
      message = 'Reversed the list order.';
    }

    const nextHistory = [...history, message];
    setHistory(nextHistory);
    setValues(nextValues);
    setCurrentStep(nextHistory.length - 1);
    setIsPlaying(false);
  };

  const highlightValue = useMemo(() => {
    const chosen = Number(positionInput) || 0;
    return values[chosen] ?? values[0];
  }, [positionInput, values]);

  const renderNode = (value: number, index: number) => {
    const isActive = highlightValue === value && index === (Number(positionInput) || 0) % Math.max(1, values.length);
    const borderColor = listType === 'doubly' ? '#a78bfa' : listType === 'circular' ? '#fbbf24' : '#60a5fa';

    return (
      <div key={`${value}-${index}`} className="flex items-center gap-3">
        <div
          className="min-w-[72px] h-[46px] rounded-xl border-2 flex items-center justify-center text-sm font-bold shadow-lg"
          style={{ backgroundColor: isActive ? '#1d4ed8' : '#0f172a', borderColor }}
        >
          {value}
        </div>
        {index < values.length - 1 && (
          <div className="flex items-center gap-2 text-slate-400">
            <span className="font-mono text-[10px]">{listType === 'doubly' ? 'NEXT' : '→'}</span>
            <div className="w-8 h-0.5 bg-slate-600" />
          </div>
        )}
      </div>
    );
  };

  return (
    <VisualizerLayout
      title="Linked List Operations"
      subject="Data Structures & Algorithms"
      description="Insert, delete, search, reverse, and traverse singly, doubly, and circular linked lists with connected-node visuals."
      timeComplexity="O(n)"
      spaceComplexity="O(n)"
      isPlaying={isPlaying}
      onPlayToggle={() => setIsPlaying(!isPlaying)}
      onReset={() => {
        setIsPlaying(false);
        setValues(defaultValues);
        setHistory(['List reset to 10 → 20 → 30 → 40.']);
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
      explanationText="Linked lists represent ordered data using node-by-node pointer connections. Singly linked lists move forward, doubly linked lists maintain bidirectional links, and circular lists reconnect the tail to the head."
      events={history.slice(0, currentStep + 1)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Linked List Type</label>
            <div className="grid grid-cols-3 gap-2">
              {(['singly', 'doubly', 'circular'] as ListType[]).map(type => (
                <button
                  key={type}
                  onClick={() => {
                    setListType(type);
                    setCurrentStep(0);
                    setIsPlaying(false);
                  }}
                  className={`px-2 py-2 rounded-lg text-[11px] font-semibold ${
                    listType === type ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300 border border-slate-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Value</label>
            <input
              value={valueInput}
              onChange={event => setValueInput(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Position</label>
            <input
              value={positionInput}
              onChange={event => setPositionInput(event.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button onClick={() => performOperation('insert-front')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Insert Front</button>
            <button onClick={() => performOperation('insert-end')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Insert End</button>
            <button onClick={() => performOperation('insert-pos')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Insert At Pos</button>
            <button onClick={() => performOperation('delete-front')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Delete Front</button>
            <button onClick={() => performOperation('delete-end')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Delete End</button>
            <button onClick={() => performOperation('delete-pos')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Delete At Pos</button>
            <button onClick={() => performOperation('search')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Search</button>
            <button onClick={() => performOperation('update')} className="rounded-lg bg-slate-800 hover:bg-slate-700 p-2">Update</button>
            <button onClick={() => performOperation('reverse')} className="col-span-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 p-2 text-white">Reverse List</button>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <div className="flex items-center gap-3 flex-wrap py-3">
            {values.length === 0 ? (
              <span className="text-slate-500 italic">Empty list</span>
            ) : (
              values.map((value, index) => renderNode(value, index))
            )}
            {listType === 'circular' && values.length > 0 && (
              <div className="ml-2 text-xs text-amber-300 font-mono">tail → head</div>
            )}
          </div>

          {listType === 'doubly' && (
            <div className="mt-3 rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs font-mono text-slate-300">
              <div className="flex flex-wrap gap-3">
                {values.map((value, index) => (
                  <div key={`${value}-meta-${index}`} className="rounded bg-slate-800 px-2 py-1">
                    {index === 0 ? 'HEAD' : 'PREV'} → {value} → {index === values.length - 1 ? 'TAIL' : 'NEXT'}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </VisualizerLayout>
  );
};
