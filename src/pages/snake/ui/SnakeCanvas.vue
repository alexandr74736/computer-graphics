<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { BLOCK_SIZE, FIELD_HEIGHT, FIELD_WIDTH } from '../config/game';
import { createSnakeRenderer } from '../lib/render-snake';
import type { GameState } from '../model/types';

const props = defineProps<{ game: GameState }>();
const emit = defineEmits<{ ready: []; error: [] }>();
const canvas = ref<HTMLCanvasElement | null>(null);
let renderer: ReturnType<typeof createSnakeRenderer> | undefined;

onMounted(() => {
  try {
    const context = canvas.value?.getContext('2d');

    if (!context) {
      emit('error');
      return;
    }

    renderer = createSnakeRenderer(context);
    renderer.render(props.game);
    emit('ready');
  } catch {
    emit('error');
  }
});

watch(() => props.game, (state, previous) => renderer?.render(state, previous), { flush: 'sync' });

defineExpose({ focus: () => canvas.value?.focus({ preventScroll: true }) });
</script>

<template>
  <canvas
    ref="canvas"
    class="snake-canvas"
    :width="FIELD_WIDTH * BLOCK_SIZE"
    :height="FIELD_HEIGHT * BLOCK_SIZE"
    :style="{ '--columns': FIELD_WIDTH, '--rows': FIELD_HEIGHT }"
    tabindex="0"
    role="img"
    aria-label="Игровое поле Змейки. Голова тёмно-зелёная, тело светло-зелёное, еда красная."
    aria-describedby="snake-instructions"
  >
    Для игры нужен браузер с поддержкой Canvas.
  </canvas>
</template>

<style scoped>
.snake-canvas {
  display: block;
  width: 100%;
  height: auto;
  background-color: #f1f6ed;
  background-image:
    linear-gradient(to right, #dfe8d9 1px, transparent 1px),
    linear-gradient(to bottom, #dfe8d9 1px, transparent 1px);
  background-size: calc(100% / var(--columns)) calc(100% / var(--rows));
  image-rendering: pixelated;
}

.snake-canvas:focus-visible {
  outline: 3px solid #2c6596;
  outline-offset: 5px;
}
</style>
