import { ACESFilmicToneMapping, WebGLRenderer } from 'three';
import { disposeScene } from './dispose-scene';
import type { ThreeSceneDefinition } from './types';

export function createThreeRuntime(canvas: HTMLCanvasElement, definition: ThreeSceneDefinition) {
  let renderer: WebGLRenderer | undefined;
  let observer: ResizeObserver | undefined;
  let frameId: number | undefined;
  let startTime: number | undefined;
  let disposed = false;

  function resize() {
    if (disposed || !renderer) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    definition.camera.aspect = width / height;
    definition.resize?.(width / height);
    definition.camera.updateProjectionMatrix();
    renderer.render(definition.scene, definition.camera);
  }

  function animate(timestamp: number) {
    if (disposed || !renderer) return;
    startTime ??= timestamp;
    definition.update?.((timestamp - startTime) * 0.001);
    renderer.render(definition.scene, definition.camera);
    frameId = window.requestAnimationFrame(animate);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    observer?.disconnect();
    window.removeEventListener('resize', resize);
    disposeScene(definition.scene);
    if (renderer) {
      renderer.dispose();
      renderer.forceContextLoss();
    }
  }

  try {
    renderer = new WebGLRenderer({ canvas, antialias: true });
    renderer.setClearColor(definition.background, 1);
    renderer.toneMapping = ACESFilmicToneMapping;
    resize();
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    if (definition.update) frameId = window.requestAnimationFrame(animate);
  } catch (error) {
    dispose();
    throw error;
  }

  return { dispose };
}
