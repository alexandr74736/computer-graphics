import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Ref } from 'vue';
import { Vector3 } from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { createThreeRuntime, disposeScene } from '@/shared/lib/three';
import { PLAYER } from '../config/world';
import { createWorld } from '../lib/create-world';
import { createPlayer, jump, movementAxes, stepPlayer, targetInReach } from './physics';

export function useExploration(canvas: Ref<HTMLCanvasElement | null>, collisions: boolean) {
  const locked = ref(false);
  const won = ref(false);
  const error = ref('');
  const pointerError = ref('');
  const canInteract = ref(false);
  const coordinates = ref('X: 0 · Y: 20 · Z: 0');
  let controls: PointerLockControls | undefined;
  let restart = () => {};
  let cleanup = () => {};

  onMounted(() => {
    const element = canvas.value;
    if (!element) return;
    const world = createWorld();
    const player = createPlayer();
    const keys = new Set<string>();
    const direction = new Vector3();
    const before = new Vector3();
    const displacement = new Vector3();
    let previousTime = 0;
    let accumulator = 0;
    let lastHud = -1;
    let jumpRequested = false;
    let disposed = false;
    let runtime: ReturnType<typeof createThreeRuntime> | undefined;

    function clearInput() {
      keys.clear();
      jumpRequested = false;
      accumulator = 0;
    }
    function onLock() {
      if (disposed) return;
      locked.value = true;
      pointerError.value = '';
      clearInput();
    }
    function onUnlock() {
      locked.value = false;
      clearInput();
    }
    function pause() {
      clearInput();
      if (controls?.isLocked) controls.unlock();
    }
    function visibility() {
      if (document.hidden) pause();
    }
    function onPointerError() {
      pointerError.value = 'Браузер не разрешил захват мыши. Нажмите «Продолжить» ещё раз.';
    }
    function keydown(event: KeyboardEvent) {
      if (!controls?.isLocked || won.value) return;
      if (event.code === 'Escape') { pause(); return; }
      if (!['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyE'].includes(event.code)) return;
      event.preventDefault();
      keys.add(event.code);
      if (event.code === 'Space' && !event.repeat) jumpRequested = true;
      if (event.code === 'KeyE' && !event.repeat && collisions
        && targetInReach(player.position, controls.getDirection(direction), world.target, world.obstacles)) {
        won.value = true;
        canInteract.value = false;
        pause();
      }
    }
    function keyup(event: KeyboardEvent) {
      keys.delete(event.code);
    }

    restart = () => {
      pause();
      const fresh = createPlayer();
      player.position.copy(fresh.position);
      player.velocityY = 0;
      player.grounded = true;
      world.camera.position.copy(player.position);
      world.camera.lookAt(0, PLAYER.height, 10);
      won.value = false;
      canInteract.value = false;
      coordinates.value = 'X: 0 · Y: 20 · Z: 0';
    };

    cleanup = () => {
      if (disposed) return;
      disposed = true;
      pause();
      controls?.removeEventListener('lock', onLock);
      controls?.removeEventListener('unlock', onUnlock);
      controls?.dispose();
      controls = undefined;
      locked.value = false;
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('pointerlockerror', onPointerError);
      element.removeEventListener('click', start);
      if (runtime) runtime.dispose();
      else disposeScene(world.scene);
    };

    try {
      controls = new PointerLockControls(world.camera, element);
      controls.minPolarAngle = 0.03;
      controls.maxPolarAngle = Math.PI - 0.03;
      controls.addEventListener('lock', onLock);
      controls.addEventListener('unlock', onUnlock);
      runtime = createThreeRuntime(element, { ...world, update(time) {
        const delta = Math.min(Math.max(time - previousTime, 0), 0.1);
        previousTime = time;
        if (!controls?.isLocked || won.value) return;
        accumulator += delta;
        const axes = movementAxes(keys.has('KeyW'), keys.has('KeyS'), keys.has('KeyA'), keys.has('KeyD'));
        world.camera.updateMatrix();
        while (accumulator >= PLAYER.step) {
          if (jumpRequested) { jump(player); jumpRequested = false; }
          before.copy(player.position);
          world.camera.position.copy(before);
          controls.moveForward(axes.y * PLAYER.speed * PLAYER.step);
          controls.moveRight(axes.x * PLAYER.speed * PLAYER.step);
          displacement.copy(world.camera.position).sub(before);
          stepPlayer(player, displacement, PLAYER.step, world.bounds, world.surfaces, collisions);
          world.camera.position.copy(player.position);
          accumulator -= PLAYER.step;
        }
        canInteract.value = collisions && targetInReach(player.position, controls.getDirection(direction), world.target, world.obstacles);
        if (time - lastHud > 0.1) {
          const { x, y, z } = player.position;
          coordinates.value = `X: ${x.toFixed(1)} · Y: ${y.toFixed(1)} · Z: ${z.toFixed(1)}`;
          lastHud = time;
        }
      } });
      window.addEventListener('keydown', keydown);
      window.addEventListener('keyup', keyup);
      window.addEventListener('blur', pause);
      document.addEventListener('visibilitychange', visibility);
      document.addEventListener('pointerlockerror', onPointerError);
      element.addEventListener('click', start);
    } catch {
      cleanup();
      error.value = 'Не удалось запустить 3D-сцену. Нужны WebGL 2 и аппаратное ускорение.';
    }
  });

  function start() {
    if (!controls || error.value || won.value || controls.isLocked) return;
    pointerError.value = '';
    try { controls.lock(); }
    catch { pointerError.value = 'Захват мыши недоступен в этом браузере.'; }
  }

  onBeforeUnmount(() => cleanup());
  return { locked, won, error, pointerError, canInteract, coordinates, start, restart: () => restart() };
}
