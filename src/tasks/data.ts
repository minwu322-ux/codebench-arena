import { makeTask, asRecord } from './shared';
const lru = (input: unknown): number[] => {
  const o = asRecord(input);
  const capacity = Number(o.capacity);
  const ops = o.ops as number[];
  const cache: number[] = [];
  for (const value of ops) {
    const i = cache.indexOf(value);
    if (i >= 0) cache.splice(i, 1);
    cache.unshift(value);
    if (cache.length > capacity) cache.pop();
  }
  return cache;
};
const prefix = (input: unknown): string[] => {
  const o = asRecord(input);
  const values = o.values as string[];
  const map = new Map<string, number>();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return [...map.entries()]
    .filter(([, count]) => count >= Number(o.minimum))
    .map(([value]) => value);
};
const tx = (input: unknown): { balance: number; committed: boolean } => {
  const o = asRecord(input);
  let balance = Number(o.initial);
  for (const amount of o.operations as number[]) {
    if (balance + amount < 0) return { balance: Number(o.initial), committed: false };
    balance += amount;
  }
  return { balance, committed: true };
};
const paginate = (input: unknown): unknown[] => {
  const o = asRecord(input);
  const values = o.values as unknown[];
  const page = Number(o.page);
  const size = Number(o.size);
  return values.slice((page - 1) * size, page * size);
};
const crc = (input: unknown): number => {
  let h = 2166136261;
  for (const c of String(input)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const median = (input: unknown): number => {
  const a = [...(input as number[])].sort((x, y) => x - y);
  if (!a.length) return 0;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const dataCases = {
  lru: [
    { capacity: 2, ops: [1, 2, 1, 3] },
    { capacity: 0, ops: [1] },
  ],
  prefix: [
    { values: ['a', 'b', 'a', 'c', 'b', 'a'], minimum: 2 },
    { values: [], minimum: 1 },
  ],
  tx: [
    { initial: 10, operations: [-3, 5] },
    { initial: 2, operations: [-3] },
  ],
  paginate: [
    { values: [1, 2, 3, 4, 5], page: 2, size: 2 },
    { values: [], page: 1, size: 3 },
  ],
  crc: ['hello', ''],
  median: [
    [3, 1, 2, 4],
    [2, 1, 3, 4],
  ],
};
export const dataTasks = [
  makeTask(
    'dat-lru',
    'LRU access order',
    'Data / Storage',
    3,
    'Process accesses and return most-recent-first bounded cache.',
    dataCases.lru,
    lru,
    (input) => (input as { ops: number[] }).ops,
  ),
  makeTask(
    'dat-frequency',
    'Minimum frequency index',
    'Data / Storage',
    2,
    'Return distinct values reaching minimum frequency in first-seen order.',
    dataCases.prefix,
    prefix,
    (input) => (input as { values: string[] }).values,
  ),
  makeTask(
    'dat-transaction',
    'Atomic transaction',
    'Data / Storage',
    3,
    'Apply operations atomically; rollback if balance becomes negative.',
    dataCases.tx,
    tx,
    (input) => ({ balance: (input as { initial: number }).initial, committed: true }),
  ),
  makeTask(
    'dat-pagination',
    'One-based pagination',
    'Data / Storage',
    1,
    'Return one-based page slice.',
    dataCases.paginate,
    paginate,
    (input) => (input as { values: unknown[] }).values,
  ),
  makeTask(
    'dat-hash',
    'FNV-1a hash',
    'Data / Storage',
    2,
    'Return unsigned 32-bit FNV-1a hash.',
    dataCases.crc,
    crc,
    () => 0,
  ),
  makeTask(
    'dat-median',
    'Robust median',
    'Data / Storage',
    2,
    'Sort without mutating and return median; empty is zero.',
    dataCases.median,
    median,
    (input) => (input as number[])[0] ?? 0,
  ),
] as const;
