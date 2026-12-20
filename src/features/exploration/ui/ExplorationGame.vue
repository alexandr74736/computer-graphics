<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { routePaths } from '@/shared/config/routes';
import { useExploration } from '../model/use-exploration';

const props = defineProps<{ collisions: boolean }>();
const canvas = ref<HTMLCanvasElement | null>(null);
const { locked, won, error, pointerError, canInteract, coordinates, start, restart } = useExploration(canvas, props.collisions);
</script>

<template>
  <section class="exploration" :aria-label="collisions ? 'ЛР №4 — Обработка препятствий' : 'ЛР №3 — Навигация'">
    <canvas ref="canvas" :aria-label="collisions ? 'Склад со столкновениями и поиском цели' : 'Свободное перемещение по складу'">
      Для работы нужен браузер с поддержкой WebGL 2, мышь и клавиатура.
    </canvas>
    <div class="hud" aria-hidden="true">
      <span>ЛР №{{ collisions ? '4' : '3' }} · {{ collisions ? 'Препятствия' : 'Навигация' }}</span>
      <span>{{ coordinates }}</span>
    </div>
    <div v-if="locked" class="crosshair" aria-hidden="true">+</div>
    <p v-if="locked" class="controls-hint">WASD — движение · Мышь — обзор · Пробел — прыжок · Esc — пауза</p>
    <p v-if="locked && collisions" class="objective" role="status">
      {{ canInteract ? 'Нажмите E — забрать кристалл' : 'Поднимитесь по ступеням и найдите зелёный кристалл' }}
    </p>
    <div v-if="!locked" class="overlay">
      <div class="menu">
        <RouterLink :to="routePaths.home">← На главную</RouterLink>
        <p class="menu-label">Лабораторная работа №{{ collisions ? '4' : '3' }}</p>
        <h1>{{ error ? 'Сцена недоступна' : won ? 'Цель найдена!' : 'Склад: поиск кристалла' }}</h1>
        <p v-if="error" role="alert">{{ error }}</p>
        <template v-else>
          <p v-if="won">Вы добрались до кристалла, направили на него камеру и забрали его клавишей E.</p>
          <p v-else-if="collisions">Объекты преграждают путь. Прыгайте по ступеням, найдите зелёный кристалл и нажмите E, когда он окажется близко и под прицелом.</p>
          <p v-else>Исследуйте склад и найдите зелёный кристалл. В этой работе проход сквозь объекты разрешён; столкновения добавлены в ЛР №4.</p>
          <p>WASD — движение, мышь — обзор, пробел — прыжок. Esc освобождает мышь и ставит сцену на паузу. Нужны мышь и клавиатура.</p>
          <p v-if="pointerError" class="pointer-error" role="alert">{{ pointerError }}</p>
          <div class="actions">
            <button v-if="!won" type="button" @click="start">Продолжить</button>
            <button type="button" class="secondary" @click="restart">Начать заново</button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.exploration { position: relative; height: 100dvh; min-height: 440px; color: #f1f6fa; background: #c7dae0; overflow: hidden; }
canvas { display: block; width: 100%; height: 100%; }
.hud { position: absolute; inset: 20px 24px auto; display: flex; justify-content: space-between; gap: 12px; pointer-events: none; }
.hud span, .controls-hint, .objective { padding: 8px 14px; border-radius: 6px; background: #152c3de8; font-size: 0.85rem; }
.crosshair { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font: 28px/1 monospace; text-shadow: 0 1px 4px #000; pointer-events: none; }
.controls-hint { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); margin: 0; width: max-content; max-width: calc(100% - 32px); text-align: center; pointer-events: none; }
.objective { position: absolute; top: 72px; left: 24px; right: 24px; width: fit-content; max-width: calc(100% - 48px); margin: 0; pointer-events: none; }
.overlay { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; background: #1126388c; overflow: auto; }
.menu { width: 100%; max-width: 560px; padding: 30px; border: 1px solid #526e80; border-radius: 12px; background: #172f40f5; }
.menu a { color: #c1dfef; }
.menu h1 { margin: 10px 0 18px; font-size: clamp(1.6rem, 4vw, 2.25rem); }
.menu p { margin: 0 0 18px; }
.menu .menu-label { margin-top: 24px; color: #a8c4d6; font-size: 0.85rem; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
button { padding: 12px 20px; border: 1px solid #80cbb3; border-radius: 6px; background: #86e1bd; color: #14362f; font: inherit; font-weight: 700; cursor: pointer; }
button.secondary { border-color: #7594a6; background: transparent; color: #e0edf5; }
button:focus-visible { outline: 3px solid white; outline-offset: 4px; }
.pointer-error { color: #ffd393; }
@media (max-width: 600px) {
  .hud { inset: 12px 12px auto; flex-direction: column; align-items: flex-start; gap: 4px; }
  .objective { top: 100px; left: 12px; }
  .overlay { padding: 12px; }
  .menu { padding: 22px; }
}
</style>
