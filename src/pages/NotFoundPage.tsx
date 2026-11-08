import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
      {/* Glitch number */}
      <div className="relative mb-8">
        <span className="text-[9rem] font-black text-slate-800 select-none leading-none tracking-tighter">404</span>
        <span className="absolute inset-0 text-[9rem] font-black text-blue-600/20 select-none leading-none tracking-tighter translate-x-1 -translate-y-1">404</span>
      </div>

      <h1 className="text-2xl font-bold text-white mb-3">Page Not Found</h1>
      <p className="text-slate-400 max-w-md mb-2">
        The visualizer or page at <code className="text-blue-400 font-mono text-sm bg-slate-800 px-1.5 py-0.5 rounded">{location.pathname}</code> doesn't exist yet.
      </p>
      <p className="text-slate-500 text-sm mb-10">
        It may be under development or the URL might be incorrect.
      </p>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          to="/"
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/visualizers"
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-colors border border-slate-700"
        >
          <Search className="w-4 h-4" />
          Browse Visualizers
        </Link>
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-colors border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Go Back
        </button>
      </div>

      {/* Decoration grid */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>
    </div>
  );
};

export default NotFoundPage;
