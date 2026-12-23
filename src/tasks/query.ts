import { makeTask, asRecord } from './shared';
const words = (input: unknown): string[] =>
  String(input)
    .toLowerCase()
    .match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) ?? [];
const top = (input: unknown): string[] => {
  const o = asRecord(input);
  const counts = new Map<string, number>();
  for (const word of words(o.text)) counts.set(word, (counts.get(word) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, Number(o.limit))
    .map(([word]) => word);
};
const levenshtein = (input: unknown): number => {
  const o = asRecord(input);
  const a = String(o.a),
    b = String(o.b);
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
};
const wildcard = (input: unknown): boolean => {
  const o = asRecord(input);
  const pattern = String(o.pattern);
  const text = String(o.text);
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`).test(text);
};
const normalize = (input: unknown): string =>
  String(input).trim().toLowerCase().replace(/\s+/g, ' ');
const queryCases = {
  words: ['Hello, hello world!', ''],
  top: [
    { text: 'b a a c b a', limit: 2 },
    { text: 'z y', limit: 5 },
  ],
  distance: [
    { a: 'kitten', b: 'sitting' },
    { a: '', b: 'a' },
  ],
  wildcard: [
    { pattern: 'a*?c', text: 'abbbc' },
    { pattern: 'x?z', text: 'xz' },
  ],
  search: [
    { text: 'Alpha\nbeta alpha\nGamma', needle: 'alpha' },
    { text: '', needle: 'x' },
  ],
  normalize: ['  A  B\n C ', ''],
};
export const queryTasks = [
  makeTask(
    'qry-words',
    'Unicode-safe word extraction',
    'Query / Text',
    2,
    'Lowercase and extract alphanumeric words with apostrophes.',
    queryCases.words,
    words,
    (input) => String(input).split(' '),
  ),
  makeTask(
    'qry-top',
    'Deterministic top words',
    'Query / Text',
    3,
    'Rank by frequency descending then lexical ascending.',
    queryCases.top,
    top,
    (input) => words((input as { text: string }).text).slice(0, (input as { limit: number }).limit),
  ),
  makeTask(
    'qry-distance',
    'Levenshtein distance',
    'Query / Text',
    3,
    'Compute insertion, deletion, substitution edit distance.',
    queryCases.distance,
    levenshtein,
    () => 0,
  ),
  makeTask(
    'qry-wildcard',
    'Wildcard matcher',
    'Query / Text',
    3,
    'Match entire text where * is any sequence and ? one character.',
    queryCases.wildcard,
    wildcard,
    () => false,
  ),
  makeTask(
    'qry-bm25',
    'BM25 ranked document search',
    'Query / Text',
    5,
    'Rank matching documents by Okapi BM25 (k1=1.5, b=0.75) descending, breaking ties by id ascending.',
    [
      {
        docs: [
          { id: 'd1', text: 'rust systems memory safety' },
          { id: 'd2', text: 'rust rust compiler llvm' },
          { id: 'd3', text: 'sql query planner index' },
        ],
        query: 'rust',
      },
      {
        docs: [
          { id: 'a', text: 'raft consensus log' },
          { id: 'b', text: 'raft leader election log log' },
          { id: 'c', text: 'paxos consensus' },
        ],
        query: 'raft log',
      },
      {
        docs: [{ id: 'x', text: 'hello world' }],
        query: 'missing',
      },
      {
        docs: [],
        query: 'empty',
      },
      {
        docs: [
          { id: 's1', text: 'cache miss rate' },
          { id: 's2', text: 'cache miss rate cache' },
        ],
        query: 'cache rate',
      },
    ],
    (input) => {
      const o = input as { docs: { id: string; text: string }[]; query: string };
      const k1 = 1.5;
      const b = 0.75;
      const tok = (t: string): string[] => t.toLowerCase().match(/[a-z0-9]+/g) ?? [];
      const qTerms = [...new Set(tok(o.query))];
      const docs = o.docs.map((d) => ({ id: d.id, tokens: tok(d.text) }));
      const N = docs.length;
      if (N === 0 || qTerms.length === 0) return [];
      const avgdl = docs.reduce((s, d) => s + d.tokens.length, 0) / N || 1;
      const scores: { id: string; score: number }[] = [];
      for (const d of docs) {
        let score = 0;
        for (const q of qTerms) {
          const df = docs.filter((x) => x.tokens.includes(q)).length;
          if (df === 0) continue;
          const tf = d.tokens.filter((t) => t === q).length;
          if (tf === 0) continue;
          const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
          score += (idf * (tf * (k1 + 1))) / (tf + k1 * (1 - b + (b * d.tokens.length) / avgdl));
        }
        if (score > 0) scores.push({ id: d.id, score });
      }
      scores.sort((x, y) => y.score - x.score || x.id.localeCompare(y.id));
      return scores.map((s) => s.id);
    },
    (input) => (input as { docs: { id: string }[] }).docs.map((d) => d.id),
  ),
  makeTask(
    'qry-normalize',
    'Whitespace normalizer',
    'Query / Text',
    1,
    'Trim and collapse all whitespace to one space.',
    queryCases.normalize,
    normalize,
    (input) => String(input),
  ),
] as const;
