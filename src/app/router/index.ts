import { createRouter, createWebHistory } from 'vue-router';
import { routePaths } from '@/shared/config/routes';

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: routePaths.home,
      component: () => import('@/pages/home').then((page) => page.HomePage),
      meta: { title: 'Главная' },
    },
    {
      path: routePaths.snake,
      component: () => import('@/pages/snake').then((page) => page.SnakePage),
      meta: { title: 'Змейка' },
    },
    {
      path: routePaths.cubes,
      component: () => import('@/pages/cubes').then((page) => page.CubesPage),
      meta: { title: 'Три куба', fullscreen: true },
    },
    {
      path: routePaths.planets,
      component: () => import('@/pages/planets').then((page) => page.PlanetsPage),
      meta: { title: 'Планеты' },
    },
    {
      path: routePaths.scene,
      component: () => import('@/pages/scene').then((page) => page.ScenePage),
      meta: { title: 'Трёхмерная сцена' },
    },
    {
      path: routePaths.navigation,
      component: () => import('@/pages/navigation').then((page) => page.NavigationPage),
      meta: { title: 'Навигация от первого лица', fullscreen: true },
    },
    {
      path: routePaths.obstacles,
      component: () => import('@/pages/obstacles').then((page) => page.ObstaclesPage),
      meta: { title: 'Обработка препятствий', fullscreen: true },
    },
    { path: '/:pathMatch(.*)*', redirect: routePaths.home },
  ],
});

router.afterEach((to) => {
  document.title = `${String(to.meta.title ?? 'Главная')} — Компьютерная графика`;
});
