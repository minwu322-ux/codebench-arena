import { mkdir, writeFile } from 'node:fs/promises';
import { tasks } from '../tasks';
import { evaluateTask, passAt1 } from '../runner/evaluator';
import { TRACKS, type BenchmarkReport, type EvaluationResult, type Track } from '../core/types';

const trackScores = (results: readonly EvaluationResult[]): Readonly<Record<Track, number>> =>
  Object.fromEntries(
    TRACKS.map((track) => {
      const values = results.filter(
        (result) => tasks.find((task) => task.id === result.taskId)?.track === track,
      );
      return [track, values.length ? passAt1(values) : 0];
    }),
  ) as Readonly<Record<Track, number>>;

const runBaseline = (
  name: string,
  pick: (task: (typeof tasks)[number]) => (input: unknown) => unknown,
): BenchmarkReport['entries'][number] => {
  const results = tasks.map((task) => evaluateTask(task, pick(task)));
  const score = passAt1(results);
  return {
    name,
    score,
    trackScores: trackScores(results),
    passAt1: score,
    passAtK: score,
    durationMs: results.reduce((sum, item) => sum + item.durationMs, 0),
  };
};

export const buildReport = (): BenchmarkReport => ({
  generatedAt: new Date().toISOString(),
  entries: [
    runBaseline('reference-solution', (t) => t.reference),
    runBaseline('buggy-baseline', (t) => t.buggyBaseline),
    runBaseline('identity-baseline', () => (input) => input),
  ],
});

export const formatMarkdownReport = (report: BenchmarkReport): string => {
  const header = [
    '# CodeBench Arena Benchmark Report',
    '',
    `Generated: ${report.generatedAt}`,
    '',
    '| Entry | Overall pass@1 | ' + TRACKS.join(' | ') + ' | Time (ms) |',
    '|---|---:|' + TRACKS.map(() => '---:').join('|') + '|---:|',
  ];
  const rows = report.entries.map((entry) => {
    const pct = (v: number): string => `${(v * 100).toFixed(1)}%`;
    return `| ${entry.name} | ${pct(entry.passAt1)} | ${TRACKS.map((t) => pct(entry.trackScores[t])).join(' | ')} | ${entry.durationMs.toFixed(2)} |`;
  });
  return [...header, ...rows, ''].join('\n');
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = buildReport();
  await mkdir('reports', { recursive: true });
  await writeFile('reports/latest.json', `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile('reports/latest.md', formatMarkdownReport(report), 'utf8');
  console.log(`Wrote reports/latest.json and reports/latest.md (${report.entries.length} entries)`);
}
