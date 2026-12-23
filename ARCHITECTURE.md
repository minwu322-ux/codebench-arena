# Architecture

```text
src/core/types.ts       shared contracts and track vocabulary
src/tasks/               pure benchmark definitions and reference functions
src/runner/evaluator.ts  deterministic candidate evaluation and pass metrics
src/scoring/elo.ts       Bradley-Terry Elo, Pareto, and radar transforms
src/cli/bench.ts         Node-only report exporter
src/web/ (UI entry)      React dashboard and SVG visualizations
```

## Boundaries

Task implementations do not access the filesystem, clock, network, or DOM. The evaluator catches candidate exceptions and produces diagnostics. CLI I/O is isolated to `src/cli`. React only consumes task metadata and scoring outputs; it does not define benchmark semantics.

## Invariants

1. There are exactly 36 tasks and exactly six tasks per track.
2. Reference outputs are compared structurally using JSON serialization of JSON-shaped task outputs.
3. A task passes only when every deterministic case passes.
4. Pareto dominance requires no worse score and no worse duration, with one strict improvement.
5. Security path validation rejects traversal and absolute path forms before use.
6. TypeScript runs with strict, unused-local, unused-parameter, and no-fallthrough checks enabled.
