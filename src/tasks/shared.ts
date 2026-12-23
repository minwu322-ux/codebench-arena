import type { TaskDefinition, Track } from '../core/types';

export const equal = (left: unknown, right: unknown): boolean =>
  JSON.stringify(left) === JSON.stringify(right);
export const makeTask = (
  id: string,
  title: string,
  track: Track,
  difficulty: 1 | 2 | 3 | 4 | 5,
  spec: string,
  cases: readonly unknown[],
  reference: (input: unknown) => unknown,
  buggyBaseline: (input: unknown) => unknown,
): TaskDefinition => ({
  id,
  title,
  track,
  difficulty,
  spec,
  cases: cases.map((input, index) => ({ name: `case-${index + 1}`, input })),
  reference,
  buggyBaseline,
});
export const asRecord = (input: unknown): Record<string, unknown> => {
  if (typeof input !== 'object' || input === null || Array.isArray(input))
    throw new TypeError('expected object');
  return input as Record<string, unknown>;
};
export const asNumberArray = (input: unknown): number[] => {
  if (!Array.isArray(input) || input.some((value) => typeof value !== 'number'))
    throw new TypeError('expected number array');
  return [...input];
};
