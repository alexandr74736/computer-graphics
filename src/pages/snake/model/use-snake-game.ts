import { computed, onMounted, onUnmounted, shallowRef } from 'vue';
import { STEP_INTERVAL } from '../config/game';
import { createGameState, moveSnake, queueDirection } from './snake';
import type { Direction, GameState } from './types';

const keyDirections: Partial<Record<string, Direction>> = {
  ArrowUp: 'up',
  ArrowRight: 'right',
  ArrowDown: 'down',
  ArrowLeft: 'left',
};

export function useSnakeGame() {
  const state = shallowRef<GameState>(createGameState());
  let intervalId: number | undefined;

  function stopTimer() {
    if (intervalId !== undefined) {
      window.clearInterval(intervalId);
      intervalId = undefined;
    }
  }

  function startGame() {
    stopTimer();
    state.value = { ...createGameState(), status: 'running' };

    intervalId = window.setInterval(() => {
      state.value = moveSnake(state.value);

      if (state.value.status !== 'running') {
        stopTimer();
      }
    }, STEP_INTERVAL);
  }

  function handleKeyDown(event: KeyboardEvent) {
    const direction = keyDirections[event.key];

    if (!direction || state.value.status !== 'running'
      || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const target = event.target;
    if (target instanceof Element
      && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) {
      return;
    }

    event.preventDefault();

    if (!event.repeat) {
      state.value = queueDirection(state.value, direction);
    }
  }

  onMounted(() => document.addEventListener('keydown', handleKeyDown));
  onUnmounted(() => {
    stopTimer();
    document.removeEventListener('keydown', handleKeyDown);
  });

  return { game: computed(() => state.value), startGame };
}
