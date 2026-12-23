import { makeTask, asNumberArray, asRecord } from './shared';

const binary = (input: unknown): number => {
  const o = asRecord(input);
  const a = asNumberArray(o.array);
  const target = Number(o.target);
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
};
const rotate = (input: unknown): number[] => {
  const o = asRecord(input);
  const a = asNumberArray(o.array);
  if (a.length === 0) return [];
  const k = ((Number(o.k) % a.length) + a.length) % a.length;
  return [...a.slice(a.length - k), ...a.slice(0, a.length - k)];
};
const shortest = (input: unknown): number => {
  const o = asRecord(input);
  const n = Number(o.nodes);
  const edges = o.edges as number[][];
  const source = Number(o.source);
  const target = Number(o.target);
  const d = Array<number>(n).fill(Infinity);
  d[source] = 0;
  const used = Array<boolean>(n).fill(false);
  for (let i = 0; i < n; i++) {
    let u = -1;
    for (let j = 0; j < n; j++) if (!used[j] && (u < 0 || d[j] < d[u])) u = j;
    if (u < 0 || d[u] === Infinity) break;
    used[u] = true;
    for (const [from, to, weight] of edges) if (from === u) d[to] = Math.min(d[to], d[u] + weight);
  }
  return d[target] === Infinity ? -1 : d[target];
};
const topo = (input: unknown): number[] => {
  const o = asRecord(input);
  const n = Number(o.nodes);
  const edges = o.edges as number[][];
  const indeg = Array<number>(n).fill(0);
  const out: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    out[a].push(b);
    indeg[b]++;
  }
  const q = indeg.map((v, i) => (v === 0 ? i : -1)).filter((v) => v >= 0);
  const result: number[] = [];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    result.push(u);
    for (const v of out[u]) if (--indeg[v] === 0) q.push(v);
  }
  return result.length === n ? result : [];
};
const merge = (input: unknown): number[][] => {
  const values = (input as number[][]).map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  const out: number[][] = [];
  for (const pair of values) {
    const last = out[out.length - 1];
    if (last && pair[0] <= last[1]) last[1] = Math.max(last[1], pair[1]);
    else out.push(pair);
  }
  return out;
};
const maxSubarray = (input: unknown): number => {
  const a = asNumberArray(input);
  if (!a.length) return 0;
  let best = a[0];
  let current = a[0];
  for (const value of a.slice(1)) {
    current = Math.max(value, current + value);
    best = Math.max(best, current);
  }
  return best;
};
const cases = {
  binary: [
    { array: [1, 3, 5, 7], target: 5 },
    { array: [], target: 2 },
    { array: [2, 2], target: 3 },
  ],
  rotate: [
    { array: [1, 2, 3, 4], k: 1 },
    { array: [1, 2, 3], k: -1 },
    { array: [], k: 8 },
  ],
  shortest: [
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
    { nodes: 2, edges: [], source: 0, target: 1 },
  ],
  topo: [
    {
      nodes: 4,
      edges: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ],
    },
    {
      nodes: 2,
      edges: [
        [0, 1],
        [1, 0],
      ],
    },
  ],
  merge: [
    [
      [1, 3],
      [2, 5],
      [8, 9],
    ],
    [],
    [
      [5, 7],
      [1, 2],
    ],
  ],
  max: [[-4, -2, -9], [], [3, -2, 5, -1, 6]],
};
export const algorithmTasks = [
  makeTask(
    'alg-binary-search',
    'Binary search insertion lookup',
    'Algorithms / Graphs',
    2,
    'Return the index of target in sorted array or -1.',
    cases.binary,
    binary,
    (input) => {
      const o = input as { array: number[]; target: number };
      return o.array.length === 0 ? 0 : o.array.indexOf(o.target) + 1;
    },
  ),
  makeTask(
    'alg-rotate',
    'Normalize array rotation',
    'Algorithms / Graphs',
    2,
    'Rotate right by k, including negative and empty k.',
    cases.rotate,
    rotate,
    (input) => (input as { array: number[] }).array,
  ),
  makeTask(
    'alg-dijkstra',
    'Shortest weighted path',
    'Algorithms / Graphs',
    4,
    'Find shortest non-negative weighted path, or -1.',
    cases.shortest,
    shortest,
    (input) => (input as { edges: number[][] }).edges.length,
  ),
  makeTask(
    'alg-toposort',
    'Stable topological ordering',
    'Algorithms / Graphs',
    4,
    'Return FIFO Kahn order, or [] on cycle.',
    cases.topo,
    topo,
    (input) => (input as { nodes: number }).nodes,
  ),
  makeTask(
    'alg-intervals',
    'Merge overlapping intervals',
    'Algorithms / Graphs',
    3,
    'Sort and merge closed overlapping intervals.',
    cases.merge,
    merge,
    (input) => input,
  ),
  makeTask(
    'alg-kadane',
    'Maximum contiguous sum',
    'Algorithms / Graphs',
    2,
    'Return maximum contiguous sum; empty is zero.',
    cases.max,
    maxSubarray,
    (input) => asNumberArray(input).reduce((a, b) => a + b, 0),
  ),
] as const;
