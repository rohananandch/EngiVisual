/**
 * Full Compiler Design Pipeline Engine
 * 1. Lexical Analysis (Tokenizer)
 * 2. Syntax Analysis (Recursive Descent Parser -> AST / Syntax Tree)
 * 3. Semantic Analysis (Symbol Table & Type Inference / Diagnostics)
 * 4. Intermediate Code Generation (Three-Address Code, Quadruples, Triples, Indirect Triples)
 * 5. Code Optimization (Constant Folding, Algebraic Identities, CSE, Copy Propagation, Dead Code)
 */

export type TokenType =
  | 'KEYWORD'
  | 'IDENTIFIER'
  | 'INT_LITERAL'
  | 'FLOAT_LITERAL'
  | 'OPERATOR'
  | 'ASSIGN'
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACE'
  | 'RBRACE'
  | 'SEMICOLON'
  | 'COMMA';

export interface Token {
  index: number;
  lexeme: string;
  type: TokenType;
  line: number;
  col: number;
}

export interface ASTNode {
  id: string;
  kind: 'Program' | 'VarDecl' | 'Assign' | 'BinaryOp' | 'UnaryOp' | 'Identifier' | 'Literal';
  label: string;
  inferredType?: string;
  children: ASTNode[];
  meta?: {
    varType?: string;
    name?: string;
    op?: string;
    value?: string;
    line?: number;
  };
}

export interface SymbolEntry {
  name: string;
  type: string;
  scope: string;
  line: number;
  initialized: boolean;
  valueHint?: string;
}

export interface SemanticDiag {
  severity: 'info' | 'warning' | 'error';
  message: string;
  line?: number;
}

export interface TACInstr {
  index: number;
  op: string;
  arg1: string;
  arg2: string;
  result: string;
  text: string;
}

export interface Quadruple {
  index: number;
  op: string;
  arg1: string;
  arg2: string;
  result: string;
}

export interface Triple {
  index: number;
  op: string;
  arg1: string;
  arg2: string;
}

export interface CompilerPipelineResult {
  source: string;
  tokens: Token[];
  ast: ASTNode;
  symbolTable: SymbolEntry[];
  diagnostics: SemanticDiag[];
  tac: TACInstr[];
  quadruples: Quadruple[];
  triples: Triple[];
  indirectTriples: { pointer: number; tripleRef: number }[];
  optimizedTac: TACInstr[];
  optimizedQuadruples: Quadruple[];
  optimizedTriples: Triple[];
  optimizationLog: string[];
}

const KEYWORDS = new Set(['int', 'float', 'double', 'char', 'bool', 'return', 'if', 'else', 'while', 'for']);

export function lexCode(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  let col = 1;
  let idx = 0;

  while (i < source.length) {
    const ch = source[i];

    if (ch === '\n') {
      line++;
      col = 1;
      i++;
      continue;
    }
    if (/\s/.test(ch)) {
      col++;
      i++;
      continue;
    }

    // Single-line comment //
    if (ch === '/' && source[i + 1] === '/') {
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }

    // Number (int or float)
    if (/[0-9]/.test(ch)) {
      const startCol = col;
      let num = '';
      let isFloat = false;
      while (i < source.length && (/[0-9]/.test(source[i]) || (source[i] === '.' && !isFloat))) {
        if (source[i] === '.') isFloat = true;
        num += source[i];
        i++;
        col++;
      }
      tokens.push({
        index: idx++,
        lexeme: num,
        type: isFloat ? 'FLOAT_LITERAL' : 'INT_LITERAL',
        line,
        col: startCol,
      });
      continue;
    }

    // Identifier or Keyword
    if (/[a-zA-Z_]/.test(ch)) {
      const startCol = col;
      let word = '';
      while (i < source.length && /[a-zA-Z0-9_]/.test(source[i])) {
        word += source[i];
        i++;
        col++;
      }
      tokens.push({
        index: idx++,
        lexeme: word,
        type: KEYWORDS.has(word) ? 'KEYWORD' : 'IDENTIFIER',
        line,
        col: startCol,
      });
      continue;
    }

    // Two-char operators
    const two = source.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '&&', '||'].includes(two)) {
      tokens.push({ index: idx++, lexeme: two, type: 'OPERATOR', line, col });
      i += 2;
      col += 2;
      continue;
    }

    // Single-char tokens
    if (ch === '=') {
      tokens.push({ index: idx++, lexeme: '=', type: 'ASSIGN', line, col });
      i++;
      col++;
      continue;
    }
    if ('+-*/%<>|&^!?'.includes(ch)) {
      tokens.push({ index: idx++, lexeme: ch, type: 'OPERATOR', line, col });
      i++;
      col++;
      continue;
    }
    if (ch === '(') { tokens.push({ index: idx++, lexeme: '(', type: 'LPAREN', line, col }); i++; col++; continue; }
    if (ch === ')') { tokens.push({ index: idx++, lexeme: ')', type: 'RPAREN', line, col }); i++; col++; continue; }
    if (ch === '{') { tokens.push({ index: idx++, lexeme: '{', type: 'LBRACE', line, col }); i++; col++; continue; }
    if (ch === '}') { tokens.push({ index: idx++, lexeme: '}', type: 'RBRACE', line, col }); i++; col++; continue; }
    if (ch === ';') { tokens.push({ index: idx++, lexeme: ';', type: 'SEMICOLON', line, col }); i++; col++; continue; }
    if (ch === ',') { tokens.push({ index: idx++, lexeme: ',', type: 'COMMA', line, col }); i++; col++; continue; }

    // Unknown char
    tokens.push({ index: idx++, lexeme: ch, type: 'OPERATOR', line, col });
    i++;
    col++;
  }

  return tokens;
}

// ==========================================
// 2. SYNTAX ANALYSIS (Recursive Descent)
// ==========================================
export function parseToAST(tokens: Token[]): ASTNode {
  let pos = 0;
  let nodeCounter = 0;
  const nextId = () => `n${nodeCounter++}`;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseProgram(): ASTNode {
    const stmts: ASTNode[] = [];
    while (pos < tokens.length) {
      if (peek()?.type === 'SEMICOLON') {
        consume();
        continue;
      }
      stmts.push(parseStatement());
    }
    return {
      id: nextId(),
      kind: 'Program',
      label: 'Program',
      children: stmts,
    };
  }

  function parseStatement(): ASTNode {
    const tok = peek();
    if (!tok) {
      return { id: nextId(), kind: 'Literal', label: 'empty', children: [] };
    }

    // Variable declaration: int a = expr; or int a;
    if (tok.type === 'KEYWORD' && ['int', 'float', 'double', 'char', 'bool'].includes(tok.lexeme)) {
      const typeTok = consume();
      const idTok = peek()?.type === 'IDENTIFIER' ? consume() : { lexeme: 'var', line: typeTok.line };
      const children: ASTNode[] = [];
      if (peek()?.type === 'ASSIGN') {
        consume();
        children.push(parseExpression());
      }
      if (peek()?.type === 'SEMICOLON') consume();
      return {
        id: nextId(),
        kind: 'VarDecl',
        label: `${typeTok.lexeme} ${idTok.lexeme}`,
        inferredType: typeTok.lexeme,
        children,
        meta: { varType: typeTok.lexeme, name: idTok.lexeme, line: typeTok.line },
      };
    }

    // Assignment: id = expr;
    if (tok.type === 'IDENTIFIER' && tokens[pos + 1]?.type === 'ASSIGN') {
      const idTok = consume();
      consume(); // '='
      const rhs = parseExpression();
      if (peek()?.type === 'SEMICOLON') consume();
      return {
        id: nextId(),
        kind: 'Assign',
        label: `${idTok.lexeme} =`,
        children: [
          { id: nextId(), kind: 'Identifier', label: idTok.lexeme, children: [], meta: { name: idTok.lexeme, line: idTok.line } },
          rhs,
        ],
        meta: { name: idTok.lexeme, line: idTok.line },
      };
    }

    // Standalone expression
    const expr = parseExpression();
    if (peek()?.type === 'SEMICOLON') consume();
    return expr;
  }

  function parseExpression(): ASTNode {
    return parseComparison();
  }

  function parseComparison(): ASTNode {
    let left = parseUnion();
    while (peek()?.type === 'OPERATOR' && ['==', '!=', '<', '>', '<=', '>='].includes(peek()!.lexeme)) {
      const op = consume().lexeme;
      const right = parseUnion();
      left = { id: nextId(), kind: 'BinaryOp', label: op, children: [left, right], meta: { op } };
    }
    return left;
  }

  function parseUnion(): ASTNode {
    let left = parseAddSub();
    while (peek()?.type === 'OPERATOR' && ['|', '||', '&&'].includes(peek()!.lexeme)) {
      const op = consume().lexeme;
      const right = parseAddSub();
      left = { id: nextId(), kind: 'BinaryOp', label: op, children: [left, right], meta: { op } };
    }
    return left;
  }

  function parseAddSub(): ASTNode {
    let left = parseMulDiv();
    while (peek()?.type === 'OPERATOR' && ['+', '-'].includes(peek()!.lexeme)) {
      const op = consume().lexeme;
      const right = parseMulDiv();
      left = { id: nextId(), kind: 'BinaryOp', label: op, children: [left, right], meta: { op } };
    }
    return left;
  }

  function parseMulDiv(): ASTNode {
    let left = parsePostfix();
    while (peek()?.type === 'OPERATOR' && ['*', '/', '%'].includes(peek()!.lexeme)) {
      const op = consume().lexeme;
      const right = parsePostfix();
      left = { id: nextId(), kind: 'BinaryOp', label: op, children: [left, right], meta: { op } };
    }
    return left;
  }

  function parsePostfix(): ASTNode {
    let node = parsePrimary();
    while (peek()?.type === 'OPERATOR' && ['*', '?'].includes(peek()!.lexeme) && isRegexContext(tokens, pos)) {
      const op = consume().lexeme;
      node = { id: nextId(), kind: 'UnaryOp', label: op, children: [node], meta: { op } };
    }
    return node;
  }

  function isRegexContext(toks: Token[], idx: number): boolean {
    const next = toks[idx + 1];
    if (!next) return true;
    return [')', '|', ';'].includes(next.lexeme);
  }

  function parsePrimary(): ASTNode {
    const tok = peek();
    if (!tok) return { id: nextId(), kind: 'Literal', label: '0', inferredType: 'int', children: [], meta: { value: '0' } };

    if (tok.type === 'OPERATOR' && ['-', '!', '+'].includes(tok.lexeme)) {
      const op = consume().lexeme;
      const child = parsePrimary();
      return { id: nextId(), kind: 'UnaryOp', label: op, children: [child], meta: { op } };
    }

    if (tok.type === 'LPAREN') {
      consume();
      const expr = parseExpression();
      if (peek()?.type === 'RPAREN') consume();
      return expr;
    }

    if (tok.type === 'INT_LITERAL') {
      consume();
      return { id: nextId(), kind: 'Literal', label: tok.lexeme, inferredType: 'int', children: [], meta: { value: tok.lexeme, line: tok.line } };
    }
    if (tok.type === 'FLOAT_LITERAL') {
      consume();
      return { id: nextId(), kind: 'Literal', label: tok.lexeme, inferredType: 'float', children: [], meta: { value: tok.lexeme, line: tok.line } };
    }
    if (tok.type === 'IDENTIFIER') {
      consume();
      return { id: nextId(), kind: 'Identifier', label: tok.lexeme, children: [], meta: { name: tok.lexeme, line: tok.line } };
    }

    consume();
    return { id: nextId(), kind: 'Literal', label: tok.lexeme, children: [], meta: { value: tok.lexeme } };
  }

  return parseProgram();
}

// ==========================================
// 3. SEMANTIC ANALYSIS
// ==========================================
export function semanticAnalyze(ast: ASTNode): {
  symbolTable: SymbolEntry[];
  diagnostics: SemanticDiag[];
} {
  const symbols = new Map<string, SymbolEntry>();
  const diagnostics: SemanticDiag[] = [];

  function inferExprType(node: ASTNode): string {
    if (node.kind === 'Literal') {
      return node.inferredType || 'int';
    }
    if (node.kind === 'Identifier') {
      const name = node.meta?.name || node.label;
      const sym = symbols.get(name);
      if (!sym) {
        symbols.set(name, {
          name,
          type: 'inferred (int)',
          scope: 'global',
          line: node.meta?.line ?? 1,
          initialized: false,
        });
        diagnostics.push({
          severity: 'warning',
          message: `Identifier '${name}' used without explicit declaration; implicitly typed as int.`,
          line: node.meta?.line,
        });
        node.inferredType = 'int';
        return 'int';
      }
      node.inferredType = sym.type;
      return sym.type;
    }
    if (node.kind === 'UnaryOp') {
      const t = node.children[0] ? inferExprType(node.children[0]) : 'int';
      node.inferredType = t;
      return t;
    }
    if (node.kind === 'BinaryOp') {
      const lt = node.children[0] ? inferExprType(node.children[0]) : 'int';
      const rt = node.children[1] ? inferExprType(node.children[1]) : 'int';
      const op = node.meta?.op;
      if (op === '/' && node.children[1]?.kind === 'Literal' && Number(node.children[1].label) === 0) {
        diagnostics.push({ severity: 'error', message: `Division by zero detected.` });
      }
      if (['==', '!=', '<', '>', '<=', '>='].includes(op || '')) {
        node.inferredType = 'bool';
        return 'bool';
      }
      if (lt === 'float' || rt === 'float' || lt === 'double' || rt === 'double') {
        if (lt !== rt) {
          diagnostics.push({
            severity: 'info',
            message: `Implicit type widening (${lt} ${op} ${rt}) → float.`,
          });
        }
        node.inferredType = 'float';
        return 'float';
      }
      node.inferredType = 'int';
      return 'int';
    }
    return 'void';
  }

  for (const stmt of ast.children) {
    if (stmt.kind === 'VarDecl') {
      const name = stmt.meta?.name || 'var';
      const vType = stmt.meta?.varType || 'int';
      if (symbols.has(name)) {
        diagnostics.push({
          severity: 'warning',
          message: `Redeclaration of variable '${name}' on line ${stmt.meta?.line ?? 1}.`,
          line: stmt.meta?.line,
        });
      }
      const rhs = stmt.children[0];
      const rhsType = rhs ? inferExprType(rhs) : undefined;
      if (rhsType && vType === 'int' && rhsType === 'float') {
        diagnostics.push({
          severity: 'warning',
          message: `Possible precision loss: assigning float expression to int '${name}'.`,
          line: stmt.meta?.line,
        });
      }
      symbols.set(name, {
        name,
        type: vType,
        scope: 'local',
        line: stmt.meta?.line ?? 1,
        initialized: Boolean(rhs),
        valueHint: rhs ? rhs.label : undefined,
      });
    } else if (stmt.kind === 'Assign') {
      const name = stmt.meta?.name || 'var';
      const rhs = stmt.children[1];
      const rhsType = rhs ? inferExprType(rhs) : 'int';
      if (!symbols.has(name)) {
        symbols.set(name, {
          name,
          type: rhsType,
          scope: 'global',
          line: stmt.meta?.line ?? 1,
          initialized: true,
        });
      } else {
        const entry = symbols.get(name)!;
        entry.initialized = true;
      }
      stmt.inferredType = rhsType;
    } else {
      inferExprType(stmt);
    }
  }

  if (diagnostics.length === 0) {
    diagnostics.push({
      severity: 'info',
      message: 'Semantic analysis passed with 0 errors and consistent types.',
    });
  }

  return { symbolTable: Array.from(symbols.values()), diagnostics };
}

// ==========================================
// 4. INTERMEDIATE CODE (TAC, QUADRUPLES, TRIPLES)
// ==========================================
export function generateIR(ast: ASTNode): {
  tac: TACInstr[];
  quadruples: Quadruple[];
  triples: Triple[];
  indirectTriples: { pointer: number; tripleRef: number }[];
} {
  const tac: TACInstr[] = [];
  const triples: Triple[] = [];
  let tempCounter = 1;
  const newTemp = () => `t${tempCounter++}`;

  // Map temp name -> triple index for triple argument referencing
  const tempToTriple = new Map<string, number>();

  function toTripleArg(arg: string): string {
    if (!arg) return '—';
    if (tempToTriple.has(arg)) return `(${tempToTriple.get(arg)})`;
    return arg;
  }

  function emit(op: string, arg1: string, arg2: string, result: string, text: string) {
    const idx = tac.length;
    tac.push({ index: idx, op, arg1, arg2, result, text });
    const tIdx = triples.length;
    triples.push({
      index: tIdx,
      op,
      arg1: toTripleArg(arg1),
      arg2: op === '=' ? toTripleArg(result) : toTripleArg(arg2),
    });
    if (op === '=') {
      // Standard triple for assignment: op='=', arg1=target, arg2=rhsRef
      triples[tIdx].arg1 = result;
      triples[tIdx].arg2 = toTripleArg(arg1);
    }
    tempToTriple.set(result, tIdx);
  }

  function genExpr(node: ASTNode): string {
    if (node.kind === 'Literal' || node.kind === 'Identifier') {
      return node.label;
    }
    if (node.kind === 'UnaryOp') {
      const op = node.meta?.op || '-';
      const operand = genExpr(node.children[0]);
      const t = newTemp();
      emit(op, operand, '', t, `${t} = ${op}${operand}`);
      return t;
    }
    if (node.kind === 'BinaryOp') {
      const op = node.meta?.op || '+';
      const left = genExpr(node.children[0]);
      const right = genExpr(node.children[1]);
      const t = newTemp();
      emit(op, left, right, t, `${t} = ${left} ${op} ${right}`);
      return t;
    }
    return '0';
  }

  for (const stmt of ast.children) {
    if (stmt.kind === 'VarDecl') {
      const name = stmt.meta?.name || 'var';
      if (stmt.children[0]) {
        const rhsVal = genExpr(stmt.children[0]);
        emit('=', rhsVal, '', name, `${name} = ${rhsVal}`);
      }
    } else if (stmt.kind === 'Assign') {
      const name = stmt.meta?.name || 'var';
      const rhsVal = genExpr(stmt.children[1]);
      emit('=', rhsVal, '', name, `${name} = ${rhsVal}`);
    } else {
      genExpr(stmt);
    }
  }

  const quadruples: Quadruple[] = tac.map((t) => ({
    index: t.index,
    op: t.op,
    arg1: t.arg1 || '—',
    arg2: t.arg2 || '—',
    result: t.result,
  }));

  const indirectTriples = triples.map((_, idx) => ({
    pointer: idx,
    tripleRef: idx,
  }));

  return { tac, quadruples, triples, indirectTriples };
}

// ==========================================
// 5. CODE OPTIMIZATION
// ==========================================
export function optimizeIR(tac: TACInstr[]): {
  optimizedTac: TACInstr[];
  optimizedQuadruples: Quadruple[];
  optimizedTriples: Triple[];
  optimizationLog: string[];
} {
  const logs: string[] = [];
  let current: TACInstr[] = tac.map((t) => ({ ...t }));

  // Pass 1: Constant Folding & Algebraic Identities
  const constMap = new Map<string, number>();
  const copyMap = new Map<string, string>();

  const resolve = (s: string): string => (copyMap.has(s) ? copyMap.get(s)! : s);
  const isNum = (s: string) => s !== '' && !isNaN(Number(s));

  current = current.map((instr) => {
    const a1 = resolve(instr.arg1);
    const a2 = resolve(instr.arg2);
    const op = instr.op;

    const n1 = constMap.has(a1) ? constMap.get(a1)! : isNum(a1) ? Number(a1) : null;
    const n2 = constMap.has(a2) ? constMap.get(a2)! : isNum(a2) ? Number(a2) : null;

    // Constant folding
    if (n1 !== null && n2 !== null && ['+', '-', '*', '/', '%'].includes(op)) {
      let val = 0;
      if (op === '+') val = n1 + n2;
      else if (op === '-') val = n1 - n2;
      else if (op === '*') val = n1 * n2;
      else if (op === '/') val = n2 !== 0 ? Number((n1 / n2).toFixed(4)) : 0;
      else if (op === '%') val = n2 !== 0 ? n1 % n2 : 0;

      constMap.set(instr.result, val);
      copyMap.set(instr.result, String(val));
      logs.push(`[Constant Folding] ${instr.text}  →  ${instr.result} = ${val}`);
      return { ...instr, op: '=', arg1: String(val), arg2: '', text: `${instr.result} = ${val}` };
    }

    // Algebraic identities
    if (op === '+' && a2 === '0') {
      copyMap.set(instr.result, a1);
      logs.push(`[Algebraic Identity] ${instr.text}  →  ${instr.result} = ${a1}`);
      return { ...instr, op: '=', arg1: a1, arg2: '', text: `${instr.result} = ${a1}` };
    }
    if (op === '+' && a1 === '0') {
      copyMap.set(instr.result, a2);
      logs.push(`[Algebraic Identity] ${instr.text}  →  ${instr.result} = ${a2}`);
      return { ...instr, op: '=', arg1: a2, arg2: '', text: `${instr.result} = ${a2}` };
    }
    if (op === '-' && a2 === '0') {
      copyMap.set(instr.result, a1);
      logs.push(`[Algebraic Identity] ${instr.text}  →  ${instr.result} = ${a1}`);
      return { ...instr, op: '=', arg1: a1, arg2: '', text: `${instr.result} = ${a1}` };
    }
    if (op === '*' && a2 === '1') {
      copyMap.set(instr.result, a1);
      logs.push(`[Algebraic Identity] ${instr.text}  →  ${instr.result} = ${a1}`);
      return { ...instr, op: '=', arg1: a1, arg2: '', text: `${instr.result} = ${a1}` };
    }
    if (op === '*' && a1 === '1') {
      copyMap.set(instr.result, a2);
      logs.push(`[Algebraic Identity] ${instr.text}  →  ${instr.result} = ${a2}`);
      return { ...instr, op: '=', arg1: a2, arg2: '', text: `${instr.result} = ${a2}` };
    }
    if (op === '*' && (a1 === '0' || a2 === '0')) {
      constMap.set(instr.result, 0);
      copyMap.set(instr.result, '0');
      logs.push(`[Strength Reduction] ${instr.text}  →  ${instr.result} = 0`);
      return { ...instr, op: '=', arg1: '0', arg2: '', text: `${instr.result} = 0` };
    }
    if (op === '/' && a2 === '1') {
      copyMap.set(instr.result, a1);
      logs.push(`[Algebraic Identity] ${instr.text}  →  ${instr.result} = ${a1}`);
      return { ...instr, op: '=', arg1: a1, arg2: '', text: `${instr.result} = ${a1}` };
    }

    if (op === '=' && a1 !== instr.arg1) {
      logs.push(`[Copy Propagation] ${instr.text}  →  ${instr.result} = ${a1}`);
      return { ...instr, arg1: a1, text: `${instr.result} = ${a1}` };
    }

    return {
      ...instr,
      arg1: a1,
      arg2: a2,
      text: a2 ? `${instr.result} = ${a1} ${op} ${a2}` : `${instr.result} = ${op === '=' ? a1 : op + a1}`,
    };
  });

  // Pass 2: Common Subexpression Elimination (CSE)
  const exprMap = new Map<string, string>();
  current = current.map((instr) => {
    if (['+', '-', '*', '/'].includes(instr.op)) {
      const key = `${instr.op}|${instr.arg1}|${instr.arg2}`;
      if (exprMap.has(key)) {
        const existingTemp = exprMap.get(key)!;
        logs.push(`[Common Subexpression Elimination] ${instr.text}  →  reused ${existingTemp}`);
        copyMap.set(instr.result, existingTemp);
        return { ...instr, op: '=', arg1: existingTemp, arg2: '', text: `${instr.result} = ${existingTemp}` };
      }
      exprMap.set(key, instr.result);
    }
    return instr;
  });

  // Pass 3: Dead Temp Elimination (remove tK = ... if tK is never used later)
  const usedVars = new Set<string>();
  current.forEach((instr) => {
    if (instr.arg1) usedVars.add(instr.arg1);
    if (instr.arg2) usedVars.add(instr.arg2);
  });

  const finalTac: TACInstr[] = [];
  current.forEach((instr) => {
    const isTemp = /^t\d+$/.test(instr.result);
    if (isTemp && !usedVars.has(instr.result) && current.length > 1) {
      logs.push(`[Dead Code Elimination] Removed unused temporary '${instr.text}'`);
      return;
    }
    finalTac.push({ ...instr, index: finalTac.length });
  });

  if (logs.length === 0) {
    logs.push('IR is already optimal — no redundant operations or constant expressions found.');
  }

  const optimizedQuadruples: Quadruple[] = finalTac.map((t) => ({
    index: t.index,
    op: t.op,
    arg1: t.arg1 || '—',
    arg2: t.arg2 || '—',
    result: t.result,
  }));

  const tempRef = new Map<string, number>();
  const optimizedTriples: Triple[] = finalTac.map((t, i) => {
    const toRef = (s: string) => (tempRef.has(s) ? `(${tempRef.get(s)})` : s || '—');
    const tr: Triple = t.op === '='
      ? { index: i, op: '=', arg1: t.result, arg2: toRef(t.arg1) }
      : { index: i, op: t.op, arg1: toRef(t.arg1), arg2: toRef(t.arg2) };
    tempRef.set(t.result, i);
    return tr;
  });

  return { optimizedTac: finalTac, optimizedQuadruples, optimizedTriples, optimizationLog: logs };
}

export function runFullCompilerPipeline(source: string): CompilerPipelineResult {
  const tokens = lexCode(source);
  const ast = parseToAST(tokens);
  const { symbolTable, diagnostics } = semanticAnalyze(ast);
  const { tac, quadruples, triples, indirectTriples } = generateIR(ast);
  const { optimizedTac, optimizedQuadruples, optimizedTriples, optimizationLog } = optimizeIR(tac);

  return {
    source,
    tokens,
    ast,
    symbolTable,
    diagnostics,
    tac,
    quadruples,
    triples,
    indirectTriples,
    optimizedTac,
    optimizedQuadruples,
    optimizedTriples,
    optimizationLog,
  };
}
