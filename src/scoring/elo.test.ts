import { describe, expect, it } from 'vitest';
import { expectedScore, pareto, radar, updateElo } from './elo';
import { TRACKS } from '../core/types';

describe('scoring', () => {
  it('has symmetric Elo expectations', () => {
    expect(expectedScore(1500, 1500)).toBe(0.5);
    expect(expectedScore(1600, 1400)).toBeGreaterThan(0.5);
  });
  it('updates winner and loser while conserving rating', () => {
    const [winner, loser] = updateElo({ name: 'a', rating: 1500 }, { name: 'b', rating: 1500 });
    expect(winner.rating).toBeGreaterThan(1500);
    expect(loser.rating).toBeLessThan(1500);
    expect(winner.rating + loser.rating).toBeCloseTo(3000);
  });
  it('marks only dominated Pareto points', () => {
    expect(
      pareto([
        { name: 'fast', score: 0.8, durationMs: 1 },
        { name: 'slow', score: 0.7, durationMs: 2 },
        { name: 'best', score: 1, durationMs: 3 },
      ]).map((p) => p.dominated),
    ).toEqual([false, true, false]);
  });
  it('creates six-track radar with zero missing values', () => {
    const points = radar([], {});
    expect(points).toHaveLength(6);
    expect(points.map((p) => p.track)).toEqual([...TRACKS]);
    expect(points.every((p) => p.value === 0)).toBe(true);
  });
});
