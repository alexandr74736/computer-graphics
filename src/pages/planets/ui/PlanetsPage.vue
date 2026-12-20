<script setup lang="ts">
import { ThreeCanvas } from '@/shared/ui/three-canvas';
import { createPlanetsScene } from '../lib/create-planets-scene';
</script>

<template>
  <section class="page">
    <p class="eyebrow">Лабораторная работа №2 · Задание 2</p>
    <h1>Планеты</h1>
    <p class="page-description">
      Земля обращается вокруг Солнца, Луна — вокруг Земли.
      Дополнительная планета движется в плоскости XY, а её кольцо наклонено к ней на 30°.
    </p>
    <ThreeCanvas :create-scene="createPlanetsScene" label="Солнце, Земля, Луна и планета с наклонным кольцом" />
    <ul class="planet-legend" aria-label="Объекты сцены">
      <li><span class="planet-dot planet-dot--sun"></span>Солнце</li>
      <li><span class="planet-dot planet-dot--earth"></span>Земля</li>
      <li><span class="planet-dot planet-dot--moon"></span>Луна</li>
      <li><span class="planet-dot planet-dot--new"></span>Планета с кольцом</li>
    </ul>
    <p class="scene-note">Модель показывает иерархию движения; размеры и расстояния условные.</p>
  </section>
</template>

<style scoped>
.planet-legend {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px 24px;
  margin: 24px 0 12px;
  padding: 0;
  list-style: none;
}

.planet-legend li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.planet-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.planet-dot--sun { background: #ffbd3d; }
.planet-dot--earth { background: #458fe6; }
.planet-dot--moon { background: #8c96a5; }
.planet-dot--new { background: #d97b62; }

.scene-note {
  color: #536171;
  text-align: center;
  font-size: 0.875rem;
}
</style>
