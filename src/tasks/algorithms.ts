import { makeTask, asNumberArray, asRecord } from './shared';

const tarjanScc = (input: unknown): number[][] => {
  const o = asRecord(input);
  const n = Number(o.nodes);
  const edges = o.edges as number[][];
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);
  let timer = 0;
  const disc = Array<number>(n).fill(-1);
  const low = Array<number>(n).fill(0);
  const onStack = Array<boolean>(n).fill(false);
  const stack: number[] = [];
  const sccs: number[][] = [];
  const dfs = (u: number): void => {
    disc[u] = low[u] = timer++;
    stack.push(u);
    onStack[u] = true;
    for (const v of adj[u]) {
      if (disc[v] === -1) {
        dfs(v);
        low[u] = Math.min(low[u], low[v]);
      } else if (onStack[v]) {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
    if (low[u] === disc[u]) {
      const comp: number[] = [];
      while (true) {
        const w = stack.pop()!;
        onStack[w] = false;
        comp.push(w);
        if (w === u) break;
      }
      comp.sort((a, b) => a - b);
      sccs.push(comp);
    }
  };
  for (let i = 0; i < n; i++) if (disc[i] === -1) dfs(i);
  sccs.sort((a, b) => a[0] - b[0]);
  return sccs;
};

const dijkstraPath = (input: unknown): { distance: number; path: number[] } => {
  const o = asRecord(input);
  const n = Number(o.nodes);
  const edges = o.edges as number[][];
  const source = Number(o.source);
  const target = Number(o.target);
  const adj: Array<Array<[number, number]>> = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) adj[u].push([v, w]);
  const dist = Array<number>(n).fill(Infinity);
  const bestPath: Array<number[] | null> = Array.from({ length: n }, () => null);
  const used = Array<boolean>(n).fill(false);
  const cmpPath = (a: number[], b: number[]): number => {
    const len = Math.min(a.length, b.length);
    for (let i = 0; i < len; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return a.length - b.length;
  };
  dist[source] = 0;
  bestPath[source] = [source];
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    for (let i = 0; i < n; i++) {
      if (used[i] || dist[i] === Infinity) continue;
      if (
        u < 0 ||
        dist[i] < dist[u] ||
        (dist[i] === dist[u] && cmpPath(bestPath[i]!, bestPath[u]!) < 0)
      ) {
        u = i;
      }
    }
    if (u < 0) break;
    used[u] = true;
    const base = bestPath[u]!;
    for (const [v, w] of adj[u]) {
      const candDist = dist[u] + w;
      const candPath = [...base, v];
      if (
        candDist < dist[v] ||
        (candDist === dist[v] && (bestPath[v] === null || cmpPath(candPath, bestPath[v]!) < 0))
      ) {
        dist[v] = candDist;
        bestPath[v] = candPath;
      }
    }
  }
  if (dist[target] === Infinity || bestPath[target] === null) return { distance: -1, path: [] };
  return { distance: dist[target], path: bestPath[target]! };
};

const lexTopoSort = (input: unknown): number[] => {
  const o = asRecord(input);
  const n = Number(o.nodes);
  const edges = o.edges as number[][];
  const indeg = Array<number>(n).fill(0);
  const out: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    out[a].push(b);
    indeg[b]++;
  }
  const heap: number[] = [];
  const push = (v: number): void => {
    heap.push(v);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] <= heap[i]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = (): number => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let s = i;
        const l = i * 2 + 1;
        const r = l + 1;
        if (l < heap.length && heap[l] < heap[s]) s = l;
        if (r < heap.length && heap[r] < heap[s]) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  };
  for (let i = 0; i < n; i++) if (indeg[i] === 0) push(i);
  const result: number[] = [];
  while (heap.length > 0) {
    const u = pop();
    result.push(u);
    for (const v of out[u]) if (--indeg[v] === 0) push(v);
  }
  return result.length === n ? result : [];
};

const kmpAllMatches = (input: unknown): number[] => {
  const o = asRecord(input);
  const text = String(o.text ?? '');
  const pattern = String(o.pattern ?? '');
  if (pattern.length === 0 || pattern.length > text.length) return [];
  const lps = Array<number>(pattern.length).fill(0);
  for (let i = 1, len = 0; i < pattern.length; ) {
    if (pattern[i] === pattern[len]) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  const matches: number[] = [];
  for (let i = 0, j = 0; i < text.length; ) {
    if (text[i] === pattern[j]) {
      i++;
      j++;
      if (j === pattern.length) {
        matches.push(i - j);
        j = lps[j - 1];
      }
    } else if (j > 0) j = lps[j - 1];
    else i++;
  }
  return matches;
};

const lisSequence = (input: unknown): { length: number; sequence: number[] } => {
  const a = asNumberArray(input);
  if (a.length === 0) return { length: 0, sequence: [] };
  const tails: number[] = [];
  const tailIdx: number[] = [];
  const prev = Array<number>(a.length).fill(-1);
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) prev[i] = tailIdx[lo - 1];
    tails[lo] = x;
    tailIdx[lo] = i;
  }
  const sequence: number[] = [];
  for (let k = tailIdx[tailIdx.length - 1]; k >= 0; k = prev[k]) sequence.push(a[k]);
  sequence.reverse();
  return { length: sequence.length, sequence };
};

const sweepLineRooms = (input: unknown): { peak: number; merged: number[][] } => {
  const intervals = (input as number[][]).map((pair) => [pair[0], pair[1]]).sort((a, b) => a[0] - b[0]);
  const events: Array<[number, number]> = [];
  for (const [start, end] of intervals) {
    if (end <= start) continue;
    events.push([start, 1], [end, -1]);
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let active = 0;
  let peak = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active > peak) peak = active;
  }
  const merged: number[][] = [];
  for (const [s, e] of intervals) {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  return { peak, merged };
};

const cases = {
  scc: [
    { nodes: 0, edges: [] },
    { nodes: 1, edges: [[0, 0]] },
    {
      nodes: 5,
      edges: [
        [1, 0],
        [0, 2],
        [2, 1],
        [0, 3],
        [3, 4],
      ],
    },
    {
      nodes: 6,
      edges: [
        [0, 1],
        [1, 2],
        [2, 0],
        [3, 4],
        [4, 3],
      ],
    },
    {
      nodes: 4,
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
      ],
    },
  ],
  dijkstra: [
    {
      nodes: 4,
      edges: [
        [0, 1, 3],
        [1, 2, 2],
        [0, 2, 10],
      ],
      source: 0,
      target: 2,
    },
    {
      nodes: 4,
      edges: [
        [0, 2, 5],
        [0, 1, 2],
        [1, 2, 3],
        [2, 3, 1],
      ],
      source: 0,
      target: 3,
    },
    { nodes: 2, edges: [], source: 0, target: 1 },
    { nodes: 3, edges: [[0, 1, 0], [1, 2, 0]], source: 0, target: 2 },
    {
      nodes: 5,
      edges: [
        [0, 1, 1],
        [1, 4, 9],
        [0, 2, 2],
        [2, 3, 2],
        [3, 4, 2],
      ],
      source: 0,
      target: 4,
    },
  ],
  topo: [
    {
      nodes: 4,
      edges: [
        [0, 2],
        [0, 1],
        [2, 3],
        [1, 3],
      ],
    },
    {
      nodes: 2,
      edges: [
        [0, 1],
        [1, 0],
      ],
    },
    { nodes: 0, edges: [] },
    { nodes: 3, edges: [] },
    {
      nodes: 6,
      edges: [
        [5, 2],
        [5, 0],
        [4, 0],
        [4, 1],
        [2, 3],
        [3, 1],
      ],
    },
  ],
  kmp: [
    { text: 'ababa', pattern: 'aba' },
    { text: 'aaaaaa', pattern: 'aaa' },
    { text: 'hello world', pattern: 'xyz' },
    { text: 'abc', pattern: '' },
    { text: 'mississippi', pattern: 'issi' },
    { text: 'ababababca', pattern: 'abababca' },
  ],
  lis: [
    [],
    [5, 4, 3, 2, 1],
    [10, 9, 2, 5, 3, 7, 101, 18],
    [2, 2, 2, 2],
    [-3, -1, -2, 0, 5, 2, 6],
    [3, 4, 1, 2, 5],
  ],
  sweep: [
    [],
    [
      [1, 3],
      [3, 5],
      [5, 7],
    ],
    [
      [1, 10],
      [2, 5],
      [3, 8],
      [9, 12],
    ],
    [
      [5, 7],
      [1, 4],
      [2, 6],
    ],
    [
      [0, 4],
      [0, 4],
      [0, 4],
    ],
  ],
};

export const algorithmTasks = [
  makeTask(
    'alg-tarjan-scc',
    'Tarjan strongly connected components',
    'Algorithms / Graphs',
    5,
    'Compute sorted strongly connected components of a directed graph including self-loops and disconnected nodes.',
    cases.scc,
    tarjanScc,
    (input) => Array.from({ length: Number((input as { nodes: number }).nodes) }, (_, i) => [i]),
  ),
  makeTask(
    'alg-dijkstra-path',
    'Shortest weighted path with reconstruction',
    'Algorithms / Graphs',
    4,
    'Find shortest non-negative weighted distance and lexicographically earliest path, or {distance:-1,path:[]}.',
    cases.dijkstra,
    dijkstraPath,
    () => ({ distance: -1, path: [] }),
  ),
  makeTask(
    'alg-lex-toposort',
    'Lexicographical topological ordering',
    'Algorithms / Graphs',
    4,
    'Return lexicographically smallest topological ordering via min-heap Kahn algorithm, or [] on cycle.',
    cases.topo,
    lexTopoSort,
    (input) => Array.from({ length: Number((input as { nodes: number }).nodes) }, (_, i) => i),
  ),
  makeTask(
    'alg-kmp-matches',
    'KMP all overlapping pattern matches',
    'Algorithms / Graphs',
    4,
    'Return all starting indices of overlapping pattern matches in linear time using KMP prefix function.',
    cases.kmp,
    kmpAllMatches,
    (input) => {
      const o = input as { text: string; pattern: string };
      const idx = o.pattern ? o.text.indexOf(o.pattern) : -1;
      return idx >= 0 ? [idx] : [];
    },
  ),
  makeTask(
    'alg-lis-sequence',
    'O(n log n) longest increasing subsequence',
    'Algorithms / Graphs',
    4,
    'Return maximum strictly increasing length and a patience-sorting LIS sequence with minimal tail at each length.',
    cases.lis,
    lisSequence,
    (input) => ({ length: asNumberArray(input).length, sequence: asNumberArray(input) }),
  ),
  makeTask(
    'alg-sweep-rooms',
    'Event sweep-line peak capacity & merge',
    'Algorithms / Graphs',
    3,
    'Compute peak simultaneous half-open overlap count and merged closed intervals using event sweep-line.',
    cases.sweep,
    sweepLineRooms,
    (input) => ({ peak: (input as number[][]).length, merged: input }),
  ),
] as const;
