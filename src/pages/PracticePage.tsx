import React, { useState } from 'react';
import { CheckCircle2, XCircle, Award, RotateCcw } from 'lucide-react';

interface Question {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'q1',
    subject: 'Operating Systems',
    question: 'In Round Robin scheduling with a time quantum of 4ms, what phenomenon occurs if the time quantum is made exceptionally large (e.g. 1000ms)?',
    options: [
      'It degrades into First-Come First-Served (FCFS)',
      'It degrades into Shortest Job First (SJF)',
      'Starvation occurs for I/O bound processes',
      'The CPU utilization drops to zero'
    ],
    correctAnswer: 0,
    explanation: 'When the time quantum is larger than the longest burst time of any process, each process finishes completely without preemption, behaving exactly like FCFS.'
  },
  {
    id: 'q2',
    subject: 'Operating Systems',
    question: 'Which page replacement algorithm can suffer from Belady\'s Anomaly (more frame allocation causing more page faults)?',
    options: [
      'LRU (Least Recently Used)',
      'FIFO (First-In, First-Out)',
      'Optimal Page Replacement',
      'Stack-based algorithms'
    ],
    correctAnswer: 1,
    explanation: 'FIFO is not a stack algorithm; allocating additional frames can paradoxically increase page faults on certain reference strings (e.g., 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5).'
  },
  {
    id: 'q3',
    subject: 'Data Structures & Algorithms',
    question: 'What is the worst-case time complexity of QuickSort when the pivot chosen is always the smallest or largest element?',
    options: [
      'O(n log n)',
      'O(n)',
      'O(n²)',
      'O(log n)'
    ],
    correctAnswer: 2,
    explanation: 'When the partition is extremely unbalanced (e.g., sizes 0 and n-1), recurrence T(n) = T(n-1) + O(n) results in O(n²) worst-case execution time.'
  },
  {
    id: 'q4',
    subject: 'Theory of Computation',
    question: 'What is the maximum number of states in a minimal DFA equivalent to an NFA with n states?',
    options: [
      'n',
      '2ⁿ',
      'n²',
      'n!'
    ],
    correctAnswer: 1,
    explanation: 'Using the subset construction method, the power set of n states contains at most 2ⁿ distinct subsets/states.'
  }
];

export const PracticePage: React.FC = () => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);

  const handleSelect = (qId: string, optIdx: number) => {
    if (showResults) return;
    setSelectedAnswers(prev => ({ ...prev, [qId]: optIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    SAMPLE_QUESTIONS.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) score++;
    });
    return score;
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-800 pb-6 flex items-end justify-between">
        <div>
          <div className="text-xs font-mono font-semibold text-amber-400 uppercase tracking-wider mb-2">
            Self-Assessment & GATE Practice
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Interactive Concept Quizzes
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Predict algorithm states, test theoretical understanding, and verify derivations with immediate feedback.
          </p>
        </div>

        {showResults && (
          <button
            onClick={resetQuiz}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Quiz
          </button>
        )}
      </div>

      {showResults && (
        <div className="bg-gradient-to-r from-blue-900/30 to-indigo-900/30 border border-blue-500/30 rounded-2xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-xl text-white">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Assessment Complete</h3>
              <p className="text-xs text-slate-300">
                You scored <span className="text-blue-400 font-bold">{calculateScore()}</span> out of {SAMPLE_QUESTIONS.length} ({Math.round((calculateScore() / SAMPLE_QUESTIONS.length) * 100)}%)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-6">
        {SAMPLE_QUESTIONS.map((q, idx) => {
          const userAns = selectedAnswers[q.id];
          const isCorrect = userAns === q.correctAnswer;

          return (
            <div
              key={q.id}
              className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-blue-400 uppercase font-semibold">
                  Question {idx + 1} • {q.subject}
                </span>
                {showResults && (
                  <span className={`text-xs font-semibold flex items-center gap-1 ${
                    isCorrect ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> Incorrect
                      </>
                    )}
                  </span>
                )}
              </div>

              <h2 className="text-sm font-bold text-white leading-relaxed">
                {q.question}
              </h2>

              <div className="space-y-2 pt-2">
                {q.options.map((opt, optIdx) => {
                  let optStyle = "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700";
                  if (userAns === optIdx) {
                    optStyle = "bg-blue-600/20 border-blue-500 text-blue-200";
                  }
                  if (showResults) {
                    if (optIdx === q.correctAnswer) {
                      optStyle = "bg-emerald-600/20 border-emerald-500 text-emerald-300 font-semibold";
                    } else if (userAns === optIdx && !isCorrect) {
                      optStyle = "bg-rose-600/20 border-rose-500 text-rose-300 line-through";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex items-center justify-between ${optStyle}`}
                    >
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {showResults && (
                <div className="pt-3 border-t border-slate-800 text-xs text-slate-300 bg-slate-900/50 p-3 rounded-xl">
                  <span className="font-semibold text-blue-400 block mb-1">Explanation:</span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!showResults && (
        <div className="pt-4 flex justify-end">
          <button
            onClick={() => setShowResults(true)}
            disabled={Object.keys(selectedAnswers).length === 0}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-semibold text-xs transition-colors shadow-lg shadow-blue-500/20"
          >
            Submit Answers
          </button>
        </div>
      )}
    </div>
  );
};
