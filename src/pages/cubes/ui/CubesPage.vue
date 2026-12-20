<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { routePaths } from '@/shared/config/routes';
import { ThreeCanvas } from '@/shared/ui/three-canvas';
import { createCubesScene } from '../lib/create-cubes-scene';
</script>

<template>
  <section class="cubes-page">
    <ThreeCanvas :create-scene="createCubesScene" shape="fullscreen" label="Три куба, вращающихся вокруг осей X, Y и Z" />
    <div class="cubes-heading">
      <RouterLink :to="routePaths.home">← На главную</RouterLink>
      <p>Лабораторная работа №2 · Задание 1</p>
      <h1>Три куба</h1>
    </div>
    <p class="cubes-caption">Слева — ось Y · В центре — ось X · Справа — ось Z<br />Скорость вращения — 1 рад/с</p>
  </section>
</template>

<style scoped>
.cubes-page {
  position: relative;
  width: 100%;
  height: 100dvh;
  color: #edf3fa;
}

.cubes-heading {
  position: absolute;
  top: 24px;
  left: 24px;
  max-width: calc(100% - 48px);
}

.cubes-heading a {
  display: inline-block;
  padding: 8px 14px;
  border: 1px solid #5c728d;
  border-radius: 6px;
  background: #152131;
  text-decoration: none;
}

.cubes-heading a:hover {
  background: #2b4059;
}

.cubes-heading p,
.cubes-caption {
  color: #bbcadd;
  font-size: 0.875rem;
}

.cubes-heading h1 {
  margin: 0;
  font-size: 1.5rem;
}

.cubes-caption {
  position: absolute;
  bottom: 20px;
  left: 24px;
  right: 24px;
  margin: 0;
  pointer-events: none;
}
</style>
