import type { EvaluationResult, Track } from '../core/types';
import { TRACKS } from '../core/types';
export interface EloPlayer {
  readonly name: string;
  readonly rating: number;
}
export interface RadarPoint {
  readonly track: Track;
  readonly value: number;
}
export interface ParetoPoint {
  readonly name: string;
  readonly score: number;
  readonly durationMs: number;
  readonly dominated: boolean;
}
export const expectedScore = (a: number, b: number): number => 1 / (1 + 10 ** ((b - a) / 400));
export const updateElo = (winner: EloPlayer, loser: EloPlayer, k = 24): [EloPlayer, EloPlayer] => {
  const score = expectedScore(winner.rating, loser.rating);
  return [
    { name: winner.name, rating: winner.rating + k * (1 - score) },
    { name: loser.name, rating: loser.rating + k * (0 - (1 - score)) },
  ];
};
export const pareto = (points: readonly Omit<ParetoPoint, 'dominated'>[]): ParetoPoint[] =>
  points.map((point, i) => ({
    ...point,
    dominated: points.some(
      (other, j) =>
        j !== i &&
        other.score >= point.score &&
        other.durationMs <= point.durationMs &&
        (other.score > point.score || other.durationMs < point.durationMs),
    ),
  }));
export const radar = (
  results: readonly EvaluationResult[],
  trackByTask: Readonly<Record<string, Track>>,
): RadarPoint[] =>
  TRACKS.map((track) => {
    const selected = results.filter((result) => trackByTask[result.taskId] === track);
    return {
      track,
      value: selected.length
        ? selected.filter((result) => result.passed).length / selected.length
        : 0,
    };
  });
