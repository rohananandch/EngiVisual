import React, { useState } from 'react';
import { VisualizerLayout } from '@/components/VisualizerLayout';

export const LogicGatesPage: React.FC = () => {
  const [inA, setInA] = useState<number>(0);
  const [inB, setInB] = useState<number>(1);
  const [selectedGate, setSelectedGate] = useState<string>('AND');

  const gates: Record<string, (a: number, b: number) => number> = {
    AND: (a, b) => (a && b ? 1 : 0),
    OR: (a, b) => (a || b ? 1 : 0),
    NOT: (a) => (a === 0 ? 1 : 0),
    NAND: (a, b) => (a && b ? 0 : 1),
    NOR: (a, b) => (a || b ? 0 : 1),
    XOR: (a, b) => (a !== b ? 1 : 0),
    XNOR: (a, b) => (a === b ? 1 : 0)
  };

  const outputVal = selectedGate === 'NOT' ? gates.NOT(inA, 0) : gates[selectedGate](inA, inB);

  const truthTables: Record<string, { a: number; b?: number; out: number }[]> = {
    AND: [{ a: 0, b: 0, out: 0 }, { a: 0, b: 1, out: 0 }, { a: 1, b: 0, out: 0 }, { a: 1, b: 1, out: 1 }],
    OR: [{ a: 0, b: 0, out: 0 }, { a: 0, b: 1, out: 1 }, { a: 1, b: 0, out: 1 }, { a: 1, b: 1, out: 1 }],
    NOT: [{ a: 0, out: 1 }, { a: 1, out: 0 }],
    NAND: [{ a: 0, b: 0, out: 1 }, { a: 0, b: 1, out: 1 }, { a: 1, b: 0, out: 1 }, { a: 1, b: 1, out: 0 }],
    NOR: [{ a: 0, b: 0, out: 1 }, { a: 0, b: 1, out: 0 }, { a: 1, b: 0, out: 0 }, { a: 1, b: 1, out: 0 }],
    XOR: [{ a: 0, b: 0, out: 0 }, { a: 0, b: 1, out: 1 }, { a: 1, b: 0, out: 1 }, { a: 1, b: 1, out: 0 }],
    XNOR: [{ a: 0, b: 0, out: 1 }, { a: 0, b: 1, out: 0 }, { a: 1, b: 0, out: 0 }, { a: 1, b: 1, out: 1 }]
  };

  return (
    <VisualizerLayout
      title="Logic Gates & Truth Tables"
      subject="Digital Logic Design"
      description="Interactive digital circuits for AND, OR, NOT, NAND, NOR, XOR, and XNOR gates. Toggle binary inputs and see real-time output states."
      timeComplexity="O(1) Propagation Delay"
      spaceComplexity="O(1)"
      statusText={`Gate ${selectedGate} Output = ${outputVal}`}
      explanationText="Digital logic gates perform Boolean algebra operations on binary inputs (0 = Low voltage, 1 = High voltage)."
      events={[`Input A: ${inA}`, selectedGate !== 'NOT' ? `Input B: ${inB}` : '', `Result: ${outputVal}`].filter(Boolean)}
      leftPanelContent={
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Select Logic Gate
            </label>
            <select
              value={selectedGate}
              onChange={(e) => setSelectedGate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
            >
              {Object.keys(gates).map(g => <option key={g} value={g}>{g} Gate</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-2">
              Toggle Binary Inputs
            </label>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-300">Input A:</span>
                <button
                  onClick={() => setInA(inA === 1 ? 0 : 1)}
                  className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${
                    inA === 1 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {inA} ({inA === 1 ? 'HIGH' : 'LOW'})
                </button>
              </div>

              {selectedGate !== 'NOT' && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-xs font-mono font-bold text-slate-300">Input B:</span>
                  <button
                    onClick={() => setInB(inB === 1 ? 0 : 1)}
                    className={`px-4 py-1.5 rounded-md text-xs font-mono font-bold transition-all ${
                      inB === 1 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {inB} ({inB === 1 ? 'HIGH' : 'LOW'})
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      }
    >
      <div className="w-full space-y-8">
        {/* Schematic Canvas */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-8 flex items-center justify-center min-h-[220px]">
          <div className="flex items-center gap-6 font-mono">
            {/* Inputs */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">A</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white ${inA ? 'bg-emerald-600' : 'bg-slate-800'}`}>
                  {inA}
                </span>
                <span className={`h-0.5 w-12 ${inA ? 'bg-emerald-500' : 'bg-slate-700'}`}></span>
              </div>

              {selectedGate !== 'NOT' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">B</span>
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white ${inB ? 'bg-emerald-600' : 'bg-slate-800'}`}>
                    {inB}
                  </span>
                  <span className={`h-0.5 w-12 ${inB ? 'bg-emerald-500' : 'bg-slate-700'}`}></span>
                </div>
              )}
            </div>

            {/* Gate Symbol */}
            <div className="px-6 py-5 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-extrabold text-lg border-2 border-blue-400 shadow-xl shadow-blue-500/20">
              {selectedGate}
            </div>

            {/* Output Wire */}
            <div className="flex items-center gap-2">
              <span className={`h-0.5 w-12 ${outputVal ? 'bg-emerald-500' : 'bg-slate-700'}`}></span>
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg text-white ${outputVal ? 'bg-emerald-600 ring-4 ring-emerald-400/40' : 'bg-slate-800'}`}>
                {outputVal}
              </span>
              <span className="text-xs text-slate-400">OUT</span>
            </div>
          </div>
        </div>

        {/* Truth Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2 font-mono">
            {selectedGate} Gate Truth Table
          </span>
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-2">Input A</th>
                {selectedGate !== 'NOT' && <th className="p-2">Input B</th>}
                <th className="p-2">Output (Y)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {truthTables[selectedGate].map((row, idx) => {
                const isMatch = row.a === inA && (selectedGate === 'NOT' || row.b === inB);

                return (
                  <tr key={idx} className={isMatch ? 'bg-blue-900/40 font-bold' : ''}>
                    <td className="p-2 text-slate-300">{row.a}</td>
                    {selectedGate !== 'NOT' && <td className="p-2 text-slate-300">{row.b}</td>}
                    <td className="p-2 text-emerald-400 font-semibold">{row.out}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </VisualizerLayout>
  );
};
