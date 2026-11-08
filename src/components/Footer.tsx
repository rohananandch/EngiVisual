import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Code2, 
  BookMarked, 
  Cpu, 
  Binary, 
  Network
} from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-[#080c14] text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Code2 className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">EngiVisual</span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Don&apos;t just study engineering. Visualize it. Interactive engineering visual learning platform for students and educators.
            </p>
            <div className="pt-2 text-xs text-slate-500 font-mono">
              Designed for Computer Science & Engineering
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">Core Subjects</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/os/cpu-scheduling" className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-blue-400" />
                  Operating Systems
                </Link>
              </li>
              <li>
                <Link to="/dsa/sorting" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  <Binary className="w-3.5 h-3.5 text-emerald-400" />
                  Data Structures & Algorithms
                </Link>
              </li>
              <li>
                <Link to="/toc/dfa-simulator" className="hover:text-purple-400 transition-colors flex items-center gap-1.5">
                  <Network className="w-3.5 h-3.5 text-purple-400" />
                  Theory of Computation
                </Link>
              </li>
              <li>
                <Link to="/subjects" className="hover:text-white transition-colors">
                  View All 8 Engineering Disciplines →
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular visualizers */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">Popular Simulations</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/os/cpu-scheduling" className="hover:text-blue-400 transition-colors">
                  CPU Scheduling (Round Robin, SRTF)
                </Link>
              </li>
              <li>
                <Link to="/os/page-replacement" className="hover:text-blue-400 transition-colors">
                  Virtual Memory Paging (FIFO, LRU, Belady)
                </Link>
              </li>
              <li>
                <Link to="/os/memory-allocation" className="hover:text-blue-400 transition-colors">
                  Partition Fit & Fragmentation
                </Link>
              </li>
              <li>
                <Link to="/dsa/sorting" className="hover:text-blue-400 transition-colors">
                  Sorting Algorithms Suite
                </Link>
              </li>
            </ul>
          </div>

          {/* Learning & Exam Resources */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">Resources & GATE</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/practice" className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <BookMarked className="w-3.5 h-3.5 text-amber-400" />
                  Interactive Practice & Quizzes
                </Link>
              </li>
              <li>
                <span className="text-slate-500">GATE CS Syllabus Aligned</span>
              </li>
              <li>
                <span className="text-slate-500">Step-by-step Algorithm Tracing</span>
              </li>
              <li>
                <span className="text-slate-500">Offline PWA Readiness</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} EngiVisual Platform. Built for engineering excellence.</p>
          <div className="flex items-center space-x-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Feedback & Bug Reports</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
