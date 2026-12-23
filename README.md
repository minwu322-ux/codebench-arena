# CodeBench Arena

![CI](https://github.com/minwu322-ux/codebench-arena/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

![Preview](docs/preview.png)

Deterministic TypeScript coding benchmark suite covering **6 engineering tracks 脳 6 tasks (36 total)**, complete with Elo ranking, `pass@1` / `pass@k` scoring, a timeout-enforced `node:vm` sandboxed evaluator, and multi-baseline Markdown/JSON reporting.

## Benchmark Tracks (36 Tasks)

- **Algorithms / Graphs**: Tarjan SCC (`alg-tarjan-scc`), shortest weighted path with lex tie-breaking (`alg-dijkstra-path`), min-heap lexicographical toposort (`alg-lex-toposort`), KMP overlapping matcher (`alg-kmp-matches`), $O(n\log n)$ patience-sorting LIS (`alg-lis-sequence`), sweep-line peak capacity (`alg-sweep-rooms`).
- **Compilers / Parsers**: Pratt arithmetic evaluator (`cmp-expr-eval`), infix-to-postfix, CSV parser, balanced delimiters, arithmetic lexer, Markdown headings.
- **Data / Storage**: LFU cache with LRU tie-breaking (`dat-lfu`), LRU cache, atomic transactions, FNV-1a hash, minimum-frequency index, median.
- **Concurrency / Async**: Keyed singleflight coalescer (`con-singleflight`), retry backoff, semaphore peak, trailing debounce, timeout race, FIFO queue.
- **Query / Text**: Okapi BM25 ranked search (`qry-bm25`), Levenshtein distance, wildcard matcher, Unicode word extraction, top-K ranking, whitespace normalizer.
- **Security / Reliability**: Chroot path canonicalizer blocking null/backslash/`%2e%2e` escapes (`sec-chroot-path`), sliding-window rate limiter, secret redaction, retryable HTTP statuses, circuit breaker, schema guard.

## Sandboxed Evaluation & Reporting

- `evaluateCodeInSandbox(task, code, timeoutMs)` (`src/runner/sandbox.ts`) runs untrusted candidate JS inside `node:vm` with `codeGeneration: { strings: false, wasm: false }` and per-case timeout enforcement (terminates infinite loops safely).
- `buildReport()` + `formatMarkdownReport()` (`src/cli/bench.ts`) score `reference-solution` (100%), `buggy-baseline` (0%), and `identity-baseline`, exporting `reports/latest.json` and `reports/latest.md`.

## Quickstart

```bash
npm install
npm run dev       # Launch arena dashboard
npm test          # Vitest suite (116 tests)
npm run build     # TypeScript check + production build
```

## Scope & Honest Boundaries

- `node:vm` provides deterministic timeout control for local benchmarking, not OS-level container/seccomp isolation for adversarial multi-tenant untrusted code execution.
