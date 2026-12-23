# CodeBench Arena

CodeBench Arena is a deterministic benchmark suite for LLM coding and systems-engineering agents. It ships 36 executable TypeScript tasks across six tracks, with trusted references, intentionally defective baselines, a pure evaluator, scoring primitives, and a responsive dashboard.

## Quickstart

```bash
npm install --no-audit --no-fund
npm run typecheck
npm test
npm run build
npm run dev
```

Generate the machine-readable benchmark report with `npm run bench`; the CLI writes `reports/latest.json`.

## Tracks and tasks

- Algorithms / Graphs: binary search, rotation, Dijkstra, topological sort, intervals, Kadane
- Compilers / Parsers: CSV, delimiters, lexer, RLE, Markdown headings, postfix conversion
- Data / Storage: LRU, frequency index, atomic transaction, pagination, FNV-1a, median
- Concurrency / Async: retry, semaphore, debounce, timeout, FIFO queue, once gate
- Query / Text: words, top words, edit distance, wildcard, line search, normalization
- Security / Reliability: redaction, safe paths, rate limit, retry policy, circuit breaker, schema guards

## Design

References are deterministic pure functions. Every task includes multiple boundary-oriented cases. The test suite verifies all references pass and each buggy baseline fails. The web UI uses React 19, Vite, Tailwind CSS v4, accessible SVG visualizations, and CSS custom properties for light/dark themes.

## Commands

- `npm run typecheck` — strict TypeScript validation
- `npm test` — Vitest suite
- `npm run build` — production build
- `npm run bench` — export `reports/latest.json`
