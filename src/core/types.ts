export type Track =
  | 'Algorithms / Graphs'
  | 'Compilers / Parsers'
  | 'Data / Storage'
  | 'Concurrency / Async'
  | 'Query / Text'
  | 'Security / Reliability';

export interface TaskCase {
  readonly name: string;
  readonly input: unknown;
}
export interface TaskDefinition {
  readonly id: string;
  readonly title: string;
  readonly track: Track;
  readonly difficulty: 1 | 2 | 3 | 4 | 5;
  readonly spec: string;
  readonly cases: readonly TaskCase[];
  readonly reference: (input: unknown) => unknown;
  readonly buggyBaseline: (input: unknown) => unknown;
}
export interface EvaluationResult {
  readonly taskId: string;
  readonly passed: boolean;
  readonly durationMs: number;
  readonly passedCases?: number;
  readonly totalCases?: number;
  readonly diagnostics: string;
}
export interface BenchmarkReport {
  readonly generatedAt: string;
  readonly entries: readonly {
    readonly name: string;
    readonly score: number;
    readonly trackScores: Readonly<Record<Track, number>>;
    readonly passAt1: number;
    readonly passAtK: number;
    readonly durationMs: number;
  }[];
}
export const TRACKS: readonly Track[] = [
  'Algorithms / Graphs',
  'Compilers / Parsers',
  'Data / Storage',
  'Concurrency / Async',
  'Query / Text',
  'Security / Reliability',
];
