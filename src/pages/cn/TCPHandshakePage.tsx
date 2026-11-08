import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';
import { ArrowRight } from 'lucide-react';

interface Packet {
  step: number;
  sender: 'Client' | 'Server';
  flags: string;
  seq: number;
  ack: number;
  desc: string;
}

export const TCPHandshakePage: React.FC = () => {
  const [initialSeqClient, setInitialSeqClient] = useState<number>(100);
  const [initialSeqServer, setInitialSeqServer] = useState<number>(300);
  
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const packets: Packet[] = [
    {
      step: 1,
      sender: 'Client',
      flags: 'SYN',
      seq: initialSeqClient,
      ack: 0,
      desc: `Client sends SYN to synchronize sequence numbers. (Seq = ${initialSeqClient})`
    },
    {
      step: 2,
      sender: 'Server',
      flags: 'SYN-ACK',
      seq: initialSeqServer,
      ack: initialSeqClient + 1,
      desc: `Server acknowledges client and sends its own SYN. (Seq = ${initialSeqServer}, Ack = ${initialSeqClient + 1})`
    },
    {
      step: 3,
      sender: 'Client',
      flags: 'ACK',
      seq: initialSeqClient + 1,
      ack: initialSeqServer + 1,
      desc: `Client acknowledges server's SYN. Connection is ESTABLISHED. (Seq = ${initialSeqClient + 1}, Ack = ${initialSeqServer + 1})`
    }
  ];

  const totalSteps = 3;

  React.useEffect(() => {
    let timer: any = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500 / speed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  const activePacket = currentStep > 0 ? packets[currentStep - 1] : null;

  return (
    <VisualizerLayout
      title="TCP 3-Way Handshake"
      subject="Computer Networks"
      description="Simulate reliable TCP transport layer connection establishment. Track SYN, SYN-ACK, and ACK transmissions, sequence and acknowledgement numbers."
      timeComplexity="1.5 RTT"
      spaceComplexity="O(1)"
      isPlaying={isPlaying}
      onPlayToggle={() => setIsPlaying(!isPlaying)}
      onReset={() => {
        setIsPlaying(false);
        setCurrentStep(0);
      }}
      onStepPrev={() => {
        setIsPlaying(false);
        setCurrentStep(prev => Math.max(0, prev - 1));
      }}
      onStepNext={() => {
        setIsPlaying(false);
        setCurrentStep(prev => Math.min(totalSteps, prev + 1));
      }}
      onRunToEnd={() => {
        setIsPlaying(false);
        setCurrentStep(totalSteps);
      }}
      currentStep={currentStep}
      totalSteps={totalSteps}
      speed={speed}
      onSpeedChange={setSpeed}
      onSeek={(step) => {
        setIsPlaying(false);
        setCurrentStep(step);
      }}
      statusText={
        currentStep === 0
          ? 'Connection CLOSED'
          : currentStep === 1
            ? 'SYN_SENT (Client) • LISTEN (Server)'
            : currentStep === 2
              ? 'SYN_RCVD (Server)'
              : 'ESTABLISHED (Full Duplex Connected) ✓'
      }
      explanationText="The 3-way handshake prevents old duplicate connection initiations from causing confusion and ensures both sides agree on initial sequence numbers (ISN)."
      events={packets.slice(0, currentStep).map(p => `[Step ${p.step}] ${p.sender}: ${p.flags} (Seq=${p.seq}, Ack=${p.ack})`)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Client Initial Sequence Number (ISN)
            </label>
            <input
              type="number"
              value={initialSeqClient}
              onChange={(e) => {
                setInitialSeqClient(Number(e.target.value));
                setCurrentStep(0);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Server Initial Sequence Number (ISN)
            </label>
            <input
              type="number"
              value={initialSeqServer}
              onChange={(e) => {
                setInitialSeqServer(Number(e.target.value));
                setCurrentStep(0);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono text-white focus:outline-none"
            />
          </div>
        </div>
      }
    >
      <div className="w-full space-y-6">
        {/* Sequence Ladder Diagram */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 min-h-[320px] flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold text-blue-400">CLIENT</span>
              <span className="text-[10px] font-mono text-slate-400">192.168.1.10:49152</span>
              <span className="text-[11px] font-mono font-semibold text-slate-300 mt-1">
                State: {currentStep === 0 ? 'CLOSED' : currentStep === 1 ? 'SYN_SENT' : 'ESTABLISHED'}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-sm font-bold text-emerald-400">SERVER</span>
              <span className="text-[10px] font-mono text-slate-400">93.184.216.34:80</span>
              <span className="text-[11px] font-mono font-semibold text-slate-300 mt-1">
                State: {currentStep < 2 ? 'LISTEN' : currentStep === 2 ? 'SYN_RCVD' : 'ESTABLISHED'}
              </span>
            </div>
          </div>

          {/* Ladder packets */}
          <div className="space-y-6 py-4">
            {packets.map((pkt, idx) => {
              const isVisible = idx < currentStep;
              const isRight = pkt.sender === 'Client';

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between transition-all duration-300 ${
                    isVisible ? 'opacity-100' : 'opacity-15'
                  }`}
                >
                  <div className={`w-full flex items-center ${isRight ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                    <div className="flex-1 border-t-2 border-dashed border-blue-500/80 mx-2 relative flex items-center justify-center">
                      <span className="bg-slate-950 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-white border border-slate-800">
                        {pkt.flags} (Seq={pkt.seq}{pkt.ack ? `, Ack=${pkt.ack}` : ''})
                      </span>
                    </div>
                    <ArrowRight className={`w-4 h-4 text-blue-400 ${!isRight ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active explanation banner */}
          <div className="border-t border-slate-800 pt-3 text-xs text-slate-300 font-mono">
            {activePacket ? activePacket.desc : 'Press Play or Step Forward to start the 3-Way Handshake.'}
          </div>
        </div>
      </div>
    </VisualizerLayout>
  );
};
