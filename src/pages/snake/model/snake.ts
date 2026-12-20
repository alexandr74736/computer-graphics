import {
  FIELD_HEIGHT,
  FIELD_WIDTH,
  INITIAL_SNAKE,
  MAX_QUEUED_TURNS,
} from '../config/game';
import type { Cell, Direction, GameState } from './types';

const directionVectors: Record<Direction, Cell> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

export function sameCell(first: Cell, second: Cell): boolean {
  return first.x === second.x && first.y === second.y;
}

export function isOpposite(first: Direction, second: Direction): boolean {
  const a = directionVectors[first];
  const b = directionVectors[second];
  return a.x + b.x === 0 && a.y + b.y === 0;
}

export function generateFood(
  snake: readonly Cell[],
  random: () => number = Math.random,
): Cell | null {
  const occupied = new Set(snake.map((cell) => `${cell.x},${cell.y}`));
  const freeCells: Cell[] = [];

  for (let y = 0; y < FIELD_HEIGHT; y += 1) {
    for (let x = 0; x < FIELD_WIDTH; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  return freeCells[Math.floor(random() * freeCells.length)]!;
}

export function createGameState(random: () => number = Math.random): GameState {
  const snake = INITIAL_SNAKE.map((cell) => ({ ...cell }));

  return {
    snake,
    food: generateFood(snake, random),
    direction: 'right',
    turnQueue: [],
    status: 'ready',
    collision: null,
  };
}

export function queueDirection(state: GameState, direction: Direction): GameState {
  if (state.status !== 'running' || state.turnQueue.length >= MAX_QUEUED_TURNS) {
    return state;
  }

  const lastDirection = state.turnQueue.at(-1) ?? state.direction;

  if (direction === lastDirection || isOpposite(lastDirection, direction)) {
    return state;
  }

  return { ...state, turnQueue: [...state.turnQueue, direction] };
}

export function moveSnake(
  state: GameState,
  random: () => number = Math.random,
): GameState {
  if (state.status !== 'running') {
    return state;
  }

  const direction = state.turnQueue[0] ?? state.direction;
  const vector = directionVectors[direction];
  const head = state.snake[0]!;
  const nextHead = { x: head.x + vector.x, y: head.y + vector.y };
  const outside = nextHead.x < 0 || nextHead.x >= FIELD_WIDTH
    || nextHead.y < 0 || nextHead.y >= FIELD_HEIGHT;

  // По методичке занятыми считаются все текущие клетки, включая хвост.
  const collision = outside ? 'wall'
    : state.snake.some((cell) => sameCell(cell, nextHead)) ? 'self' : null;

  if (collision !== null) {
    return { ...state, direction, turnQueue: [], status: 'game-over', collision };
  }

  const ateFood = state.food !== null && sameCell(nextHead, state.food);
  const snake = [nextHead, ...state.snake];

  if (!ateFood) {
    snake.pop();
  }

  const food = ateFood ? generateFood(snake, random) : state.food;

  return {
    snake,
    food,
    direction,
    turnQueue: state.turnQueue.slice(1),
    status: food === null ? 'won' : 'running',
    collision: null,
  };
}
