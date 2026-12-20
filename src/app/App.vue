<script setup lang="ts">
import { computed } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { LabNavigation } from '@/widgets/lab-navigation';

const route = useRoute();
const fullscreen = computed(() => route.meta.fullscreen === true);
</script>

<template>
  <div class="app-shell">
    <header v-if="!fullscreen" class="app-header">
      <p class="app-label">Компьютерная графика · Лабораторные работы</p>
      <LabNavigation />
    </header>

    <main id="main-content" class="main-content" :class="{ 'main-content--fullscreen': fullscreen }">
      <RouterView />
    </main>
  </div>
</template>
