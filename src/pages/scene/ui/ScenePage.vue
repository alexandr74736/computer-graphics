<script setup lang="ts">
import { ThreeCanvas } from '@/shared/ui/three-canvas';
import { createStaticScene } from '../lib/create-static-scene';
</script>

<template>
  <section class="page">
    <p class="eyebrow">Лабораторная работа №2 · Задание 3</p>
    <h1>Трёхмерная сцена</h1>
    <p class="page-description">
      Плоскость пола и пять неподвижных блоков. Направленный свет задаёт объём,
      рассеянный и два точечных источника помогают различать грани.
    </p>
    <ThreeCanvas :create-scene="createStaticScene" shape="wide" label="Пять параллелепипедов на горизонтальном полу" />
    <p class="scene-note">Синий блок в центре — основной объект. Все блоки стоят нижней гранью на полу.</p>
  </section>
</template>

<style scoped>
.scene-note {
  margin-top: 20px;
  color: #536171;
  font-size: 0.875rem;
}
</style>
