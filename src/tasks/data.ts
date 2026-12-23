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
    'dat-lfu',
    'LFU cache with LRU tie-breaking',
    'Data / Storage',
    5,
    'Execute get/put ops on an LFU cache evicting least-frequent (oldest on ties) keys; capacity 0 ignores puts.',
    [
      {
        capacity: 2,
        ops: [
          ['put', 'a', 1],
          ['put', 'b', 2],
          ['get', 'a'],
          ['put', 'c', 3],
          ['get', 'b'],
          ['get', 'c'],
        ],
      },
      {
        capacity: 0,
        ops: [
          ['put', 'a', 1],
          ['get', 'a'],
        ],
      },
      {
        capacity: 2,
        ops: [
          ['put', 'x', 10],
          ['put', 'y', 20],
          ['put', 'z', 30],
          ['get', 'x'],
          ['get', 'y'],
          ['get', 'z'],
        ],
      },
      {
        capacity: 2,
        ops: [
          ['put', 'a', 1],
          ['put', 'b', 2],
          ['get', 'a'],
          ['get', 'b'],
          ['put', 'a', 9],
          ['put', 'c', 3],
          ['get', 'a'],
          ['get', 'b'],
        ],
      },
      {
        capacity: 1,
        ops: [
          ['put', 'k', 5],
          ['get', 'k'],
          ['put', 'm', 6],
          ['get', 'k'],
          ['get', 'm'],
        ],
      },
    ],
    (input) => {
      const o = input as { capacity: number; ops: (string | number)[][] };
      const cap = o.capacity;
      const store = new Map<string, { val: number; freq: number; tick: number }>();
      let tick = 0;
      const out: number[] = [];
      for (const op of o.ops) {
        const kind = op[0];
        const key = String(op[1]);
        if (kind === 'get') {
          const item = store.get(key);
          if (!item) out.push(-1);
          else {
            item.freq++;
            item.tick = ++tick;
            out.push(item.val);
          }
        } else if (cap > 0) {
          const val = Number(op[2]);
          const existing = store.get(key);
          if (existing) {
            existing.val = val;
            existing.freq++;
            existing.tick = ++tick;
          } else {
            if (store.size >= cap) {
              let evictKey = '';
              let evictFreq = Infinity;
              let evictTick = Infinity;
              for (const [k, v] of store) {
                if (v.freq < evictFreq || (v.freq === evictFreq && v.tick < evictTick)) {
                  evictKey = k;
                  evictFreq = v.freq;
                  evictTick = v.tick;
                }
              }
              store.delete(evictKey);
            }
            store.set(key, { val, freq: 1, tick: ++tick });
          }
        }
      }
      return out;
    },
    () => [],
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
