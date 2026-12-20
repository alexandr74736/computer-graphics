<script setup lang="ts">
import { ref } from 'vue';
import { useThreeScene } from '@/shared/lib/three';
import type { ThreeSceneDefinition } from '@/shared/lib/three';

const props = withDefaults(defineProps<{
  createScene: () => ThreeSceneDefinition;
  label: string;
  shape?: 'square' | 'wide' | 'fullscreen';
}>(), { shape: 'square' });

const canvas = ref<HTMLCanvasElement | null>(null);
const { error } = useThreeScene(canvas, () => props.createScene());
</script>

<template>
  <div class="three-viewport" :class="`three-viewport--${shape}`">
    <canvas v-show="!error" ref="canvas" :aria-label="label" role="img">
      Для отображения сцены нужен браузер с поддержкой WebGL 2.
    </canvas>
    <div v-if="error" class="three-error" role="alert">
      <h2>Не удалось отобразить 3D-сцену</h2>
      <p>Проверьте поддержку WebGL 2 и аппаратного ускорения в браузере, затем обновите страницу.</p>
    </div>
  </div>
</template>

<style scoped>
.three-viewport {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 10px;
  background: #152131;
}

.three-viewport--square {
  max-width: 720px;
  margin-inline: auto;
  aspect-ratio: 1;
}

.three-viewport--wide {
  aspect-ratio: 16 / 10;
}

.three-viewport--fullscreen {
  height: 100%;
  border-radius: 0;
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.three-error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 24px;
  color: #edf3fa;
  text-align: center;
}

.three-error p {
  max-width: 460px;
}
</style>
