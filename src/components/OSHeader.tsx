import React from 'react';
import { NavLink } from 'react-router-dom';

interface OSHeaderProps {
  currentTab: 'scheduling' | 'paging' | 'fragmentation';
}

export const OSHeader: React.FC<OSHeaderProps> = ({ currentTab }) => {
  return (
    <header className="border-b border-[#262d38] bg-[#161b22] sticky top-0 z-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between min-h-[54px] flex-wrap gap-4">
        <div className="flex items-center gap-6 sm:gap-8">
          <h1 className="text-[17px] font-bold text-white tracking-tight flex items-center gap-2 m-0">
            <span>OS Visualizer</span>
          </h1>

          <nav className="flex gap-1" aria-label="Sections">
            <NavLink
              to="/os/cpu-scheduling"
              className={() =>
                `text-sm py-4 px-3 border-b-2 font-medium transition-colors ${
                  currentTab === 'scheduling'
                    ? 'text-white border-[#3b82f6] font-semibold'
                    : 'text-[#97a1b0] border-transparent hover:text-white'
                }`
              }
            >
              CPU scheduling
            </NavLink>

            <NavLink
              to="/os/page-replacement"
              className={() =>
                `text-sm py-4 px-3 border-b-2 font-medium transition-colors ${
                  currentTab === 'paging'
                    ? 'text-white border-[#3b82f6] font-semibold'
                    : 'text-[#97a1b0] border-transparent hover:text-white'
                }`
              }
            >
              Paging
            </NavLink>

            <NavLink
              to="/os/memory-allocation"
              className={() =>
                `text-sm py-4 px-3 border-b-2 font-medium transition-colors ${
                  currentTab === 'fragmentation'
                    ? 'text-white border-[#3b82f6] font-semibold'
                    : 'text-[#97a1b0] border-transparent hover:text-white'
                }`
              }
            >
              Fragmentation
            </NavLink>
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-3 text-xs text-[#97a1b0]">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Interactive OS Engine</span>
        </div>
      </div>
    </header>
  );
};
