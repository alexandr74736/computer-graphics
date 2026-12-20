<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { routePaths } from '@/shared/config/routes';

const links = [
  { to: routePaths.home, label: 'Главная' },
  { to: routePaths.snake, label: 'Змейка' },
  { to: routePaths.cubes, label: 'Три куба' },
  { to: routePaths.planets, label: 'Планеты' },
  { to: routePaths.scene, label: 'Сцена' },
  { to: routePaths.navigation, label: 'ЛР №3 · Навигация' },
  { to: routePaths.obstacles, label: 'ЛР №4 · Препятствия' },
];
</script>

<template>
  <nav class="lab-navigation" aria-label="Лабораторные работы">
    <RouterLink v-for="link in links" :key="link.to" :to="link.to">
      {{ link.label }}
    </RouterLink>
  </nav>
</template>
