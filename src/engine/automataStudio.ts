/**
 * Pure TypeScript Port of Compiler Design Project (regex_to_dfa)
 * Architecture:
 * 1. Shunting-Yard Regex Parser & Infix-to-Postfix (with explicit '.' concatenation insertion)
 * 2. Thompson's Construction (ε-NFA)
 * 3. Subset Construction (NFA to DFA)
 * 4. Hopcroft's Algorithm (DFA Minimization)
 * 5. State Elimination (DFA to Regular Expression)
 * 6. String Simulation on NFA, DFA, and Minimized DFA
 */

export const EPSILON = 'ε';
export const CONCAT_OP = '.';
export const UNION_OP = '|';
export const STAR_OP = '*';
export const PLUS_OP = '+';
export const OPTIONAL_OP = '?';
export const LPAREN = '(';
export const RPAREN = ')';

const PRECEDENCE: Record<string, number> = {
  [STAR_OP]: 3,
  [PLUS_OP]: 3,
  [OPTIONAL_OP]: 3,
  [CONCAT_OP]: 2,
  [UNION_OP]: 1,
};

export function isLiteral(token: string): boolean {
  if (token === EPSILON) return true;
  return ![CONCAT_OP, UNION_OP, STAR_OP, PLUS_OP, OPTIONAL_OP, LPAREN, RPAREN].includes(token);
}

export function normalizeRegexInput(regexStr: string): string {
  let s = regexStr.trim().replace(/\\e/gi, EPSILON).replace(/eps/gi, EPSILON);
  const cleaned: string[] = [];
  let i = 0;
  while (i < s.length) {
    if (s[i] === '\\' && i + 1 < s.length) {
      cleaned.push(s.slice(i, i + 2));
      i += 2;
    } else if (/\s/.test(s[i])) {
      i += 1;
    } else {
      cleaned.push(s[i]);
      i += 1;
    }
  }
  return cleaned.join('');
}

export function validateSyntax(regexStr: string): void {
  if (!regexStr) throw new Error("Regular expression cannot be empty.");
  let depth = 0;
  for (let idx = 0; idx < regexStr.length; idx++) {
    const ch = regexStr[idx];
    if (ch === LPAREN) depth++;
    else if (ch === RPAREN) {
      depth--;
      if (depth < 0) throw new Error(`Unmatched closing parenthesis ')' at index ${idx}.`);
    }
  }
  if (depth > 0) throw new Error(`Unmatched opening parenthesis '(' (mismatch count: ${depth}).`);

  const firstChar = regexStr[0];
  if ([STAR_OP, PLUS_OP, OPTIONAL_OP].includes(firstChar)) {
    throw new Error(`Unary operator '${firstChar}' cannot appear at the start of expression.`);
  }
}

export function insertExplicitConcat(regexStr: string): string {
  if (!regexStr) return "";
  const result: string[] = [];
  for (let i = 0; i < regexStr.length; i++) {
    const c1 = regexStr[i];
    result.push(c1);
    if (i + 1 < regexStr.length) {
      const c2 = regexStr[i + 1];
      const c1CanEnd = isLiteral(c1) || [STAR_OP, PLUS_OP, OPTIONAL_OP, RPAREN].includes(c1);
      const c2CanStart = isLiteral(c2) || c2 === LPAREN;
      if (c1CanEnd && c2CanStart) {
        result.push(CONCAT_OP);
      }
    }
  }
  return result.join('');
}

export function infixToPostfix(regexStr: string): string {
  const normalized = normalizeRegexInput(regexStr);
  validateSyntax(normalized);
  const formatted = insertExplicitConcat(normalized);

  const output: string[] = [];
  const opStack: string[] = [];

  for (let i = 0; i < formatted.length; i++) {
    const token = formatted[i];
    if (isLiteral(token)) {
      output.push(token);
    } else if (token === LPAREN) {
      opStack.push(token);
    } else if (token === RPAREN) {
      while (opStack.length > 0 && opStack[opStack.length - 1] !== LPAREN) {
        output.push(opStack.pop()!);
      }
      if (opStack.length === 0) throw new Error("Mismatched parentheses during parsing.");
      opStack.pop(); // Pop LPAREN
    } else {
      // Operator
      const prec = PRECEDENCE[token] || 0;
      while (opStack.length > 0 && opStack[opStack.length - 1] !== LPAREN) {
        const topPrec = PRECEDENCE[opStack[opStack.length - 1]] || 0;
        if (topPrec >= prec) {
          output.push(opStack.pop()!);
        } else {
          break;
        }
      }
      opStack.push(token);
    }
  }

  while (opStack.length > 0) {
    const top = opStack.pop()!;
    if (top === LPAREN || top === RPAREN) throw new Error("Mismatched parentheses at end of parsing.");
    output.push(top);
  }

  return output.join('');
}

// ==========================================
// THOMPSON'S CONSTRUCTION (ε-NFA)
// ==========================================

export interface NFAState {
  id: number;
  name: string;
}

export interface NFATransition {
  from: number;
  to: number;
  symbol: string;
  route?: string;
}

export interface ThompsonStep {
  step: number;
  operator: string;
  subexpression: string;
  description: string;
  statesCreated: number[];
  transitionsAdded: NFATransition[];
  fragmentStart: number;
  fragmentAccept: number;
  fragmentStates: number[];
  fragmentTransitions: NFATransition[];
}

export class NFAFragment {
  start: NFAState;
  accept: NFAState;
  states: Set<number>;
  transitions: NFATransition[];

  constructor(start: NFAState, accept: NFAState) {
    this.start = start;
    this.accept = accept;
    this.states = new Set([start.id, accept.id]);
    this.transitions = [];
  }
}

export interface NFAResult {
  startState: number;
  acceptStates: number[];
  states: { id: number; name: string }[];
  alphabet: string[];
  transitions: NFATransition[];
  steps: ThompsonStep[];
}

export function buildThompsonNFA(postfix: string): NFAResult {
  let stateCounter = 0;
  const createNFAState = (): NFAState => {
    const id = stateCounter++;
    return { id, name: `s${id}` };
  };

  const stack: NFAFragment[] = [];
  const exprStack: string[] = []; // tracks string form of each fragment on stack
  const steps: ThompsonStep[] = [];
  const alphabet = new Set<string>();
  let stepIdx = 1;

  for (let i = 0; i < postfix.length; i++) {
    const token = postfix[i];

    if (isLiteral(token)) {
      if (token !== EPSILON) alphabet.add(token);
      const s0 = createNFAState();
      const s1 = createNFAState();
      const frag = new NFAFragment(s0, s1);
      const trans: NFATransition = { from: s0.id, to: s1.id, symbol: token, route: 'straight' };
      frag.transitions.push(trans);
      const exprStr = token === EPSILON ? 'ε' : token;

      steps.push({
        step: stepIdx++,
        operator: `Literal '${token}'`,
        subexpression: exprStr,
        description: `Created base transition (${s0.name} --[${token}]--> ${s1.name})`,
        statesCreated: [s0.id, s1.id],
        transitionsAdded: [trans],
        fragmentStart: frag.start.id,
        fragmentAccept: frag.accept.id,
        fragmentStates: Array.from(frag.states).sort((a, b) => a - b),
        fragmentTransitions: [...frag.transitions]
      });
      stack.push(frag);
      exprStack.push(exprStr);
    } else if (token === CONCAT_OP) {
      if (stack.length < 2) throw new Error("Invalid regex: not enough operands for concatenation.");
      const frag2 = stack.pop()!;
      const frag1 = stack.pop()!;
      const expr2 = exprStack.pop() ?? 'B';
      const expr1 = exprStack.pop() ?? 'A';

      // Connect accept of frag1 to start of frag2 via ε
      const connectTrans: NFATransition = { from: frag1.accept.id, to: frag2.start.id, symbol: EPSILON, route: 'straight' };
      const merged = new NFAFragment(frag1.start, frag2.accept);
      merged.states = new Set([...frag1.states, ...frag2.states]);
      merged.transitions = [...frag1.transitions, connectTrans, ...frag2.transitions];
      const exprStr = `${expr1}${expr2}`;

      steps.push({
        step: stepIdx++,
        operator: "Concatenation (.)",
        subexpression: exprStr,
        description: `Linked accept state s${frag1.accept.id} of first fragment to start state s${frag2.start.id} of second fragment with ε-transition`,
        statesCreated: [],
        transitionsAdded: [connectTrans],
        fragmentStart: merged.start.id,
        fragmentAccept: merged.accept.id,
        fragmentStates: Array.from(merged.states).sort((a, b) => a - b),
        fragmentTransitions: [...merged.transitions]
      });
      stack.push(merged);
      exprStack.push(exprStr);
    } else if (token === UNION_OP) {
      if (stack.length < 2) throw new Error("Invalid regex: not enough operands for union.");
      const frag2 = stack.pop()!;
      const frag1 = stack.pop()!;
      const expr2 = exprStack.pop() ?? 'B';
      const expr1 = exprStack.pop() ?? 'A';

      const s0 = createNFAState();
      const s3 = createNFAState();
      const merged = new NFAFragment(s0, s3);
      merged.states = new Set([s0.id, s3.id, ...frag1.states, ...frag2.states]);

      const t1: NFATransition = { from: s0.id, to: frag1.start.id, symbol: EPSILON, route: 'diagonal_up' };
      const t2: NFATransition = { from: s0.id, to: frag2.start.id, symbol: EPSILON, route: 'diagonal_down' };
      const t3: NFATransition = { from: frag1.accept.id, to: s3.id, symbol: EPSILON, route: 'diagonal_up' };
      const t4: NFATransition = { from: frag2.accept.id, to: s3.id, symbol: EPSILON, route: 'diagonal_down' };

      const added = [t1, t2, t3, t4];
      merged.transitions = [...frag1.transitions, ...frag2.transitions, ...added];
      const exprStr = `(${expr1}|${expr2})`;

      steps.push({
        step: stepIdx++,
        operator: "Union / Alternation (|)",
        subexpression: exprStr,
        description: `Constructed parallel branches: branched new start s${s0.id} to s${frag1.start.id} and s${frag2.start.id}; joined both accept states into new accept s${s3.id}`,
        statesCreated: [s0.id, s3.id],
        transitionsAdded: added,
        fragmentStart: merged.start.id,
        fragmentAccept: merged.accept.id,
        fragmentStates: Array.from(merged.states).sort((a, b) => a - b),
        fragmentTransitions: [...merged.transitions]
      });
      stack.push(merged);
      exprStack.push(exprStr);
    } else if (token === STAR_OP) {
      if (stack.length < 1) throw new Error("Invalid regex: not enough operands for Kleene star.");
      const frag = stack.pop()!;
      const innerExpr = exprStack.pop() ?? 'A';

      const s0 = createNFAState();
      const s3 = createNFAState();
      const merged = new NFAFragment(s0, s3);
      merged.states = new Set([s0.id, s3.id, ...frag.states]);

      const forward: NFATransition = { from: s0.id, to: frag.start.id, symbol: EPSILON, route: 'straight' };
      const bypass: NFATransition = { from: s0.id, to: s3.id, symbol: EPSILON, route: 'bypass_bottom' };
      const loopback: NFATransition = { from: frag.accept.id, to: frag.start.id, symbol: EPSILON, route: 'loopback_top' };
      const finish: NFATransition = { from: frag.accept.id, to: s3.id, symbol: EPSILON, route: 'straight' };

      const added = [forward, bypass, loopback, finish];
      merged.transitions = [...frag.transitions, ...added];
      const exprStr = `(${innerExpr})*`;

      steps.push({
        step: stepIdx++,
        operator: "Kleene Star (*)",
        subexpression: exprStr,
        description: `Created new start s${s0.id} and accept s${s3.id}. Added ε-bypass (zero matches) and ε-loopback (one or more matches).`,
        statesCreated: [s0.id, s3.id],
        transitionsAdded: added,
        fragmentStart: merged.start.id,
        fragmentAccept: merged.accept.id,
        fragmentStates: Array.from(merged.states).sort((a, b) => a - b),
        fragmentTransitions: [...merged.transitions]
      });
      stack.push(merged);
      exprStack.push(exprStr);
    } else if (token === PLUS_OP) {
      // A+ = A.A*
      if (stack.length < 1) throw new Error("Invalid regex: missing operand for +");
      const frag = stack.pop()!;
      const innerExpr = exprStack.pop() ?? 'A';
      const s0 = createNFAState();
      const s3 = createNFAState();
      const merged = new NFAFragment(s0, s3);
      merged.states = new Set([s0.id, s3.id, ...frag.states]);

      const forward: NFATransition = { from: s0.id, to: frag.start.id, symbol: EPSILON, route: 'straight' };
      const loopback: NFATransition = { from: frag.accept.id, to: frag.start.id, symbol: EPSILON, route: 'loopback_top' };
      const finish: NFATransition = { from: frag.accept.id, to: s3.id, symbol: EPSILON, route: 'straight' };

      const added = [forward, loopback, finish];
      merged.transitions = [...frag.transitions, ...added];
      const exprStr = `(${innerExpr})+`;

      steps.push({
        step: stepIdx++,
        operator: "Positive Closure (+)",
        subexpression: exprStr,
        description: `Constructed 1-or-more repetition with loopback but without initial bypass.`,
        statesCreated: [s0.id, s3.id],
        transitionsAdded: added,
        fragmentStart: merged.start.id,
        fragmentAccept: merged.accept.id,
        fragmentStates: Array.from(merged.states).sort((a, b) => a - b),
        fragmentTransitions: [...merged.transitions]
      });
      stack.push(merged);
      exprStack.push(exprStr);
    } else if (token === OPTIONAL_OP) {
      // A? = A | ε
      if (stack.length < 1) throw new Error("Invalid regex: missing operand for ?");
      const frag = stack.pop()!;
      const innerExpr = exprStack.pop() ?? 'A';
      const s0 = createNFAState();
      const s3 = createNFAState();
      const merged = new NFAFragment(s0, s3);
      merged.states = new Set([s0.id, s3.id, ...frag.states]);

      const forward: NFATransition = { from: s0.id, to: frag.start.id, symbol: EPSILON, route: 'straight' };
      const bypass: NFATransition = { from: s0.id, to: s3.id, symbol: EPSILON, route: 'bypass_bottom' };
      const finish: NFATransition = { from: frag.accept.id, to: s3.id, symbol: EPSILON, route: 'straight' };

      const added = [forward, bypass, finish];
      merged.transitions = [...frag.transitions, ...added];
      const exprStr = `(${innerExpr})?`;

      steps.push({
        step: stepIdx++,
        operator: "Optional (?)",
        subexpression: exprStr,
        description: `Added ε-bypass around fragment to allow optional 0 or 1 occurrence.`,
        statesCreated: [s0.id, s3.id],
        transitionsAdded: added,
        fragmentStart: merged.start.id,
        fragmentAccept: merged.accept.id,
        fragmentStates: Array.from(merged.states).sort((a, b) => a - b),
        fragmentTransitions: [...merged.transitions]
      });
      stack.push(merged);
      exprStack.push(exprStr);
    }
  }

  if (stack.length !== 1) throw new Error("Invalid regular expression structure.");
  const finalFrag = stack[0];

  const statesList = Array.from(finalFrag.states).sort((a, b) => a - b).map(id => ({
    id,
    name: `s${id}`
  }));

  return {
    startState: finalFrag.start.id,
    acceptStates: [finalFrag.accept.id],
    states: statesList,
    alphabet: Array.from(alphabet).sort(),
    transitions: finalFrag.transitions,
    steps
  };
}

// ==========================================
// SUBSET CONSTRUCTION (NFA TO DFA)
// ==========================================

export function epsilonClosure(stateIds: number[], transitions: NFATransition[]): number[] {
  const closure = new Set<number>(stateIds);
  const queue = [...stateIds];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const t of transitions) {
      if (t.from === curr && t.symbol === EPSILON) {
        if (!closure.has(t.to)) {
          closure.add(t.to);
          queue.push(t.to);
        }
      }
    }
  }

  return Array.from(closure).sort((a, b) => a - b);
}

export function move(stateIds: number[], symbol: string, transitions: NFATransition[]): number[] {
  const targets = new Set<number>();
  for (const s of stateIds) {
    for (const t of transitions) {
      if (t.from === s && t.symbol === symbol) {
        targets.add(t.to);
      }
    }
  }
  return Array.from(targets).sort((a, b) => a - b);
}

export interface DFASubsetStep {
  step: number;
  dfaStateName: string;
  nfaSubset: number[];
  symbol?: string;
  moveSet?: number[];
  resultingClosure?: number[];
  targetDFAState?: string;
  description: string;
}

export interface DFAResult {
  startState: number;
  acceptStates: number[];
  states: {
    id: number;
    name: string;
    nfaSubset: number[];
    isAccept: boolean;
    isStart: boolean;
  }[];
  alphabet: string[];
  transitions: { from: number; to: number; symbol: string }[];
  steps: DFASubsetStep[];
}

export function nfaToDfa(nfa: NFAResult): DFAResult {
  const initialClosure = epsilonClosure([nfa.startState], nfa.transitions);
  const subsetToId = new Map<string, number>();
  const idToSubset: number[][] = [];
  const stateNames: string[] = [];

  const key = (arr: number[]) => arr.join(',');
  subsetToId.set(key(initialClosure), 0);
  idToSubset.push(initialClosure);
  stateNames.push('q0');

  const transitions: { from: number; to: number; symbol: string }[] = [];
  const steps: DFASubsetStep[] = [];
  const queue: number[] = [0];
  let stepIdx = 1;

  steps.push({
    step: stepIdx++,
    dfaStateName: 'q0',
    nfaSubset: initialClosure,
    description: `Computed ε-closure of NFA start state {s${nfa.startState}} → DFA start state q0 = {${initialClosure.map(x => `s${x}`).join(', ')}}`
  });

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentSubset = idToSubset[currentId];
    const currentName = stateNames[currentId];

    for (const sym of nfa.alphabet) {
      const moved = move(currentSubset, sym, nfa.transitions);
      if (moved.length === 0) continue; // No transition or dead path

      const closed = epsilonClosure(moved, nfa.transitions);
      const k = key(closed);

      let targetId: number;
      let isNew = false;

      if (subsetToId.has(k)) {
        targetId = subsetToId.get(k)!;
      } else {
        isNew = true;
        targetId = idToSubset.length;
        subsetToId.set(k, targetId);
        idToSubset.push(closed);
        stateNames.push(`q${targetId}`);
        queue.push(targetId);
      }

      transitions.push({ from: currentId, to: targetId, symbol: sym });

      steps.push({
        step: stepIdx++,
        dfaStateName: currentName,
        nfaSubset: currentSubset,
        symbol: sym,
        moveSet: moved,
        resultingClosure: closed,
        targetDFAState: stateNames[targetId],
        description: `δ(${currentName}, '${sym}'): Move={${moved.map(x => `s${x}`).join(', ')}} → ε-closure={${closed.map(x => `s${x}`).join(', ')}} → ${isNew ? `Discovered new state ${stateNames[targetId]}` : `Transition to existing ${stateNames[targetId]}`}`
      });
    }
  }

  const dfaStates = idToSubset.map((sub, idx) => {
    const isAccept = sub.some(sId => nfa.acceptStates.includes(sId));
    return {
      id: idx,
      name: stateNames[idx],
      nfaSubset: sub,
      isAccept,
      isStart: idx === 0
    };
  });

  return {
    startState: 0,
    acceptStates: dfaStates.filter(s => s.isAccept).map(s => s.id),
    states: dfaStates,
    alphabet: nfa.alphabet,
    transitions,
    steps
  };
}

// ==========================================
// HOPCROFT'S MINIMIZATION (DFA TO MIN DFA)
// ==========================================

export interface MinimizationStep {
  step: number;
  partitions: string[][];
  refinedOn?: { symbol: string; splitGroup: string[] };
  description: string;
}

export interface MinimizedDFAResult {
  startState: number;
  acceptStates: number[];
  states: {
    id: number;
    name: string;
    originalStates: number[];
    isAccept: boolean;
    isStart: boolean;
  }[];
  alphabet: string[];
  transitions: { from: number; to: number; symbol: string }[];
  steps: MinimizationStep[];
}

export function minimizeDfa(dfa: DFAResult): MinimizedDFAResult {
  // 1. Separate into accepting and non-accepting partitions
  const acceptSet = new Set(dfa.acceptStates);
  const nonAccept = dfa.states.filter(s => !acceptSet.has(s.id)).map(s => s.id);
  const accept = dfa.states.filter(s => acceptSet.has(s.id)).map(s => s.id);

  let P: number[][] = [];
  if (nonAccept.length > 0) P.push(nonAccept);
  if (accept.length > 0) P.push(accept);

  const steps: MinimizationStep[] = [];
  let stepIdx = 1;

  steps.push({
    step: stepIdx++,
    partitions: P.map(grp => grp.map(id => `q${id}`)),
    description: `Initial partition P0: Split into Non-Accepting {${nonAccept.map(x => `q${x}`).join(', ')}} and Accepting {${accept.map(x => `q${x}`).join(', ')}}`
  });

  // Find transition targets
  const getTarget = (sId: number, sym: string): number | null => {
    const t = dfa.transitions.find(tr => tr.from === sId && tr.symbol === sym);
    return t ? t.to : null;
  };

  const getGroupIdx = (sId: number | null, partitions: number[][]): number => {
    if (sId === null) return -1;
    return partitions.findIndex(grp => grp.includes(sId));
  };

  // Refinement loop
  let changed = true;
  while (changed) {
    changed = false;
    const newP: number[][] = [];

    for (const group of P) {
      if (group.length <= 1) {
        newP.push(group);
        continue;
      }

      // Partition group based on behavior across alphabet
      const subGroups = new Map<string, number[]>();
      for (const s of group) {
        const signature = dfa.alphabet.map(sym => getGroupIdx(getTarget(s, sym), P)).join('|');
        if (!subGroups.has(signature)) subGroups.set(signature, []);
        subGroups.get(signature)!.push(s);
      }

      if (subGroups.size > 1) {
        changed = true;
        for (const sub of subGroups.values()) {
          newP.push(sub);
        }
        steps.push({
          step: stepIdx++,
          partitions: newP.map(grp => grp.map(id => `q${id}`)),
          description: `Refined group {${group.map(x => `q${x}`).join(', ')}} into ${subGroups.size} distinct sub-partitions based on transition signatures.`
        });
      } else {
        newP.push(group);
      }
    }
    P = newP;
  }

  // Build Minimized DFA
  const minStates = P.map((grp, idx) => {
    const isStart = grp.includes(dfa.startState);
    const isAccept = grp.some(id => dfa.acceptStates.includes(id));
    return {
      id: idx,
      name: `M${idx}`,
      originalStates: grp,
      isAccept,
      isStart
    };
  });

  const stateToMinId = new Map<number, number>();
  P.forEach((grp, idx) => {
    grp.forEach(origId => stateToMinId.set(origId, idx));
  });

  const minTransitions: { from: number; to: number; symbol: string }[] = [];
  const seenTrans = new Set<string>();

  for (const t of dfa.transitions) {
    const fromMin = stateToMinId.get(t.from);
    const toMin = stateToMinId.get(t.to);
    if (fromMin !== undefined && toMin !== undefined) {
      const k = `${fromMin}->${toMin}:${t.symbol}`;
      if (!seenTrans.has(k)) {
        seenTrans.add(k);
        minTransitions.push({ from: fromMin, to: toMin, symbol: t.symbol });
      }
    }
  }

  const startMinState = minStates.find(s => s.isStart)?.id ?? 0;

  return {
    startState: startMinState,
    acceptStates: minStates.filter(s => s.isAccept).map(s => s.id),
    states: minStates,
    alphabet: dfa.alphabet,
    transitions: minTransitions,
    steps
  };
}

// ==========================================
// DFA TO REGULAR EXPRESSION (STATE ELIMINATION)
// ==========================================

export interface StateEliminationStep {
  step: number;
  eliminatedState?: string;
  gnfaTransitions: { from: string; to: string; regex: string }[];
  description: string;
}

export interface RegexFromDFAResult {
  regularExpression: string;
  steps: StateEliminationStep[];
}

export function dfaToRegex(dfa: DFAResult): RegexFromDFAResult {
  const steps: StateEliminationStep[] = [];
  let stepIdx = 1;

  // Generalized NFA (GNFA) setup:
  // Add new Start state 'S' and new Accept state 'F'
  const S = 'Start';
  const F = 'Final';
  const intermediateStates = dfa.states.map(s => s.name);

  // Table of expressions between states: Map "u->v" to regex
  const R = new Map<string, string>();
  const key = (u: string, v: string) => `${u}->${v}`;

  // Transition from S to original start state q0 via ε
  R.set(key(S, `q${dfa.startState}`), EPSILON);

  // Transitions from all accepting states to F via ε
  for (const accId of dfa.acceptStates) {
    R.set(key(`q${accId}`, F), EPSILON);
  }

  // Original DFA transitions
  for (const t of dfa.transitions) {
    const u = `q${t.from}`;
    const v = `q${t.to}`;
    const k = key(u, v);
    if (R.has(k)) {
      R.set(k, `(${R.get(k)}|${t.symbol})`);
    } else {
      R.set(k, t.symbol);
    }
  }

  const getGNFATransitions = () => {
    const list: { from: string; to: string; regex: string }[] = [];
    for (const [k, expr] of R.entries()) {
      const [u, v] = k.split('->');
      list.push({ from: u, to: v, regex: expr });
    }
    return list;
  };

  steps.push({
    step: stepIdx++,
    gnfaTransitions: getGNFATransitions(),
    description: `Constructed GNFA: Created new Start state '${S}' with ε-transition to 'q${dfa.startState}', and merged accept states into new Final state '${F}' with ε-transitions.`
  });

  // State Elimination: Eliminate states one by one
  const statesToEliminate = [...intermediateStates];

  for (const q of statesToEliminate) {
    const qSelfLoop = R.get(key(q, q)) || null;
    const qLoopStar = qSelfLoop ? (qSelfLoop.length === 1 ? `${qSelfLoop}*` : `(${qSelfLoop})*`) : '';

    // Find all predecessors p (p != q)
    const allStates = [S, F, ...statesToEliminate];
    const preds = allStates.filter(p => p !== q && R.has(key(p, q)));
    const succs = allStates.filter(r => r !== q && R.has(key(q, r)));

    for (const p of preds) {
      const R_pq = R.get(key(p, q))!;
      for (const r of succs) {
        const R_qr = R.get(key(q, r))!;
        const R_pr = R.get(key(p, r)) || null;

        // Path formula: R_pr' = R_pr | R_pq (R_qq)* R_qr
        let bypass = `${R_pq}${qLoopStar}${R_qr}`;
        if (R_pq === EPSILON) bypass = `${qLoopStar}${R_qr}`;
        if (R_qr === EPSILON) bypass = `${R_pq}${qLoopStar}`;
        if (R_pq === EPSILON && R_qr === EPSILON) bypass = qLoopStar || EPSILON;

        let newExpr: string;
        if (R_pr) {
          newExpr = `(${R_pr}|${bypass})`;
        } else {
          newExpr = bypass;
        }

        R.set(key(p, r), newExpr);
      }
    }

    // Remove all edges incident on q
    for (const s of allStates) {
      R.delete(key(s, q));
      R.delete(key(q, s));
    }

    steps.push({
      step: stepIdx++,
      eliminatedState: q,
      gnfaTransitions: getGNFATransitions(),
      description: `Eliminated intermediate state '${q}'. Re-routed incoming paths from predecessors through optional loopback ${qLoopStar || 'ε'} to successors.`
    });
  }

  const finalRegex = R.get(key(S, F)) || EPSILON;

  return {
    regularExpression: finalRegex,
    steps
  };
}

// ==========================================
// STRING SIMULATION ON NFA, DFA & MIN DFA
// ==========================================

export interface NFASimStep {
  step: number;
  symbol: string;
  activeStates: number[];
}

export interface DFASimStep {
  step: number;
  symbol: string;
  stateId: number | null;
  stateName: string;
}

export interface SimulationResult {
  inputString: string;
  accepted: boolean;
  equivalentAcrossAll: boolean;
  nfa: {
    accepted: boolean;
    finalStates: number[];
    trace: NFASimStep[];
  };
  dfa: {
    accepted: boolean;
    finalState: number | null;
    trace: DFASimStep[];
  };
  minDfa: {
    accepted: boolean;
    finalState: number | null;
    trace: DFASimStep[];
  };
}

export function simulateNFA(nfa: NFAResult, inputString: string) {
  let currentStates = epsilonClosure([nfa.startState], nfa.transitions);
  const trace: NFASimStep[] = [
    {
      step: 0,
      symbol: 'ε-start',
      activeStates: [...currentStates]
    }
  ];

  for (let idx = 0; idx < inputString.length; idx++) {
    const char = inputString[idx];
    const targets = move(currentStates, char, nfa.transitions);
    currentStates = epsilonClosure(targets, nfa.transitions);
    trace.push({
      step: idx + 1,
      symbol: char,
      activeStates: [...currentStates]
    });
    if (currentStates.length === 0) break;
  }

  const accepted = currentStates.some((s) => nfa.acceptStates.includes(s));
  return {
    accepted,
    finalStates: currentStates,
    trace
  };
}

export function simulateDFA(dfa: DFAResult, inputString: string) {
  let curr: number | null = dfa.startState;
  const trace: DFASimStep[] = [
    {
      step: 0,
      symbol: 'start',
      stateId: curr,
      stateName: `D${curr}`
    }
  ];

  let rejectedEarly = false;
  for (let idx = 0; idx < inputString.length; idx++) {
    const char = inputString[idx];
    if (curr === null) break;
    const tr = dfa.transitions.find((t) => t.from === curr && t.symbol === char);
    if (!tr) {
      trace.push({
        step: idx + 1,
        symbol: char,
        stateId: null,
        stateName: 'TRAP / SINK (Rejected)'
      });
      rejectedEarly = true;
      curr = null;
      break;
    }
    curr = tr.to;
    trace.push({
      step: idx + 1,
      symbol: char,
      stateId: curr,
      stateName: `D${curr}`
    });
  }

  const accepted = !rejectedEarly && curr !== null && dfa.acceptStates.includes(curr);
  return {
    accepted,
    finalState: curr,
    trace
  };
}

export function simulateMinDFA(minDfa: MinimizedDFAResult, inputString: string) {
  let curr: number | null = minDfa.startState;
  const trace: DFASimStep[] = [
    {
      step: 0,
      symbol: 'start',
      stateId: curr,
      stateName: `M${curr}`
    }
  ];

  let rejectedEarly = false;
  for (let idx = 0; idx < inputString.length; idx++) {
    const char = inputString[idx];
    if (curr === null) break;
    const tr = minDfa.transitions.find((t) => t.from === curr && t.symbol === char);
    if (!tr) {
      trace.push({
        step: idx + 1,
        symbol: char,
        stateId: null,
        stateName: 'TRAP / SINK (Rejected)'
      });
      rejectedEarly = true;
      curr = null;
      break;
    }
    curr = tr.to;
    trace.push({
      step: idx + 1,
      symbol: char,
      stateId: curr,
      stateName: `M${curr}`
    });
  }

  const accepted = !rejectedEarly && curr !== null && minDfa.acceptStates.includes(curr);
  return {
    accepted,
    finalState: curr,
    trace
  };
}

export function testStringOnAll(
  nfa: NFAResult,
  dfa: DFAResult,
  minDfa: MinimizedDFAResult,
  inputString: string
): SimulationResult {
  const nfaRes = simulateNFA(nfa, inputString);
  const dfaRes = simulateDFA(dfa, inputString);
  const minRes = simulateMinDFA(minDfa, inputString);

  return {
    inputString,
    accepted: minRes.accepted,
    equivalentAcrossAll: nfaRes.accepted === dfaRes.accepted && dfaRes.accepted === minRes.accepted,
    nfa: nfaRes,
    dfa: dfaRes,
    minDfa: minRes
  };
}
