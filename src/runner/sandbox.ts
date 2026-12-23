import vm from 'node:vm';
import type { EvaluationResult, TaskDefinition } from '../core/types';
import { equal } from '../tasks/shared';

/**
 * Execute untrusted candidate JS code in a restricted `node:vm` context
 * with per-case timeout enforcement. Candidate code must declare `solve(input)`
 * or evaluate directly to a callable function.
 */
export function evaluateCodeInSandbox(
  task: TaskDefinition,
  code: string,
  timeoutMs = 200,
): EvaluationResult {
  const start = performance.now();
  const context = vm.createContext(Object.create(null) as Record<string, unknown>, {
    codeGeneration: { strings: false, wasm: false },
  });
  let solve: unknown;
  try {
    const script = new vm.Script(
      `"use strict";\n${code}\n;(typeof solve === "function" ? solve : undefined);`,
      { filename: `${task.id}.js` },
    );
    solve = script.runInContext(context, { timeout: timeoutMs });
    if (typeof solve !== 'function') {
      return {
        taskId: task.id,
        passed: false,
        durationMs: performance.now() - start,
        passedCases: 0,
        totalCases: task.cases.length,
        diagnostics: 'Candidate code must define function solve(input).',
      };
    }
  } catch (error) {
    return {
      taskId: task.id,
      passed: false,
      durationMs: performance.now() - start,
      passedCases: 0,
      totalCases: task.cases.length,
      diagnostics: `compile/load error: ${(error as Error).message}`,
    };
  }

  let passedCases = 0;
  const totalCases = task.cases.length;
  for (const testCase of task.cases) {
    try {
      const expected = task.reference(testCase.input);
      const inputClone = JSON.parse(JSON.stringify(testCase.input)) as unknown;
      context.__input = inputClone;
      context.__solve = solve;
      const actual = vm.runInContext('__solve(__input)', context, { timeout: timeoutMs });
      if (!equal(actual, expected)) {
        return {
          taskId: task.id,
          passed: false,
          durationMs: performance.now() - start,
          passedCases,
          totalCases,
          diagnostics: `${testCase.name}: expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`,
        };
      }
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
    diagnostics: `All ${totalCases} sandboxed case(s) passed.`,
  };
}
