import { makeTask, asRecord } from './shared';
const retry = (input: unknown): number => {
  const o = asRecord(input);
  const failures = Number(o.failures);
  const max = Number(o.max);
  let attempts = 0;
  while (attempts < max && attempts < failures) attempts++;
  return attempts + 1;
};
const semaphore = (input: unknown): number => {
  const o = asRecord(input);
  const limit = Number(o.limit);
  const jobs = o.jobs as number[];
  let active = 0;
  let peak = 0;
  for (const delta of jobs) {
    active = Math.max(0, active + delta);
    peak = Math.max(peak, active);
    if (active > limit) active = limit;
  }
  return peak;
};
const debounce = (input: unknown): number[] => {
  const o = asRecord(input);
  const events = o.events as number[];
  const wait = Number(o.wait);
  return events.filter(
    (time, index) => index === events.length - 1 || events[index + 1] - time > wait,
  );
};
const timeout = (input: unknown): string => {
  const o = asRecord(input);
  return Number(o.duration) <= Number(o.limit) ? 'resolved' : 'timeout';
};
const queue = (input: unknown): number[] => {
  const o = asRecord(input);
  const adds = o.adds as number[];
  const takes = Number(o.takes);
  return adds.slice(0, Math.max(0, adds.length - takes));
};
const concurrencyCases = {
  retry: [
    { failures: 2, max: 4 },
    { failures: 5, max: 3 },
  ],
  semaphore: [
    { limit: 2, jobs: [1, 1, -1, 1, -1, -1] },
    { limit: 1, jobs: [1, 1, -1] },
  ],
  debounce: [
    { events: [0, 3, 10, 20], wait: 5 },
    { events: [], wait: 2 },
  ],
  timeout: [
    { duration: 4, limit: 5 },
    { duration: 6, limit: 5 },
  ],
  queue: [
    { adds: [1, 2, 3], takes: 1 },
    { adds: [], takes: 2 },
  ],
  once: [{ calls: 3 }, { calls: 0 }],
};
export const concurrencyTasks = [
  makeTask(
    'con-retry',
    'Bounded retry count',
    'Concurrency / Async',
    2,
    'Count initial attempt plus retries until failure or max retry budget.',
    concurrencyCases.retry,
    retry,
    (input) => Number((input as { failures: number }).failures),
  ),
  makeTask(
    'con-semaphore',
    'Semaphore peak',
    'Concurrency / Async',
    3,
    'Track peak active jobs under a concurrency limit.',
    concurrencyCases.semaphore,
    semaphore,
    (input) => (input as { jobs: number[] }).jobs.length,
  ),
  makeTask(
    'con-debounce',
    'Trailing debounce groups',
    'Concurrency / Async',
    3,
    'Keep event times whose next event is beyond wait; always keep final.',
    concurrencyCases.debounce,
    debounce,
    (input) => (input as { events: number[] }).events,
  ),
  makeTask(
    'con-timeout',
    'Timeout race',
    'Concurrency / Async',
    1,
    'Resolve when duration is at most limit, otherwise timeout.',
    concurrencyCases.timeout,
    timeout,
    () => 'resolved',
  ),
  makeTask(
    'con-queue',
    'FIFO queue remainder',
    'Concurrency / Async',
    2,
    'Remove takes items from the front and return remainder.',
    concurrencyCases.queue,
    queue,
    (input) => (input as { adds: number[] }).adds,
  ),
  makeTask(
    'con-singleflight',
    'Keyed singleflight coalescer',
    'Concurrency / Async',
    4,
    'Coalesce overlapping in-flight requests sharing a key (start, end, key) and count actual upstream calls.',
    [
      [
        { key: 'a', start: 0, end: 10 },
        { key: 'a', start: 2, end: 8 },
        { key: 'a', start: 10, end: 15 },
      ],
      [
        { key: 'x', start: 0, end: 5 },
        { key: 'y', start: 1, end: 6 },
        { key: 'x', start: 3, end: 7 },
      ],
      [],
      [
        { key: 'k', start: 5, end: 9 },
        { key: 'k', start: 0, end: 4 },
      ],
      [
        { key: 'p', start: 0, end: 10 },
        { key: 'p', start: 1, end: 2 },
        { key: 'p', start: 5, end: 20 },
      ],
    ],
    (input) => {
      const reqs = [...(input as { key: string; start: number; end: number }[])].sort(
        (a, b) => a.start - b.start || a.end - b.end,
      );
      const flightEnd = new Map<string, number>();
      let calls = 0;
      const byKey: Record<string, number> = {};
      for (const r of reqs) {
        const activeUntil = flightEnd.get(r.key);
        if (activeUntil === undefined || r.start >= activeUntil) {
          calls++;
          byKey[r.key] = (byKey[r.key] ?? 0) + 1;
          flightEnd.set(r.key, r.end);
        }
      }
      return { calls, byKey };
    },
    (input) => ({ calls: (input as unknown[]).length, byKey: {} }),
  ),
] as const;
