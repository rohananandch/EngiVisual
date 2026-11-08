import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  Cpu, 
  Layers, 
  Database, 
  CheckCircle2, 
  Flame, 
  Activity
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';

export const HomePage: React.FC = () => {
  return (
    <div className="space-y-24 pb-20">
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden">
        {/* Background visual glow / grid */}
        <div className="absolute inset-0 pointer-events-none -z-10">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-blue-600/15 to-indigo-600/10 blur-[130px] rounded-full"></div>
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-8 animate-fade-in">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Interactive Engineering Education</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-tight sm:leading-none">
            Understand Engineering.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-400">
              One Visualization
            </span>{' '}
            at a Time.
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed">
            Explore algorithms, simulate complex computer systems, and master core concepts through interactive visual learning — not static notes or lectures.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/visualizers"
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-xl shadow-blue-500/25 flex items-center gap-2.5 transition-all group"
            >
              <span>Explore Visualizers</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/subjects"
              className="px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-semibold text-sm flex items-center gap-2 transition-colors"
            >
              <Layers className="w-4 h-4 text-blue-400" />
              <span>Browse All Subjects</span>
            </Link>
          </div>

          {/* Hero Interactive Simulation Preview Mockup */}
          <div className="mt-16 max-w-5xl mx-auto bg-[#111827] border border-slate-800 rounded-2xl shadow-2xl p-4 sm:p-6 text-left relative overflow-hidden group">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
                <span className="ml-2 text-xs font-mono text-slate-400">
                  interactive_runtime://os-scheduling-and-paging
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Live Engine
                </span>
              </div>
            </div>

            {/* Quick Demo Preview: CPU Scheduling Gantt Bar */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>SIMULATION PREVIEW: Round Robin (Quantum = 2ms)</span>
                <span className="text-emerald-400">Makespan: 16ms • CPU: 100%</span>
              </div>

              {/* Simulated Gantt Strip */}
              <div className="grid grid-cols-8 gap-1 h-12">
                {[
                  { p: 'P1', dur: '0-2', color: 'bg-blue-600' },
                  { p: 'P2', dur: '2-4', color: 'bg-emerald-600' },
                  { p: 'P3', dur: '4-6', color: 'bg-purple-600' },
                  { p: 'P1', dur: '6-8', color: 'bg-blue-600' },
                  { p: 'P2', dur: '8-10', color: 'bg-emerald-600' },
                  { p: 'P3', dur: '10-12', color: 'bg-purple-600' },
                  { p: 'P1', dur: '12-14', color: 'bg-blue-600' },
                  { p: 'P1', dur: '14-16', color: 'bg-blue-600' }
                ].map((block, idx) => (
                  <div
                    key={idx}
                    className={`${block.color} rounded-lg flex flex-col items-center justify-center text-white font-mono text-xs font-bold shadow transition-transform hover:scale-105`}
                  >
                    <span>{block.p}</span>
                    <span className="text-[9px] opacity-80">{block.dur}</span>
                  </div>
                ))}
              </div>

              {/* Interactive jump banner */}
              <div className="flex items-center justify-between pt-2">
                <div className="text-xs text-slate-400">
                  Includes step-by-step playback, compare mode, Belady anomaly detection, and partition fit.
                </div>
                <Link
                  to="/os/cpu-scheduling"
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  Launch full visualizer →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR VISUALIZERS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-mono font-semibold text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Engine Highlights</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Popular Simulations
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Top interactive tools used for university exams and GATE preparation.
            </p>
          </div>
          <Link
            to="/visualizers"
            className="text-sm font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 self-start md:self-auto"
          >
            Explore all visualizers →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: CPU Scheduling */}
          <Link
            to="/os/cpu-scheduling"
            className="bg-[#111827] border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all hover:-translate-y-1 shadow-lg group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Cpu className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                  Fully Built
                </span>
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                CPU Scheduling Algorithms
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Step through FCFS, SJF, SRTF, Preemptive Priority, and Round Robin with animated Gantts, compare mode, and wait time deltas.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Makespan • Gantt • Metrics</span>
              <span className="text-blue-400 group-hover:translate-x-1 transition-transform">Run →</span>
            </div>
          </Link>

          {/* Card 2: Virtual Memory & Paging */}
          <Link
            to="/os/page-replacement"
            className="bg-[#111827] border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all hover:-translate-y-1 shadow-lg group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Activity className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                  Fully Built
                </span>
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                Page Replacement & Paging
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                FIFO, LRU, and Optimal frame tables with hit/fault step highlighting, cold vs eviction states, and Belady anomaly detection.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Hit/Fault • Belady Anomaly</span>
              <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">Run →</span>
            </div>
          </Link>

          {/* Card 3: Memory Fragmentation */}
          <Link
            to="/os/memory-allocation"
            className="bg-[#111827] border border-slate-800 rounded-2xl p-6 hover:border-blue-500/50 transition-all hover:-translate-y-1 shadow-lg group flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Database className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded">
                  Fully Built
                </span>
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
                Memory Fit & Fragmentation
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                First Fit, Best Fit, and Worst Fit across Fixed and Variable partitions with real-time internal and external fragmentation metrics.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Hole Merging • Fit Strategies</span>
              <span className="text-indigo-400 group-hover:translate-x-1 transition-transform">Run →</span>
            </div>
          </Link>
        </div>
      </section>

      {/* FEATURED SUBJECTS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-mono font-semibold text-blue-400 uppercase tracking-wider mb-2">
            Curriculum Architecture
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Explore Core Engineering Disciplines
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            From low-level digital logic circuits to high-level database query execution, each subject features dedicated interactive sandboxes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SUBJECTS.map((subj) => (
            <div
              key={subj.id}
              className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition-all hover:-translate-y-1 group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded">
                    {subj.code}
                  </span>
                  <span className="text-xs text-blue-400 font-medium">
                    {subj.visualizerCount} Visualizers
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                  {subj.name}
                </h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                  {subj.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80">
                <Link
                  to={`/subjects/${subj.id}`}
                  className="w-full py-2 px-3 rounded-lg bg-slate-800/80 hover:bg-blue-600 hover:text-white text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Explore Subject</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY LEARN VISUALLY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-b from-[#111827] to-[#0c121e] border border-slate-800 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="text-xs font-mono font-semibold text-blue-400 uppercase tracking-wider mb-2">
                Cognitive Science & Pedagogy
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                Why Learn Engineering Visually?
              </h2>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                Textbooks explain algorithms through static tables and dry formulas. But algorithms are alive — they depend on state, clock cycles, and data flow.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    title: 'Active Interaction Beats Passive Reading',
                    desc: 'Manipulate inputs, induce edge cases, and watch how algorithms handle extreme workloads in real time.'
                  },
                  {
                    title: 'Instant Mental Model Formation',
                    desc: 'See Belady anomalies, race conditions, and fragmentations right on the canvas with color-coded states.'
                  },
                  {
                    title: 'Direct GATE & University Exam Readiness',
                    desc: 'Verify manual step-by-step calculations with exact makespans, turnaround times, and hit ratios.'
                  }
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-white">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#0b0f17] border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2">
                Visual Learning Impact
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
                  <div className="text-3xl font-extrabold text-blue-400">4.5x</div>
                  <div className="text-xs text-slate-400 mt-1">Faster Retention of Complex State Changes</div>
                </div>
                <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
                  <div className="text-3xl font-extrabold text-emerald-400">100%</div>
                  <div className="text-xs text-slate-400 mt-1">Deterministic & Reproducible Step-by-Step Traces</div>
                </div>
                <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
                  <div className="text-3xl font-extrabold text-amber-400">8+</div>
                  <div className="text-xs text-slate-400 mt-1">Core Engineering Disciplines Supported</div>
                </div>
                <div className="bg-[#111827] p-4 rounded-xl border border-slate-800">
                  <div className="text-3xl font-extrabold text-purple-400">0ms</div>
                  <div className="text-xs text-slate-400 mt-1">Server Latency — 100% Client-Side Simulation</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
