import React, { useState } from 'react';

type Protocol = 'go-back-n' | 'selective-repeat';

interface Frame {
  seq: number;
  status: 'sent' | 'acked' | 'lost' | 'nacked' | 'buffered' | 'pending';
}

function runSlidingWindow(
  windowSize: number,
  totalFrames: number,
  lostFrames: number[],
  protocol: Protocol
): { frames: Frame[]; steps: { desc: string; senderWindow: number[]; receiverBuffer: number[]; acked: number[] }[] } {
  const frames: Frame[] = Array.from({ length: totalFrames }, (_, i) => ({ seq: i, status: 'pending' as const }));
  const steps: { desc: string; senderWindow: number[]; receiverBuffer: number[]; acked: number[] }[] = [];
  const acked = new Set<number>();
  const receiverBuffer = new Set<number>();
  let base = 0;

  while (base < totalFrames) {
    const windowEnd = Math.min(base + windowSize, totalFrames);
    const window = Array.from({ length: windowEnd - base }, (_, i) => base + i);

    // Send window
    steps.push({ desc: `Sender transmits frames [${window.join(', ')}] (window: ${base}-${windowEnd - 1})`, senderWindow: window, receiverBuffer: [...receiverBuffer], acked: [...acked] });

    // Receive / lose
    let errorFrame = -1;
    for (const seq of window) {
      if (lostFrames.includes(seq) && !acked.has(seq)) {
        errorFrame = seq;
        frames[seq].status = 'lost';
        steps.push({ desc: `Frame ${seq} LOST/CORRUPTED`, senderWindow: window, receiverBuffer: [...receiverBuffer], acked: [...acked] });
        break;
      } else if (!acked.has(seq)) {
        if (protocol === 'selective-repeat') {
          receiverBuffer.add(seq);
          frames[seq].status = 'buffered';
        }
      }
    }

    if (errorFrame >= 0) {
      if (protocol === 'go-back-n') {
        // Retransmit from errorFrame
        const retrans = Array.from({ length: windowEnd - errorFrame }, (_, i) => errorFrame + i);
        steps.push({ desc: `Go-Back-N: Retransmit from frame ${errorFrame} → [${retrans.join(', ')}]`, senderWindow: window, receiverBuffer: [...receiverBuffer], acked: [...acked] });
        // Ack up to errorFrame - 1
        for (let s = base; s < errorFrame; s++) { acked.add(s); frames[s].status = 'acked'; }
        // Ack all in retransmit (assume success on retry)
        for (const s of retrans) { acked.add(s); frames[s].status = 'acked'; }
        base = errorFrame;
      } else {
        // Selective repeat: only retransmit errorFrame
        steps.push({ desc: `Selective Repeat: Retransmit only frame ${errorFrame}`, senderWindow: window, receiverBuffer: [...receiverBuffer], acked: [...acked] });
        acked.add(errorFrame);
        frames[errorFrame].status = 'acked';
        for (const s of window) { if (s !== errorFrame) { acked.add(s); frames[s].status = 'acked'; } }
        receiverBuffer.delete(errorFrame);
      }
    } else {
      for (const seq of window) { acked.add(seq); frames[seq].status = 'acked'; }
    }

    base = windowEnd;
    steps.push({ desc: `ACK received. Base advances to ${base}.`, senderWindow: [], receiverBuffer: [...receiverBuffer], acked: [...acked] });
  }

  steps.push({ desc: `✓ All ${totalFrames} frames acknowledged successfully.`, senderWindow: [], receiverBuffer: [], acked: [...acked] });
  return { frames, steps };
}

export const SlidingWindowPage: React.FC = () => {
  const [protocol, setProtocol] = useState<Protocol>('go-back-n');
  const [windowSize, setWindowSize] = useState(4);
  const [totalFrames, setTotalFrames] = useState(10);
  const [lostInput, setLostInput] = useState('3, 7');
  const [result, setResult] = useState<ReturnType<typeof runSlidingWindow> | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const run = () => {
    const lost = lostInput.split(',').map((s) => parseInt(s.trim())).filter((n) => !isNaN(n) && n >= 0 && n < totalFrames);
    const r = runSlidingWindow(windowSize, totalFrames, lost, protocol);
    setResult(r);
    setCurrentStep(0);
  };

  const step = result ? result.steps[currentStep] : null;

  const statusColor = (status: Frame['status']) => {
    switch (status) {
      case 'acked': return '#10b981';
      case 'lost': return '#ef4444';
      case 'nacked': return '#f59e0b';
      case 'buffered': return '#8b5cf6';
      case 'sent': return '#3b82f6';
      default: return '#374151';
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1116] text-[#e6e9ee] font-sans">
      <div className="bg-[#161b22] border-b border-[#262d38] px-6 py-3 flex items-center gap-4">
        <span className="text-lg font-bold text-white">EngiVisual</span>
        <span className="text-[#94a3b8] text-sm">/ Computer Networks / Sliding Window Protocol</span>
      </div>

      <main className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-5">
        <div className="border-b border-[#262d38] pb-4">
          <h1 className="text-2xl font-extrabold text-white">Sliding Window Protocol Simulator</h1>
          <p className="text-sm text-[#94a3b8] mt-1">Simulate Go-Back-N and Selective Repeat ARQ protocols with configurable window size, frame count, and frame loss.</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
          {/* Controls */}
          <div className="space-y-4">
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Protocol</h2>
              {(['go-back-n', 'selective-repeat'] as Protocol[]).map((p) => (
                <button key={p} onClick={() => setProtocol(p)}
                  className={`w-full py-2 px-3 rounded text-xs font-semibold text-left ${protocol === p ? 'bg-blue-600 text-white' : 'bg-[#0b0f17] border border-[#262d38] text-[#94a3b8] hover:text-white'}`}>
                  {p === 'go-back-n' ? '↩ Go-Back-N' : '🎯 Selective Repeat'}
                </button>
              ))}
            </div>

            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Configuration</h2>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Window Size (W)</label>
                <input type="number" min={1} max={8} value={windowSize} onChange={(e) => setWindowSize(+e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Total Frames</label>
                <input type="number" min={2} max={20} value={totalFrames} onChange={(e) => setTotalFrames(+e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="text-xs text-[#94a3b8] block mb-1">Lost Frame Numbers (comma-separated)</label>
                <input type="text" value={lostInput} onChange={(e) => setLostInput(e.target.value)}
                  className="w-full bg-[#0b0f17] border border-[#262d38] rounded px-3 py-1.5 text-sm text-white font-mono focus:outline-none focus:border-blue-500"
                  placeholder="3, 7" />
              </div>
              <button onClick={run} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm">▶ Run Simulation</button>
            </div>

            {/* Legend */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2 text-xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Legend</h2>
              {[['Acknowledged', '#10b981'], ['Lost/Error', '#ef4444'], ['Buffered (SR)', '#8b5cf6'], ['Pending', '#374151']].map(([lbl, col]) => (
                <div key={lbl} className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded inline-block flex-shrink-0" style={{ background: col }} />
                  <span className="text-[#94a3b8]">{lbl}</span>
                </div>
              ))}
            </div>

            {/* Comparison */}
            <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-4 space-y-2 text-xs text-[#94a3b8]">
              <h2 className="text-xs font-bold uppercase tracking-wider">Comparison</h2>
              <div className="space-y-1.5">
                <div><span className="text-blue-300 font-bold">Go-Back-N:</span> Retransmit from error frame onward. Simple receiver, wastes bandwidth.</div>
                <div><span className="text-purple-300 font-bold">Selective Repeat:</span> Only retransmit lost frame. Efficient but needs receiver buffer.</div>
                <div className="pt-1"><span className="text-amber-300">GBN window:</span> W ≤ 2ⁿ⁻¹</div>
                <div><span className="text-amber-300">SR window:</span> W ≤ 2ⁿ/2</div>
              </div>
            </div>
          </div>

          {/* Simulation */}
          <div className="xl:col-span-3 space-y-4">
            {result ? (
              <>
                {/* Frame grid */}
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                  <h2 className="text-sm font-bold text-white">Frame Status</h2>
                  <div className="flex flex-wrap gap-2">
                    {result.frames.map((f) => (
                      <div key={f.seq} className="flex flex-col items-center gap-1">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-mono font-bold text-white"
                          style={{ background: statusColor(f.status), border: `2px solid ${statusColor(f.status)}` }}>
                          {f.seq}
                        </div>
                        <div className="text-[9px] text-[#94a3b8] text-center w-10 leading-tight">{f.status}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step-by-step */}
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Step-by-Step Trace</h2>
                    <span className="text-xs text-[#94a3b8]">Step {currentStep + 1} / {result.steps.length}</span>
                  </div>
                  <input type="range" min={0} max={result.steps.length - 1} value={currentStep}
                    onChange={(e) => setCurrentStep(+e.target.value)}
                    className="w-full accent-blue-500" />
                  <div className="flex gap-2">
                    <button onClick={() => setCurrentStep((s) => Math.max(0, s - 1))} disabled={currentStep === 0}
                      className="flex-1 py-1 bg-[#1e293b] border border-[#262d38] rounded text-xs text-white disabled:opacity-40">‹ Prev</button>
                    <button onClick={() => setCurrentStep((s) => Math.min(result.steps.length - 1, s + 1))} disabled={currentStep >= result.steps.length - 1}
                      className="flex-1 py-1 bg-[#1e293b] border border-[#262d38] rounded text-xs text-white disabled:opacity-40">Next ›</button>
                  </div>

                  {step && (
                    <div className="space-y-3">
                      <div className={`p-3 rounded border text-sm font-mono ${step.desc.includes('LOST') ? 'bg-rose-950/40 border-rose-700/40 text-rose-200' : step.desc.startsWith('✓') ? 'bg-emerald-950/40 border-emerald-700/40 text-emerald-200' : 'bg-blue-950/40 border-blue-700/40 text-blue-200'}`}>
                        {step.desc}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="bg-[#0b0f17] rounded p-3 space-y-1">
                          <div className="text-[#94a3b8] font-semibold">Sender Window</div>
                          <div className="font-mono text-blue-300">{step.senderWindow.length > 0 ? `[${step.senderWindow.join(', ')}]` : '—'}</div>
                        </div>
                        <div className="bg-[#0b0f17] rounded p-3 space-y-1">
                          <div className="text-[#94a3b8] font-semibold">Receiver Buffer</div>
                          <div className="font-mono text-purple-300">{step.receiverBuffer.length > 0 ? `[${step.receiverBuffer.join(', ')}]` : '—'}</div>
                        </div>
                        <div className="bg-[#0b0f17] rounded p-3 space-y-1">
                          <div className="text-[#94a3b8] font-semibold">ACKed Frames</div>
                          <div className="font-mono text-emerald-300">{step.acked.length > 0 ? step.acked.sort((a, b) => a - b).join(', ') : '—'}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* All steps */}
                <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-5 space-y-2">
                  <h2 className="text-sm font-bold text-white">Full Trace</h2>
                  <div className="space-y-1 max-h-56 overflow-y-auto">
                    {result.steps.map((s, i) => (
                      <button key={i} onClick={() => setCurrentStep(i)}
                        className={`w-full text-left px-3 py-1.5 rounded text-xs font-mono border transition-colors ${i === currentStep ? 'bg-blue-950/50 border-blue-700/60 text-blue-200' : s.desc.includes('LOST') ? 'bg-rose-950/20 border-rose-900/30 text-rose-300' : s.desc.startsWith('✓') ? 'bg-emerald-950/20 border-emerald-900/30 text-emerald-300' : 'bg-[#0b0f17] border-[#262d38] text-[#94a3b8] hover:text-white'}`}>
                        <span className="text-[#475569] mr-2">{String(i + 1).padStart(2, '0')}.</span>{s.desc}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[#161b22] border border-[#262d38] rounded-xl p-16 flex flex-col items-center gap-4 text-center text-[#94a3b8]">
                <div className="text-5xl">📡</div>
                <p className="text-sm">Configure the protocol parameters and click <strong className="text-white">Run Simulation</strong>.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
