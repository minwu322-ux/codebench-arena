import { makeTask } from './shared';
const csv = (input: unknown): string[][] => {
  const text = String(input);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quote = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' && quote && text[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (c === '"') quote = !quote;
    else if (c === ',' && !quote) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' && !quote) {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
};
const balanced = (input: unknown): boolean => {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const c of String(input)) {
    if ('([{'.includes(c)) stack.push(c);
    else if (')]}'.includes(c) && stack.pop() !== pairs[c]) return false;
  }
  return stack.length === 0;
};
const tokens = (input: unknown): string[] => String(input).match(/\d+(?:\.\d+)?|[+*/()\-]/g) ?? [];
const decode = (input: unknown): string =>
  String(input).replace(/(\d+)(.)/g, (_m, n: string, c: string) => c.repeat(Number(n)));
const headings = (input: unknown): string[] =>
  String(input)
    .split('\n')
    .filter((line) => /^#{1,6} /.test(line))
    .map((line) => line.replace(/^#+ /, ''));
const precedence = (input: unknown): string[] => {
  const out: string[] = [];
  const stack: string[] = [];
  const priority: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };
  for (const token of tokens(input)) {
    if (/^\d/.test(token)) out.push(token);
    else if (token === '(') stack.push(token);
    else if (token === ')') {
      while (stack.length && stack[stack.length - 1] !== '(') out.push(stack.pop() ?? '');
      if (stack.length) stack.pop();
    } else {
      const tokenPriority = priority[token];
      while (
        stack.length &&
        stack[stack.length - 1] !== '(' &&
        priority[stack[stack.length - 1]] >= tokenPriority
      )
        out.push(stack.pop() ?? '');
      stack.push(token);
    }
  }
  while (stack.length) out.push(stack.pop() ?? '');
  return out;
};
const compCases = {
  csv: ['a,"b,c"\n1,2', 'x\n'],
  balanced: ['([]{})', '([)]', ''],
  tokens: ['12 + (3*4)', 'abc'],
  decode: ['3a2b', '10x'],
  headings: ['# One\ntext\n## Two', 'plain'],
  postfix: ['2+3*4', '(2+3)*4'],
};
export const compilerTasks = [
  makeTask(
    'cmp-csv',
    'Quoted CSV parser',
    'Compilers / Parsers',
    3,
    'Parse comma/newline separated fields with doubled quote escaping.',
    compCases.csv,
    csv,
    (input) =>
      String(input)
        .split('\n')
        .map((r) => r.split(',')),
  ),
  makeTask(
    'cmp-balanced',
    'Delimiter validator',
    'Compilers / Parsers',
    2,
    'Validate nested (), [], {} delimiters.',
    compCases.balanced,
    balanced,
    (input) => String(input).length % 2 === 0,
  ),
  makeTask(
    'cmp-tokens',
    'Arithmetic lexer',
    'Compilers / Parsers',
    2,
    'Tokenize integers/decimals and arithmetic punctuation.',
    compCases.tokens,
    tokens,
    (input) => [String(input)],
  ),
  makeTask(
    'cmp-rle',
    'Run-length decoder',
    'Compilers / Parsers',
    2,
    'Decode decimal count followed by one character.',
    compCases.decode,
    decode,
    (input) => String(input),
  ),
  makeTask(
    'cmp-headings',
    'Markdown headings',
    'Compilers / Parsers',
    1,
    'Extract heading text from lines beginning with 1-6 # and a space.',
    compCases.headings,
    headings,
    (input) => String(input).split('\n'),
  ),
  makeTask(
    'cmp-postfix',
    'Infix to postfix',
    'Compilers / Parsers',
    4,
    'Convert arithmetic expression to postfix with standard precedence.',
    compCases.postfix,
    precedence,
    (input) => tokens(input),
  ),
] as const;
