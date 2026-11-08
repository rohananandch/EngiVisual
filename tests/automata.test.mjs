import test from 'node:test';
import assert from 'node:assert';
import { 
  infixToPostfix, 
  buildThompsonNFA, 
  nfaToDfa, 
  minimizeDfa, 
  dfaToRegex 
} from '../src/engine/automataStudio.ts';
import { 
  parseNaturalLanguagePrompt, 
  synthesizeDFA, 
  checkLanguageSatisfaction 
} from '../src/engine/dfaGenerator.ts';

test('Regex to Postfix with Explicit Concat', () => {
  const postfix = infixToPostfix('(a|b)*abb');
  assert.strictEqual(postfix, 'ab|*a.b.b.');
});

test('Thompson NFA Construction', () => {
  const postfix = infixToPostfix('ab');
  const nfa = buildThompsonNFA(postfix);
  assert.ok(nfa.states.length > 0);
  assert.strictEqual(nfa.alphabet.includes('a'), true);
  assert.strictEqual(nfa.alphabet.includes('b'), true);
});

test('NFA to Powerset DFA and Hopcroft Minimization', () => {
  const postfix = infixToPostfix('(a|b)*abb');
  const nfa = buildThompsonNFA(postfix);
  const dfa = nfaToDfa(nfa);
  const minDfa = minimizeDfa(dfa);

  assert.ok(dfa.states.length >= minDfa.states.length);
  // (a|b)*abb has 4 states in minimal DFA
  assert.strictEqual(minDfa.states.length, 4);
});

test('DFA to Regular Expression State Elimination', () => {
  const postfix = infixToPostfix('ab');
  const nfa = buildThompsonNFA(postfix);
  const dfa = nfaToDfa(nfa);
  const regexResult = dfaToRegex(dfa);
  assert.ok(regexResult.regularExpression.length > 0);
});

test('Natural Language DFA Synthesizer (Example 1: Starts and ends with 1)', () => {
  const prompt = "Construct a DFA over {0,1} that starts with 1 and ends with 1";
  const { conditions } = parseNaturalLanguagePrompt(prompt);
  assert.strictEqual(conditions.startsWith, '1');
  assert.strictEqual(conditions.endsWith, '1');

  const dfa = synthesizeDFA(conditions);
  // Test 101 -> Accepted
  const testString = (s) => {
    let curr = dfa.startState;
    for (const ch of s) {
      const tr = dfa.transitions.find(t => t.from === curr && t.symbol === ch);
      if (!tr) return false;
      curr = tr.to;
    }
    return dfa.acceptStates.includes(curr);
  };

  assert.strictEqual(testString('1'), true);
  assert.strictEqual(testString('11'), true);
  assert.strictEqual(testString('101'), true);
  assert.strictEqual(testString('1001'), true);
  assert.strictEqual(testString('10'), false);
  assert.strictEqual(testString('01'), false);
  assert.strictEqual(testString('1100'), false);
});

test('Natural Language DFA Synthesizer (Example 2: Starts with 1, ends with 1, contains at least one 0)', () => {
  const prompt = "Construct a DFA over {0,1} that starts with 1, ends with 1 and contains at least one 0";
  const { conditions } = parseNaturalLanguagePrompt(prompt);
  assert.strictEqual(conditions.startsWith, '1');
  assert.strictEqual(conditions.endsWith, '1');
  assert.strictEqual(conditions.contains, '0');

  const dfa = synthesizeDFA(conditions);
  const testString = (s) => {
    let curr = dfa.startState;
    for (const ch of s) {
      const tr = dfa.transitions.find(t => t.from === curr && t.symbol === ch);
      if (!tr) return false;
      curr = tr.to;
    }
    return dfa.acceptStates.includes(curr);
  };

  assert.strictEqual(testString('101'), true);
  assert.strictEqual(testString('1001'), true);
  assert.strictEqual(testString('1101'), true);
  assert.strictEqual(testString('11'), false);
  assert.strictEqual(testString('1000'), false);
  assert.strictEqual(testString('001'), false);
});
