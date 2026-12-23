import { makeTask, asRecord } from './shared';
const redact = (input: unknown): string =>
  String(input).replace(
    /(?:password|token|secret)\s*[:=]\s*[^,;\s]+/gi,
    (m) => `${m.split(/[:=]/)[0]}=[REDACTED]`,
  );
const rate = (input: unknown): number => {
  const o = asRecord(input);
  const timestamps = o.timestamps as number[];
  const windowMs = Number(o.windowMs);
  const max = Number(o.max);
  let accepted = 0;
  const kept: number[] = [];
  for (const time of timestamps) {
    while (kept.length && time - kept[0] >= windowMs) kept.shift();
    if (kept.length < max) {
      kept.push(time);
      accepted++;
    }
  }
  return accepted;
};
const retryable = (input: unknown): boolean => {
  const status = Number(input);
  return status === 408 || status === 429 || status >= 500;
};
const circuit = (input: unknown): string => {
  const o = asRecord(input);
  const failures = Number(o.failures);
  const threshold = Number(o.threshold);
  return failures >= threshold ? 'open' : 'closed';
};
const validate = (input: unknown): boolean => {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return false;
  const o = input as Record<string, unknown>;
  return (
    typeof o.name === 'string' &&
    o.name.trim().length > 0 &&
    typeof o.age === 'number' &&
    Number.isInteger(o.age) &&
    o.age >= 0
  );
};
const securityCases = {
  redact: ['password=hunter2, token=abc', 'safe text'],
  path: ['src/file.ts', '../secret', '/etc/passwd'],
  rate: [
    { timestamps: [0, 1, 2, 100], windowMs: 10, max: 2 },
    { timestamps: [], windowMs: 10, max: 1 },
  ],
  retry: [404, 429, 503],
  circuit: [
    { failures: 3, threshold: 3 },
    { failures: 1, threshold: 3 },
  ],
  validate: [{ name: 'Ada', age: 37 }, { name: '', age: -1 }, null],
};
export const securityTasks = [
  makeTask(
    'sec-redact',
    'Credential redaction',
    'Security / Reliability',
    2,
    'Redact password, token, and secret values without leaking them.',
    securityCases.redact,
    redact,
    (input) => String(input),
  ),
  makeTask(
    'sec-chroot-path',
    'Chroot path canonicalizer',
    'Security / Reliability',
    5,
    'Canonicalize path inside chroot; reject null bytes, backslashes, encoded traversal (%2e), and root escapes.',
    [
      'docs/./report/../final.pdf',
      '../../etc/passwd',
      'docs/%2e%2e/secret',
      'a\\..\\b',
      'file\0.txt',
      '/abs/path.txt',
    ],
    (input) => {
      const raw = String(input);
      if (raw.includes('\0') || raw.includes('\\') || raw.startsWith('/') || /^[A-Za-z]:/.test(raw))
        return null;
      let decoded: string;
      try {
        decoded = decodeURIComponent(raw);
      } catch {
        return null;
      }
      if (decoded.includes('\0') || decoded.includes('\\') || decoded.startsWith('/')) return null;
      const stack: string[] = [];
      for (const seg of decoded.split('/')) {
        if (!seg || seg === '.') continue;
        if (seg === '..') {
          if (stack.length === 0) return null;
          stack.pop();
        } else {
          stack.push(seg);
        }
      }
      return stack.join('/');
    },
    (input) => String(input),
  ),
  makeTask(
    'sec-rate',
    'Sliding-window rate limit',
    'Security / Reliability',
    4,
    'Count accepted timestamps with max requests per half-open window.',
    securityCases.rate,
    rate,
    (input) => (input as { timestamps: number[] }).timestamps.length,
  ),
  makeTask(
    'sec-retry',
    'Retryable HTTP status',
    'Security / Reliability',
    1,
    'Retry timeout, throttling, and 5xx statuses only.',
    securityCases.retry,
    retryable,
    (input) => Number(input) >= 400,
  ),
  makeTask(
    'sec-circuit',
    'Circuit breaker state',
    'Security / Reliability',
    1,
    'Open at or above failure threshold.',
    securityCases.circuit,
    circuit,
    () => 'closed',
  ),
  makeTask(
    'sec-schema',
    'User schema guard',
    'Security / Reliability',
    2,
    'Validate nonempty name and nonnegative integer age.',
    securityCases.validate,
    validate,
    () => true,
  ),
] as const;
