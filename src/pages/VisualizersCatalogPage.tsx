import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../data/subjects';
import { Search, ArrowRight } from 'lucide-react';

export const VisualizersCatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [search, setSearch] = useState('');

  const allVisualizers = SUBJECTS.flatMap(s => 
    s.availableVisualizers.map(v => ({
      ...v,
      subjectId: s.id,
      subjectName: s.name,
      subjectCode: s.code
    }))
  );

  const filtered = allVisualizers.filter(v => {
    const matchesSubject = selectedSubject === 'all' || v.subjectId === selectedSubject;
    const matchesSearch = 
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.description.toLowerCase().includes(search.toLowerCase()) ||
      v.subjectName.toLowerCase().includes(search.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-8">
        <div>
          <div className="text-xs font-mono font-semibold text-blue-400 uppercase tracking-wider mb-2">
            Simulation Library
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            All Interactive Visualizers
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-2xl">
            Choose from dozens of interactive engineering modules. Step through operations, adjust execution speeds, and inspect mathematical states.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search algorithms or concepts..."
            className="w-full bg-[#111827] border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Filter Tabs by Subject */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedSubject('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            selectedSubject === 'all'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-[#111827] text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          All Subjects ({allVisualizers.length})
        </button>
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedSubject(s.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedSubject === s.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'bg-[#111827] text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {s.code} ({s.availableVisualizers.length})
          </button>
        ))}
      </div>

      {/* Visualizers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((vis) => {
          const isComingSoon = vis.status === 'coming-soon';
          const badgeClasses = isComingSoon
            ? 'text-amber-300 bg-amber-500/10 border border-amber-500/20'
            : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';

          return (
            <div
              key={vis.path}
              onClick={() => navigate(isComingSoon ? '/' : vis.path)}
              className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-500/50 transition-all hover:-translate-y-1 group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded">
                    {vis.subjectCode}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${badgeClasses}`}>
                    {isComingSoon ? 'Coming Soon' : (vis.badge || 'Ready')}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                  {vis.title}
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  {vis.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-mono">
                  {isComingSoon ? 'Upcoming' : 'Client Simulation'}
                </span>
                <Link
                  to={isComingSoon ? '/' : vis.path}
                  onClick={(event) => {
                    if (isComingSoon) {
                      event.preventDefault();
                      navigate('/');
                    }
                  }}
                  className="py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>{isComingSoon ? 'Home' : 'Launch'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
