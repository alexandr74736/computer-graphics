<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { routePaths } from '@/shared/config/routes';

const tasks = [
  {
    to: routePaths.snake,
    label: 'ЛР №1 · Canvas 2D',
    title: 'Змейка',
    description: 'Движение по клеточному полю, управление с клавиатуры, еда и столкновения.',
  },
  {
    to: routePaths.cubes,
    label: 'ЛР №2 · Задание 1',
    title: 'Три куба',
    description: 'Анимация вокруг трёх осей и адаптация холста к размеру окна.',
  },
  {
    to: routePaths.planets,
    label: 'ЛР №2 · Задание 2',
    title: 'Планеты',
    description: 'Солнце, Земля, Луна и дополнительная планета с наклонным кольцом.',
  },
  {
    to: routePaths.scene,
    label: 'ЛР №2 · Задание 3',
    title: 'Трёхмерная сцена',
    description: 'Пол, параллелепипеды, камера и несколько источников освещения.',
  },
  {
    to: routePaths.navigation,
    label: 'ЛР №3 · Навигация',
    title: 'Склад от первого лица',
    description: 'Обзор мышью, движение WASD, прыжки и поиск целевого объекта.',
  },
  {
    to: routePaths.obstacles,
    label: 'ЛР №4 · Препятствия',
    title: 'Поиск кристалла',
    description: 'Столкновения, запрыгивание на платформы и взаимодействие с целью.',
  },
];
</script>

<template>
  <section class="page">
    <p class="eyebrow">Canvas 2D и Three.js</p>
    <h1>Компьютерная графика</h1>
    <p class="page-description">
      Четыре лабораторные работы: от игры на плоскости до исследования трёхмерного пространства.
      Выберите задание, чтобы перейти к его странице.
    </p>

    <div class="task-grid">
      <RouterLink v-for="task in tasks" :key="task.to" :to="task.to" class="task-card">
        <span class="eyebrow">{{ task.label }}</span>
        <h2>{{ task.title }}</h2>
        <p>{{ task.description }}</p>
        <span class="card-link">Открыть задание →</span>
      </RouterLink>
    </div>
  </section>
</template>
