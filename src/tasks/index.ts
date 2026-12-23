import type { TaskDefinition } from '../core/types';
import { algorithmTasks } from './algorithms';
import { compilerTasks } from './compilers';
import { dataTasks } from './data';
import { concurrencyTasks } from './concurrency';
import { queryTasks } from './query';
import { securityTasks } from './security';
export const tasks: readonly TaskDefinition[] = [
  ...algorithmTasks,
  ...compilerTasks,
  ...dataTasks,
  ...concurrencyTasks,
  ...queryTasks,
  ...securityTasks,
];
