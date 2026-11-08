import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Compass, 
  Layers, 
  Search, 
  Sparkles, 
  BookOpen, 
  Code2, 
  X,
  Menu
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';

export const Navbar: React.FC = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const allVisualizers = SUBJECTS.flatMap(s => 
    s.availableVisualizers.map(v => ({ ...v, subjectName: s.name, subjectId: s.id }))
  );

  const filteredVisualizers = searchQuery.trim() === '' ? [] : allVisualizers.filter(v => 
    v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.subjectName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[#0b0f17]/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 p-0.5 shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform flex items-center justify-center">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5">
                  EngiVisual
                  <span className="text-[10px] font-mono uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded font-bold">
                    Pro
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 -mt-1 font-mono">
                  Visualize Engineering
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              <Link
                to="/"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/') 
                    ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Home
              </Link>
              <Link
                to="/subjects"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/subjects') 
                    ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Layers className="w-4 h-4 text-blue-400" />
                Explore Subjects
              </Link>
              <Link
                to="/visualizers"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/visualizers') 
                    ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Compass className="w-4 h-4 text-emerald-400" />
                Visualizers
              </Link>
              <Link
                to="/practice"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/practice') 
                    ? 'text-blue-400 bg-blue-500/10 border border-blue-500/20' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                Practice & Quiz
              </Link>
            </div>

            {/* Search Trigger & Right actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Search visualizers...</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-slate-800 text-slate-400 rounded border border-slate-700 font-mono">
                  Ctrl+K
                </kbd>
              </button>

              <Link
                to="/os/cpu-scheduling"
                className="hidden lg:flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Launch OS Suite
              </Link>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 pt-2 pb-4 space-y-1 bg-[#0b0f17] border-b border-slate-800">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/subjects"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Explore Subjects
            </Link>
            <Link
              to="/visualizers"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Visualizers
            </Link>
            <Link
              to="/practice"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Practice
            </Link>
          </div>
        )}
      </nav>

      {/* Global Quick Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center px-4 border-b border-slate-800">
              <Search className="w-5 h-5 text-slate-400 mr-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any algorithm, concept, or subject..."
                className="w-full bg-transparent py-4 text-slate-100 placeholder-slate-500 focus:outline-none text-base"
                autoFocus
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4 space-y-2">
              {filteredVisualizers.length > 0 ? (
                filteredVisualizers.map((v) => (
                  <Link
                    key={v.path}
                    to={v.path}
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="flex items-start justify-between p-3 rounded-xl hover:bg-slate-800/70 border border-transparent hover:border-slate-700/60 transition-all group"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-medium text-blue-400 uppercase">
                          {v.subjectName}
                        </span>
                        <span className="text-slate-600">•</span>
                        <span className="text-sm font-semibold text-white group-hover:text-blue-300 transition-colors">
                          {v.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">
                        {v.description}
                      </p>
                    </div>
                    <span className="text-xs text-slate-500 font-mono shrink-0 ml-4">
                      {v.badge || 'Ready'}
                    </span>
                  </Link>
                ))
              ) : searchQuery.trim() !== '' ? (
                <div className="py-12 text-center text-slate-400">
                  <p className="text-sm">No simulations match &ldquo;{searchQuery}&rdquo;</p>
                  <p className="text-xs text-slate-500 mt-1">Try searching for &quot;Scheduling&quot;, &quot;Paging&quot;, &quot;DFA&quot;, or &quot;Sorting&quot;</p>
                </div>
              ) : (
                <div className="p-3 text-xs text-slate-400">
                  <p className="font-semibold text-slate-300 uppercase tracking-wider mb-2">Quick Suggestions</p>
                  <div className="flex flex-wrap gap-2">
                    {['CPU Scheduling', 'Page Replacement', 'Memory Fit', 'Sorting Algorithms', 'BST', 'DFA Simulation'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/50"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
