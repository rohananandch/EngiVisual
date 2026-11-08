import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  FastForward,
  HelpCircle,
  Clock,
  Database
} from 'lucide-react';

interface VisualizerLayoutProps {
  title: string;
  subject: string;
  description: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  
  // Left Panel Controls
  leftPanelContent: React.ReactNode;
  
  // Right Panel Visualization & Content
  children: React.ReactNode;
  
  // Standard Player Controls
  isPlaying?: boolean;
  onPlayToggle?: () => void;
  onReset?: () => void;
  onStepPrev?: () => void;
  onStepNext?: () => void;
  onRunToEnd?: () => void;
  
  // Progress & Speed
  currentStep?: number;
  totalSteps?: number;
  speed?: number; // e.g. 1x, 2x
  onSpeedChange?: (speed: number) => void;
  onSeek?: (step: number) => void;
  
  // Status info
  statusText?: string;
  explanationText?: string;
  events?: string[];
}

export const VisualizerLayout: React.FC<VisualizerLayoutProps> = ({
  title,
  subject,
  description,
  timeComplexity,
  spaceComplexity,
  leftPanelContent,
  children,
  isPlaying = false,
  onPlayToggle,
  onReset,
  onStepPrev,
  onStepNext,
  onRunToEnd,
  currentStep = 0,
  totalSteps = 1,
  speed = 1,
  onSpeedChange,
  onSeek,
  statusText,
  explanationText,
  events = []
}) => {
  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col">
      {/* Visualizer Header */}
      <div className="border-b border-slate-800 bg-[#0d131f]/90 backdrop-blur px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">
            <span>{subject}</span>
            <span>•</span>
            <span className="text-slate-400">Interactive Visualizer</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            {title}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5 max-w-3xl">
            {description}
          </p>
        </div>

        {/* Complexity Badges */}
        {(timeComplexity || spaceComplexity) && (
          <div className="flex items-center gap-3 text-xs font-mono">
            {timeComplexity && (
              <div className="bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-lg flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-slate-400">Time:</span>
                <span className="text-amber-300 font-semibold">{timeComplexity}</span>
              </div>
            )}
            {spaceComplexity && (
              <div className="bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-lg flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-400">Space:</span>
                <span className="text-emerald-300 font-semibold">{spaceComplexity}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Grid: Left Config Panel + Right Simulation Canvas */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1700px] w-full mx-auto">
        {/* Left Panel: Configuration & Parameters */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="bg-[#111827] border border-slate-800/80 rounded-xl p-5 shadow-xl flex-1 flex flex-col">
            <h2 className="text-sm font-semibold tracking-wide text-slate-300 uppercase pb-3 border-b border-slate-800 mb-4 flex items-center justify-between">
              <span>Configuration & Input</span>
              <span className="text-xs font-normal text-slate-500">Live Parameters</span>
            </h2>
            <div className="space-y-4 flex-1">
              {leftPanelContent}
            </div>
          </div>

          {/* Quick Help / Concept Note */}
          {explanationText && (
            <div className="bg-[#0e1626] border border-blue-900/30 rounded-xl p-4 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
              <HelpCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-blue-300 block mb-0.5">Algorithm Insight</span>
                {explanationText}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Interactive Canvas & Playback Bar */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Main Visualization Display */}
          <div className="bg-[#111827] border border-slate-800/80 rounded-xl p-5 shadow-xl min-h-[460px] flex flex-col relative overflow-hidden">
            {/* Status bar top */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 text-xs">
              <div className="flex items-center gap-2 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-slate-400">Execution Status:</span>
                <span className="text-slate-200 font-semibold">{statusText || (isPlaying ? 'Running' : 'Ready')}</span>
              </div>
              <div className="text-slate-400 font-mono">
                Step <span className="text-blue-400 font-bold">{currentStep}</span> / {totalSteps}
              </div>
            </div>

            {/* Canvas/Children */}
            <div className="flex-1 flex flex-col justify-center items-center relative overflow-auto">
              {children}
            </div>

            {/* Standard Playback Controls Bar */}
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
              {/* Transport Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onReset}
                  title="Reset Simulation"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={onStepPrev}
                  disabled={currentStep <= 0}
                  title="Previous Step"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={onPlayToggle}
                  title={isPlaying ? "Pause" : "Play"}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span className="text-xs">Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span className="text-xs">Play</span>
                    </>
                  )}
                </button>
                <button
                  onClick={onStepNext}
                  disabled={currentStep >= totalSteps}
                  title="Next Step"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onRunToEnd}
                  disabled={currentStep >= totalSteps}
                  title="Fast Forward to End"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <FastForward className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Slider */}
              <div className="flex-1 max-w-xs flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={totalSteps}
                  value={currentStep}
                  onChange={(e) => onSeek && onSeek(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg appearance-none"
                />
              </div>

              {/* Speed Selector */}
              {onSpeedChange && (
                <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700/50">
                  <span>Speed:</span>
                  {[0.5, 1, 2, 4].map((s) => (
                    <button
                      key={s}
                      onClick={() => onSpeedChange(s)}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                        speed === s
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Event History / Execution Logs */}
          {events.length > 0 && (
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <span>Recent Event Trace</span>
                <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{events.length}</span>
              </h3>
              <div className="max-h-24 overflow-y-auto space-y-1 font-mono text-xs text-slate-300">
                {events.slice(-4).reverse().map((ev, idx) => (
                  <div key={idx} className="flex items-start gap-2 border-l-2 border-blue-500/60 pl-2 py-0.5">
                    <span className="text-blue-400">›</span>
                    <span className="leading-tight">{ev}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
