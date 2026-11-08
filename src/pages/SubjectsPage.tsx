import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SUBJECTS } from '../data/subjects';
import { ArrowRight, Search } from 'lucide-react';

export const SubjectsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [filter, setFilter] = useState('');

  const selectedSubject = id ? SUBJECTS.find(s => s.id === id) : null;

  const filteredSubjects = SUBJECTS.filter(s => 
    s.name.toLowerCase().includes(filter.toLowerCase()) ||
    s.code.toLowerCase().includes(filter.toLowerCase()) ||
    s.description.toLowerCase().includes(filter.toLowerCase())
  );

  const getReadyVisualizers = (subject: typeof SUBJECTS[number]) =>
    subject.availableVisualizers.filter(v => v.status === 'ready');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-8">
        <div>
          <div className="text-xs font-mono font-semibold text-blue-400 uppercase tracking-wider mb-2">
            Engineering Curriculum Catalog
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {selectedSubject ? selectedSubject.name : 'Engineering Disciplines'}
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-2xl">
            {selectedSubject 
              ? selectedSubject.description 
              : 'Browse visualizers across foundational Computer Science and Engineering courses. Every module includes interactive parameter controls and step-by-step state animations.'}
          </p>
        </div>

        {!selectedSubject && (
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter subjects..."
              className="w-full bg-[#111827] border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* If a single subject is selected via URL /subjects/:id */}
      {selectedSubject ? (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <Link to="/subjects" className="text-xs text-blue-400 hover:underline">
              ← Back to all subjects
            </Link>
            <span className="text-xs font-mono text-slate-400">
              {getReadyVisualizers(selectedSubject).length} Visualizers Available
            </span>
          </div>

          {getReadyVisualizers(selectedSubject).length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 text-sm text-slate-300">
              This subject is being prepared for launch. Current visualizers are coming soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getReadyVisualizers(selectedSubject).map((vis) => (
                <div
                  key={vis.id}
                  className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-500/50 transition-all hover:-translate-y-1 group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {vis.badge || 'Ready'}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                      {vis.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {vis.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800">
                    <Link
                      to={vis.path}
                      className="w-full py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Launch Visualizer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* All Subjects view */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredSubjects.map((subj) => (
            <div
              key={subj.id}
              className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition-all hover:-translate-y-1 shadow-lg group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded">
                    {subj.code}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {getReadyVisualizers(subj).length} Visualizers
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                  {subj.name}
                </h2>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {subj.description}
                </p>

                {/* Sub-visualizers list preview */}
                {(() => {
                  const readyVisualizers = getReadyVisualizers(subj);
                  if (readyVisualizers.length === 0) {
                    return (
                      <div className="mt-4 pt-3 border-t border-slate-800/80">
                        <span className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider block">
                          Coming Soon
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                        Available Modules
                      </span>
                      {readyVisualizers.slice(0, 3).map((v) => (
                        <div key={v.id} className="text-xs text-slate-300 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                          <span className="truncate">{v.title}</span>
                        </div>
                      ))}
                      {readyVisualizers.length > 3 && (
                        <div className="text-[11px] text-slate-500 italic">
                          +{readyVisualizers.length - 3} more simulations
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <Link
                  to={`/subjects/${subj.id}`}
                  className="w-full py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Explore All {subj.code} Visualizers</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
