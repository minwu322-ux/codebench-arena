import { mkdir, writeFile } from 'node:fs/promises';
import { tasks } from '../tasks';
import { evaluateSuite, passAt1 } from '../runner/evaluator';
import type { BenchmarkReport, Track } from '../core/types';
const trackScores = (results: ReturnType<typeof evaluateSuite>): Readonly<Record<Track, number>> =>
  Object.fromEntries(
    [
      'Algorithms / Graphs',
      'Compilers / Parsers',
      'Data / Storage',
      'Concurrency / Async',
      'Query / Text',
      'Security / Reliability',
    ].map((track) => {
      const values = results.filter(
        (result) => tasks.find((task) => task.id === result.taskId)?.track === track,
      );
      return [track, values.length ? passAt1(values) : 0];
    }),
  ) as Readonly<Record<Track, number>>;
export const buildReport = (): BenchmarkReport => {
  const results = evaluateSuite(tasks, (input) => input);
  const byTrack = trackScores(results);
  return {
    generatedAt: new Date().toISOString(),
    entries: [
      {
        name: 'identity-baseline',
        score: passAt1(results),
        trackScores: byTrack,
        passAt1: passAt1(results),
        passAtK: passAt1(results),
        durationMs: results.reduce((sum, item) => sum + item.durationMs, 0),
      },
    ],
  };
};
if (import.meta.url === `file://${process.argv[1]}`) {
  const report = buildReport();
  await mkdir('reports', { recursive: true });
  await writeFile('reports/latest.json', `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  console.log(`Wrote reports/latest.json (${report.entries.length} entry)`);
}
