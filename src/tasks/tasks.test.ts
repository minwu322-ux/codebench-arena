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

describe('node:vm sandbox evaluator and multi-baseline report', () => {
  it('runs valid JS code in sandbox and terminates infinite loops cleanly', async () => {
    const { evaluateCodeInSandbox } = await import('../runner/sandbox');
    const task = tasks.find((t) => t.id === 'alg-tarjan-scc')!;
    const bad = evaluateCodeInSandbox(task, 'function solve() { while (true) {} }', 80);
    expect(bad.passed).toBe(false);
    expect(bad.diagnostics.toLowerCase()).toContain('timed out');

    const kmpTask = tasks.find((t) => t.id === 'alg-kmp-matches')!;
    const good = evaluateCodeInSandbox(
      kmpTask,
      `function solve(o) {
        const out = [];
        if (!o.pattern) return out;
        for (let i = 0; i <= o.text.length - o.pattern.length; i++) {
          if (o.text.slice(i, i + o.pattern.length) === o.pattern) out.push(i);
        }
        return out;
      }`,
      200,
    );
    expect(good.passed, good.diagnostics).toBe(true);
    expect(good.passedCases).toBe(good.totalCases);
  });

  it('generates multi-baseline report and Markdown summary table', async () => {
    const { buildReport, formatMarkdownReport } = await import('../cli/bench');
    const report = buildReport();
    expect(report.entries.map((e) => e.name)).toEqual([
      'reference-solution',
      'buggy-baseline',
      'identity-baseline',
    ]);
    expect(report.entries[0]!.passAt1).toBe(1);
    expect(report.entries[1]!.passAt1).toBe(0);
    const md = formatMarkdownReport(report);
    expect(md).toContain('| reference-solution | 100.0% |');
  });
});
