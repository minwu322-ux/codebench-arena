import type { EvaluationResult, TaskDefinition } from '../core/types';
import { equal } from '../tasks/shared';

export const evaluateTask = (
  task: TaskDefinition,
  candidate: (input: unknown) => unknown,
): EvaluationResult => {
  const start = performance.now();
  let passedCases = 0;
  const totalCases = task.cases.length;
  for (const testCase of task.cases) {
    try {
      const expected = task.reference(testCase.input);
      const actual = candidate(testCase.input);
      if (!equal(actual, expected))
        return {
          taskId: task.id,
          passed: false,
          durationMs: performance.now() - start,
          passedCases,
          totalCases,
          diagnostics: `${testCase.name}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`,
        };
      passedCases++;
    } catch (error) {
      return {
        taskId: task.id,
        passed: false,
        durationMs: performance.now() - start,
        passedCases,
        totalCases,
        diagnostics: `${testCase.name}: ${(error as Error).message}`,
      };
    }
  }
  return {
    taskId: task.id,
    passed: true,
    durationMs: performance.now() - start,
    passedCases,
    totalCases,
    diagnostics: `All ${totalCases} deterministic case(s) passed.`,
  };
};
export const passAt1 = (results: readonly EvaluationResult[]): number =>
  results.length === 0 ? 0 : results.filter((result) => result.passed).length / results.length;
export const passAtK = (attempts: readonly (readonly EvaluationResult[])[]): number =>
  attempts.length === 0
    ? 0
    : attempts.filter((run) => run.some((result) => result.passed)).length / attempts.length;
export const evaluateSuite = (
  tasks: readonly TaskDefinition[],
  candidate: (input: unknown) => unknown,
): EvaluationResult[] => tasks.map((task) => evaluateTask(task, candidate));
