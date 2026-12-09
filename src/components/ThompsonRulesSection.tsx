import React from 'react';

/**
 * Visual reference cards for Thompson's Construction Rules:
 * 1. Concatenation (ab) - both compact and epsilon-linked forms
 * 2. Union (a+b / a|b)
 * 3. Kleene Star (a*)
 */
export const ThompsonRulesSection: React.FC = () => {
  return (
    <section className="bg-[#161b22] border border-[#262d38] rounded-[10px] p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#262d38]">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2 m-0">
            <span className="text-purple-400">📐</span>
            <span>Thompson&apos;s Construction Rules Reference</span>
          </h3>
          <p className="text-xs text-[#94a3b8] mt-0.5">
            Standard inductive rules used to convert Regular Expression operators into ε-NFA fragments.
          </p>
        </div>
        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-[#0b0f17] border border-[#262d38] text-[#94a3b8]">
          3 Core Rules
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Rule 1: Concatenation (ab) */}
        <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white font-mono">1. ab (Concatenation)</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-800/40">
              a · b
            </span>
          </div>

          <svg viewBox="0 0 360 175" className="w-full h-40 select-none">
            <defs>
              <marker id="rule-arr-1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Form A: 0 --a--> 1 --b--> 2 */}
            <g transform="translate(0, 10)">
              <circle cx="55" cy="30" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="55" y="34" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">0</text>

              <line x1="71" y1="30" x2="155" y2="30" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-1)" />
              <text x="113" y="20" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">a</text>

              <circle cx="173" cy="30" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="173" y="34" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">1</text>

              <line x1="189" y1="30" x2="273" y2="30" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-1)" />
              <text x="231" y="20" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">b</text>

              <circle cx="291" cy="30" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="291" y="34" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">2</text>
            </g>

            {/* OR label */}
            <text x="173" y="88" textAnchor="middle" fill="#f87171" fontSize="13" fontFamily="sans-serif" fontWeight="bold">
              OR
            </text>

            {/* Form B: 0 --a--> 1 --ε--> 2 --b--> 3 */}
            <g transform="translate(0, 102)">
              <circle cx="40" cy="32" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="40" y="36" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">0</text>

              <line x1="56" y1="32" x2="115" y2="32" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-1)" />
              <text x="86" y="22" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">a</text>

              <circle cx="133" cy="32" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="133" y="36" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">1</text>

              <line x1="149" y1="32" x2="208" y2="32" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-1)" />
              <text x="179" y="22" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

              <circle cx="226" cy="32" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="226" y="36" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">2</text>

              <line x1="242" y1="32" x2="301" y2="32" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-1)" />
              <text x="272" y="22" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">b</text>

              <circle cx="319" cy="32" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
              <text x="319" y="36" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">3</text>
            </g>
          </svg>

          <p className="text-[11px] text-[#94a3b8] leading-relaxed m-0">
            Connect accept state of <code className="text-white">a</code> to start state of <code className="text-white">b</code> directly or via an <code className="text-purple-400">ε</code>-transition.
          </p>
        </div>

        {/* Rule 2: Union (a+b / a|b) */}
        <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white font-mono">2. a+b / a|b (Union)</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/40">
              Alternation
            </span>
          </div>

          <svg viewBox="0 0 360 175" className="w-full h-40 select-none">
            <defs>
              <marker id="rule-arr-2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* 0 -> 1 (eps), 0 -> 3 (eps) */}
            <line x1="65" y1="78" x2="115" y2="45" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-2)" />
            <text x="84" y="54" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            <line x1="65" y1="96" x2="115" y2="129" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-2)" />
            <text x="84" y="128" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            {/* 1 -> 2 (a), 3 -> 4 (b) */}
            <line x1="147" y1="38" x2="213" y2="38" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-2)" />
            <text x="180" y="28" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">a</text>

            <line x1="147" y1="136" x2="213" y2="136" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-2)" />
            <text x="180" y="155" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">b</text>

            {/* 2 -> 5 (eps), 4 -> 5 (eps) */}
            <line x1="245" y1="45" x2="294" y2="78" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-2)" />
            <text x="275" y="54" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            <line x1="245" y1="129" x2="294" y2="96" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-2)" />
            <text x="275" y="128" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            {/* Nodes */}
            <circle cx="50" cy="87" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="50" y="91" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">0</text>

            <circle cx="131" cy="38" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="131" y="42" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">1</text>

            <circle cx="231" cy="38" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="231" y="42" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">2</text>

            <circle cx="131" cy="136" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="131" y="140" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">3</text>

            <circle cx="231" cy="136" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="231" y="140" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">4</text>

            <circle cx="310" cy="87" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="310" y="91" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">5</text>
          </svg>

          <p className="text-[11px] text-[#94a3b8] leading-relaxed m-0">
            Create new start <code className="text-white">0</code> and accept <code className="text-white">5</code>; branch in parallel via <code className="text-purple-400">ε</code>-moves to <code className="text-white">a</code> and <code className="text-white">b</code>.
          </p>
        </div>

        {/* Rule 3: Kleene Star (a*) */}
        <div className="bg-[#0b0f17] border border-[#262d38] rounded-lg p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white font-mono">3. a* (Kleene Star)</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
              0 or more
            </span>
          </div>

          <svg viewBox="0 0 360 175" className="w-full h-40 select-none">
            <defs>
              <marker id="rule-arr-3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#10b981" />
              </marker>
            </defs>

            {/* Bypass top arc: 0 -> 3 (eps) */}
            <path d="M 52 75 Q 180 8 308 75" fill="none" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-3)" />
            <text x="180" y="30" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            {/* Straight: 0 -> 1 (eps), 1 -> 2 (a), 2 -> 3 (eps) */}
            <line x1="62" y1="90" x2="115" y2="90" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-3)" />
            <text x="89" y="80" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            <line x1="149" y1="90" x2="211" y2="90" stroke="#e6e9ee" strokeWidth="2" markerEnd="url(#rule-arr-3)" />
            <text x="180" y="80" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">a</text>

            <line x1="245" y1="90" x2="298" y2="90" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-3)" />
            <text x="272" y="80" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            {/* Loopback bottom arc: 2 -> 1 (eps) */}
            <path d="M 225 106 Q 180 155 135 106" fill="none" stroke="#a855f7" strokeWidth="2" markerEnd="url(#rule-arr-3)" />
            <text x="180" y="148" textAnchor="middle" fill="#c084fc" fontSize="14" fontFamily="monospace" fontWeight="bold">ε</text>

            {/* Nodes */}
            <circle cx="46" cy="90" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="46" y="94" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">0</text>

            <circle cx="133" cy="90" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="133" y="94" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">1</text>

            <circle cx="229" cy="90" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="229" y="94" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">2</text>

            <circle cx="314" cy="90" r="16" fill="#161b22" stroke="#e6e9ee" strokeWidth="2" />
            <text x="314" y="94" textAnchor="middle" fill="#34d399" fontSize="13" fontFamily="monospace" fontWeight="bold">3</text>
          </svg>

          <p className="text-[11px] text-[#94a3b8] leading-relaxed m-0">
            Top <code className="text-purple-400">ε</code>-bypass allows 0 matches (<code className="text-white">0 → 3</code>); bottom <code className="text-purple-400">ε</code>-loopback repeats <code className="text-white">a</code> (<code className="text-white">2 → 1</code>).
          </p>
        </div>
      </div>
    </section>
  );
};
