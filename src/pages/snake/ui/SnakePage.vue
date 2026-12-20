<script setup lang="ts">
import { computed, ref } from 'vue';
import { FIELD_HEIGHT, FIELD_WIDTH } from '../config/game';
import { useSnakeGame } from '../model/use-snake-game';
import SnakeCanvas from './SnakeCanvas.vue';

const { game, startGame } = useSnakeGame();
const canvas = ref<InstanceType<typeof SnakeCanvas> | null>(null);
const canvasReady = ref(false);
const canvasError = ref(false);

const statusTitle = computed(() => {
  if (game.value.status === 'running') return 'Игра идёт';
  if (game.value.status === 'won') return 'Победа!';
  if (game.value.status === 'game-over') return 'Игра окончена';
  return 'Готовы начать?';
});

const statusDescription = computed(() => {
  if (game.value.status === 'running') return 'Собирайте еду и оставляйте место для следующего поворота.';
  if (game.value.status === 'won') return 'Змейка заполнила всё поле. Свободных клеток больше нет.';
  if (game.value.collision === 'wall') return 'Змейка столкнулась с границей поля. Попробуйте ещё раз.';
  if (game.value.collision === 'self') return 'Змейка столкнулась со своим телом. Попробуйте ещё раз.';
  return 'Нажмите «Начать игру». Змейка начнёт двигаться вправо.';
});

function start() {
  startGame();
  canvas.value?.focus();
}
</script>

<template>
  <section class="page">
    <p class="eyebrow">Лабораторная работа №1 · Canvas 2D</p>
    <h1>Змейка</h1>
    <p class="page-description">
      Управляйте змейкой, собирайте еду и увеличивайте её длину.
      Избегайте границ поля и собственного хвоста.
    </p>

    <div class="snake-layout">
      <div class="board-panel">
        <div class="board-caption">
          <span>Игровое поле {{ FIELD_WIDTH }} × {{ FIELD_HEIGHT }}</span>
          <span>Длина: <strong>{{ game.snake.length }}</strong></span>
        </div>
        <div class="board-frame">
          <SnakeCanvas
            ref="canvas"
            :game="game"
            @ready="canvasReady = true"
            @error="canvasError = true"
          />
        </div>
        <p class="board-note">Тёмная клетка — голова, светлые — тело, красная — еда.</p>
      </div>

      <aside class="game-panel" aria-label="Управление игрой">
        <template v-if="canvasError">
          <div role="alert">
            <h2>Не удалось открыть игровое поле</h2>
            <p>Браузер не предоставил контекст Canvas 2D. Попробуйте другой современный браузер.</p>
          </div>
        </template>
        <div v-else role="status" aria-live="polite" aria-atomic="true">
          <p class="game-state" :class="{ 'game-state--finished': game.status === 'game-over' }">
            {{ statusTitle }}
          </p>
          <p>{{ statusDescription }}</p>
        </div>

        <button
          class="start-button"
          type="button"
          :disabled="!canvasReady || canvasError || game.status === 'running'"
          @click="start"
        >
          {{ game.status === 'running' ? 'Игра идёт' : game.status === 'ready' ? 'Начать игру' : 'Начать заново' }}
        </button>

        <div class="instructions">
          <h2>Как играть</h2>
          <p id="snake-instructions">
            Используйте стрелки <kbd>↑</kbd> <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd>.
            Змейка движется сама; клавиши меняют направление.
          </p>
          <ul>
            <li>Разворачиваться в обратную сторону нельзя.</li>
            <li>Каждая еда добавляет одну клетку к длине.</li>
            <li>Столкновение с границей или телом завершает игру.</li>
          </ul>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.snake-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(260px, 0.9fr);
  align-items: start;
  gap: 24px;
}

.board-panel,
.game-panel {
  padding: 24px;
  border: 1px solid #dce2e8;
  border-radius: 10px;
  background: #fff;
}

.board-caption {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
  color: #536171;
  font-size: 0.875rem;
}

.board-frame {
  border: 2px solid #81977d;
}

.board-note {
  margin: 14px 0 0;
  color: #536171;
  font-size: 0.85rem;
}

.game-state {
  margin: 0;
  color: #24633e;
  font-size: 1.3rem;
  font-weight: 700;
}

.game-state--finished {
  color: #a13b2c;
}

.game-panel p:not(.game-state) {
  color: #536171;
}

.start-button {
  width: 100%;
  min-height: 46px;
  margin-top: 8px;
  padding: 10px 18px;
  border: 0;
  border-radius: 6px;
  color: #fff;
  background: #234e73;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.start-button:hover:enabled {
  background: #193d5c;
}

.start-button:disabled {
  color: #536171;
  background: #e8edf2;
  cursor: default;
}

.start-button:focus-visible {
  outline: 3px solid #2c6596;
  outline-offset: 4px;
}

.instructions {
  margin-top: 28px;
  padding-top: 8px;
  border-top: 1px solid #e4e9ee;
}

.instructions h2 {
  font-size: 1.1rem;
}

.instructions ul {
  padding-left: 20px;
  color: #536171;
}

.instructions li + li {
  margin-top: 8px;
}

kbd {
  display: inline-block;
  min-width: 23px;
  border: 1px solid #ccd6df;
  border-radius: 4px;
  background: #f4f6f8;
  text-align: center;
  font: inherit;
}

@media (max-width: 760px) {
  .snake-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 400px) {
  .board-panel,
  .game-panel {
    padding: 16px;
  }
}
</style>
