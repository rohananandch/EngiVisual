import React from 'react';
import { NavLink } from 'react-router-dom';

interface TOCHeaderProps {
  currentTab: 'conversions' | 'generator';
}

export const TOCHeader: React.FC<TOCHeaderProps> = ({ currentTab }) => {
  return (
    <header className="border-b border-[#262d38] bg-[#161b22] sticky top-0 z-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between min-h-[54px] flex-wrap gap-4">
        <div className="flex items-center gap-6 sm:gap-8">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚙️</span>
            <span className="text-[16px] font-bold text-white tracking-tight">Theory of Computation</span>
          </div>

          <nav className="flex gap-1" aria-label="TOC Sections">
            <NavLink
              to="/toc/automata-conversions"
              className={() =>
                `text-sm py-4 px-3 border-b-2 font-medium transition-colors ${
                  currentTab === 'conversions'
                    ? 'text-white border-[#3b82f6] font-semibold'
                    : 'text-[#94a3b8] border-transparent hover:text-white'
                }`
              }
            >
              Regex to Minimized DFA Studio
            </NavLink>

            <NavLink
              to="/toc/dfa-simulator"
              className={() =>
                `text-sm py-4 px-3 border-b-2 font-medium transition-colors ${
                  currentTab === 'generator'
                    ? 'text-white border-[#3b82f6] font-semibold'
                    : 'text-[#94a3b8] border-transparent hover:text-white'
                }`
              }
            >
              Intelligent DFA Generator (NLP)
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <span className="text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-purple-950/60 text-purple-400 border border-purple-800/40">
            COMPILER DESIGN PROJECT
          </span>
        </div>
      </div>
    </header>
  );
};
