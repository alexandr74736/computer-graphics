import { BLOCK_SIZE, FIELD_HEIGHT, FIELD_WIDTH, GAME_COLORS } from '../config/game';
import { sameCell } from '../model/snake';
import type { GameState } from '../model/types';

export function createSnakeRenderer(context: CanvasRenderingContext2D) {
  function drawBlock(x: number, y: number, color: string) {
    context.fillStyle = color;
    context.fillRect(x * BLOCK_SIZE + 1, y * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
  }

  function clearBlock(x: number, y: number) {
    context.clearRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
  }

  function drawFood(state: GameState) {
    if (state.food !== null) {
      drawBlock(state.food.x, state.food.y, GAME_COLORS.food);
    }
  }

  function drawAll(state: GameState) {
    context.clearRect(0, 0, FIELD_WIDTH * BLOCK_SIZE, FIELD_HEIGHT * BLOCK_SIZE);
    drawFood(state);
    state.snake.forEach((cell, index) => {
      drawBlock(cell.x, cell.y, index === 0 ? GAME_COLORS.head : GAME_COLORS.body);
    });
  }

  function render(state: GameState, previous?: GameState) {
    if (previous?.snake === state.snake) {
      return;
    }

    const followsPrevious = previous?.status === 'running'
      && state.snake[1] !== undefined
      && sameCell(state.snake[1], previous.snake[0]!);

    if (!previous || !followsPrevious) {
      drawAll(state);
      return;
    }

    if (state.snake.length === previous.snake.length) {
      const tail = previous.snake.at(-1)!;
      clearBlock(tail.x, tail.y);
    }

    const previousHead = previous.snake[0]!;
    drawBlock(previousHead.x, previousHead.y, GAME_COLORS.body);

    if (state.food !== previous.food) {
      drawFood(state);
    }

    const head = state.snake[0]!;
    drawBlock(head.x, head.y, GAME_COLORS.head);
  }

  return { render };
}
