import { describe, expect, it } from 'vitest';
import { tasks } from './index';
import { evaluateTask, passAt1, passAtK } from '../runner/evaluator';
import { TRACKS } from '../core/types';

describe('CodeBench Arena task suite', () => {
  it('contains exactly six tracks and 36 tasks', () => {
    expect(tasks).toHaveLength(36);
    expect(new Set(tasks.map((task) => task.track))).toEqual(new Set(TRACKS));
    for (const track of TRACKS)
      expect(tasks.filter((task) => task.track === track)).toHaveLength(6);
  });
  for (const task of tasks) {
    it(`${task.id} reference passes every case`, () => {
      const result = evaluateTask(task, task.reference);
      expect(result.passed, result.diagnostics).toBe(true);
    });
    it(`${task.id} buggy baseline fails at least one case`, () => {
      const result = evaluateTask(task, task.buggyBaseline);
      expect(result.passed).toBe(false);
    });
    it(`${task.id} has a meaningful specification and cases`, () => {
      expect(task.spec.length).toBeGreaterThan(20);
      expect(task.cases.length).toBeGreaterThanOrEqual(2);
    });
  }
  it('computes pass metrics including empty boundaries', () => {
    expect(passAt1([])).toBe(0);
    expect(passAtK([])).toBe(0);
    const result = evaluateTask(tasks[0], tasks[0].reference);
    expect(passAt1([result])).toBe(1);
    expect(passAtK([[result]])).toBe(1);
  });
});
