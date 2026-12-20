import { onMounted, onUnmounted, ref } from 'vue';
import type { Ref } from 'vue';
import { createThreeRuntime } from './create-three-runtime';
import type { ThreeSceneDefinition } from './types';

export function useThreeScene(
  canvas: Ref<HTMLCanvasElement | null>,
  createScene: () => ThreeSceneDefinition,
) {
  const error = ref(false);
  let runtime: ReturnType<typeof createThreeRuntime> | undefined;

  onMounted(() => {
    if (!canvas.value) {
      error.value = true;
      return;
    }

    try {
      runtime = createThreeRuntime(canvas.value, createScene());
    } catch {
      error.value = true;
    }
  });

  onUnmounted(() => runtime?.dispose());

  return { error };
}
