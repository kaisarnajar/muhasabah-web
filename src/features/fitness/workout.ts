import type { FitnessLog } from '@prisma/client';

/** A logged workout as the page gets it: its distance is a plain number of kilometres. */
export type Workout = Omit<FitnessLog, 'distance'> & { distance: number | null };
