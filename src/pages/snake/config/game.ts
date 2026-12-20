import type { Cell } from '../model/types';

export const BLOCK_SIZE = 15;
export const FIELD_WIDTH = 20;
export const FIELD_HEIGHT = 17;
export const STEP_INTERVAL = 150;
export const MAX_QUEUED_TURNS = 2;

export const INITIAL_SNAKE: readonly Cell[] = [
  { x: 4, y: 2 },
  { x: 3, y: 2 },
  { x: 2, y: 2 },
  { x: 1, y: 2 },
];

export const GAME_COLORS = {
  head: '#24633e',
  body: '#66a57a',
  food: '#bd452d',
} as const;
