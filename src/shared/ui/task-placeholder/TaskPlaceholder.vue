<script setup lang="ts">
defineProps<{
  label: string;
  title: string;
  description: string;
  requirements: readonly string[];
}>();
</script>

<template>
  <section class="page">
    <p class="eyebrow">{{ label }}</p>
    <h1>{{ title }}</h1>
    <p class="page-description">{{ description }}</p>

    <div class="placeholder-panel">
      <span class="status">В разработке</span>
      <h2>Что будет на этой странице</h2>
      <ul class="requirements">
        <li v-for="requirement in requirements" :key="requirement">
          {{ requirement }}
        </li>
      </ul>
    </div>
  </section>
</template>
