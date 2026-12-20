import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const result = await build({ configFile: false, logLevel: 'silent', build: {
  write: false, minify: false, lib: { entry: fileURLToPath(new URL('./exploration.ts', import.meta.url)), formats: ['es'] },
} });
const chunk = (Array.isArray(result) ? result[0] : result).output.find((item) => item.type === 'chunk' && item.isEntry);
const { createWorld, PLAYER, createPlayer, jump, movementAxes, playerBox, isOnTheFloor, stepPlayer,
  targetInReach, Box3, Vector3, Mesh, BoxGeometry, MeshBasicMaterial } = await import(`data:text/javascript;base64,${Buffer.from(chunk.code).toString('base64')}`);

function close(actual, expected, tolerance = 1e-7) { assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`); }
function advance(player, world, seconds, velocity = new Vector3(), collisions = true) {
  for (let i = 0; i < Math.round(seconds / PLAYER.step); i++) {
    stepPlayer(player, velocity.clone().multiplyScalar(PLAYER.step), PLAYER.step, world.bounds, world.surfaces, collisions);
  }
}

test('склад содержит 17 препятствий двух типов, цель, пол и свободную точку старта', () => {
  const world = createWorld();
  assert.equal(world.obstacles.length, 17);
  assert.deepEqual(new Set(world.obstacles.map((m) => m.geometry.type)), new Set(['BoxGeometry', 'CylinderGeometry']));
  assert.ok(world.bounds.some((b) => b.max.y < PLAYER.height));
  assert.ok(world.bounds.some((b) => b.max.y > PLAYER.height));
  assert.ok(world.bounds.every((b) => !b.intersectsBox(playerBox(world.camera.position))));
  assert.equal(world.floor.geometry.parameters.width, 200);
  assert.equal(world.camera.name, 'firstViewCamera');
  assert.deepEqual(world.camera.position.toArray(), [0, 20, 0]);
  close(world.camera.getWorldDirection(new Vector3()).z, 1);
  assert.ok(!world.obstacles.includes(world.target));
});

test('все 16 сочетаний WASD сохраняют скорость, противоположные клавиши взаимно гасятся', () => {
  for (let bits = 0; bits < 16; bits++) {
    const keys = [0, 1, 2, 3].map((n) => Boolean(bits & (1 << n)));
    const axes = movementAxes(...keys);
    const moving = (keys[0] !== keys[1]) || (keys[2] !== keys[3]);
    close(axes.length(), moving ? 1 : 0);
  }
  close(movementAxes(true, false, false, true).x, Math.SQRT1_2);
});

test('прыжок следует баллистике, повтор в воздухе запрещён, высота после приземления точная', () => {
  const world = createWorld();
  const player = createPlayer();
  assert.ok(jump(player));
  advance(player, world, 0.25);
  close(player.position.y, 20 + 43 * 0.25 - 60 * 0.25 ** 2 / 2);
  assert.equal(jump(player), false);
  advance(player, world, 2);
  close(player.position.y, 20);
  assert.equal(player.grounded, true);
  assert.equal(player.velocityY, 0);
  assert.ok(jump(player));
});

test('баллистика не зависит от разбиения времени до столкновения', () => {
  const world = createWorld();
  const a = createPlayer(), b = createPlayer();
  jump(a); jump(b);
  for (let i = 0; i < 30; i++) stepPlayer(a, new Vector3(), 1 / 60, [], [], false);
  advance(b, world, 0.5, new Vector3(), false);
  close(a.position.y, b.position.y);
  close(a.velocityY, b.velocityY);
});

test('ЛР №3 пропускает камеру через ступени и возвращает на уровень пола', () => {
  const world = createWorld(), player = createPlayer();
  advance(player, world, 2, new Vector3(0, 0, 32), false);
  close(player.position.z, 64);
  close(player.position.y, 20);
});

test('AABB останавливает движение перед ступенью без проникновения', () => {
  const world = createWorld(), player = createPlayer();
  advance(player, world, 2, new Vector3(0, 0, 32));
  assert.ok(player.position.z <= 20 - PLAYER.radius);
  assert.ok(player.position.z > 17);
  assert.ok(world.bounds.every((b) => !b.intersectsBox(playerBox(player.position))));
});

test('блокировка одной оси сохраняет скольжение вдоль стены', () => {
  const world = createWorld(), player = createPlayer();
  player.position.set(93, 20, 0);
  advance(player, world, 0.5, new Vector3(20, 0, 20));
  assert.ok(player.position.x < 93.5);
  close(player.position.z, 10);
});

test('край пола ограничивает перемещение даже в свободном режиме', () => {
  const world = createWorld(), player = createPlayer();
  advance(player, world, 10, new Vector3(32, 0, 0), false);
  close(player.position.x, 97.5);
  close(player.position.y, 20);
});

test('Raycaster приземляет на верх платформы и сообщает высоту опоры', () => {
  const world = createWorld(), player = createPlayer();
  player.position.set(0, 75, 60);
  player.grounded = false;
  advance(player, world, 2);
  close(player.position.y, 44);
  assert.deepEqual(isOnTheFloor(player.position, world.surfaces, true), { grounded: true, height: 24 });
  assert.equal(player.grounded, true);
});

test('после схода с платформы камера падает и приземляется на пол', () => {
  const world = createWorld(), player = createPlayer();
  player.position.set(0, 44, 60);
  advance(player, world, 1, new Vector3(32, 0, 0));
  assert.ok(player.position.y < 44);
  advance(player, world, 2);
  close(player.position.y, 20);
  assert.equal(player.grounded, true);
});

test('сход с каждой стороны прямоугольных платформ не застревает и не внедряет тело в AABB', () => {
  const world = createWorld();
  for (const [index, object] of world.obstacles.entries()) {
    if (object.geometry.type !== 'BoxGeometry' || object.name.startsWith('wall')) continue;
    const box = world.bounds[index];
    for (const [axis, sign] of [['x', -1], ['x', 1], ['z', -1], ['z', 1]]) {
      const player = createPlayer();
      box.getCenter(player.position);
      player.position.y = box.max.y + PLAYER.height;
      player.position[axis] = (sign < 0 ? box.min[axis] : box.max[axis]) - sign * 0.1;
      // A taller adjacent step blocks this edge before a player can stand here.
      if (world.bounds.some((b) => b.intersectsBox(playerBox(player.position)))) continue;
      const start = player.position[axis];
      const displacement = new Vector3();
      displacement[axis] = sign * PLAYER.speed * PLAYER.step;
      for (let i = 0; i < 60; i++) {
        stepPlayer(player, displacement, PLAYER.step, world.bounds, world.surfaces, true);
        assert.ok(world.bounds.every((b) => !b.intersectsBox(playerBox(player.position))), object.name);
      }
      assert.ok(sign * (player.position[axis] - start) > PLAYER.radius + 1, object.name);
      assert.ok(player.position.y < box.max.y + PLAYER.height, object.name);
    }
  }
});

test('сход с цилиндров по восьми направлениям согласован с консервативным AABB тела', () => {
  const world = createWorld();
  for (const [index, object] of world.obstacles.entries()) {
    if (object.geometry.type !== 'CylinderGeometry') continue;
    const box = world.bounds[index];
    const center = box.getCenter(new Vector3());
    for (let angle = 0; angle < 8; angle++) {
      const direction = new Vector3(Math.cos(angle * Math.PI / 4), 0, Math.sin(angle * Math.PI / 4));
      const player = createPlayer();
      player.position.copy(center).addScaledVector(direction, object.geometry.parameters.radiusTop - 0.1);
      player.position.y = box.max.y + PLAYER.height;
      const start = player.position.clone();
      for (let i = 0; i < 60; i++) {
        stepPlayer(player, direction.clone().multiplyScalar(PLAYER.speed * PLAYER.step), PLAYER.step, world.bounds, world.surfaces, true);
        assert.ok(world.bounds.every((b) => !b.intersectsBox(playerBox(player.position))), `${object.name}, ${angle}`);
      }
      assert.ok(player.position.clone().sub(start).dot(direction) > PLAYER.radius + 1);
      assert.ok(player.position.y < box.max.y + PLAYER.height);
    }
  }
});

test('прыжок и движение позволяют пройти все ступени до цели', () => {
  const world = createWorld(), player = createPlayer();
  player.position.z = 14;
  for (const [z, y] of [[25, 26], [35, 32], [45, 38], [60, 44]]) {
    assert.ok(jump(player));
    for (let i = 0; i < 240; i++) {
      const dz = Math.min(PLAYER.speed * PLAYER.step, Math.max(0, z - player.position.z));
      stepPlayer(player, new Vector3(0, 0, dz), PLAYER.step, world.bounds, world.surfaces, true);
    }
    close(player.position.z, z);
    close(player.position.y, y);
    assert.equal(player.grounded, true);
  }
  assert.ok(targetInReach(player.position, world.target.position.clone().sub(player.position), world.target, world.obstacles));
});

test('E требует направления на цель и расстояния не больше 12', () => {
  const world = createWorld();
  const near = new Vector3(0, 44, 60);
  assert.ok(targetInReach(near, new Vector3(0, -1, 0), world.target, world.obstacles));
  assert.equal(targetInReach(near, new Vector3(0, 1, 0), world.target, world.obstacles), false);
  assert.equal(targetInReach(new Vector3(0, 20, 0), world.target.position.clone().sub(new Vector3(0, 20, 0)), world.target, world.obstacles), false);
});

test('цель за препятствием недоступна для взаимодействия', () => {
  const world = createWorld();
  const wall = new Mesh(new BoxGeometry(10, 1, 10), new MeshBasicMaterial());
  wall.position.set(0, 39, 60);
  wall.updateMatrixWorld(true);
  assert.equal(targetInReach(new Vector3(0, 44, 60), new Vector3(0, -1, 0), world.target, [wall]), false);
  wall.geometry.dispose(); wall.material.dispose();
});

test('столкновение головой с нижней гранью останавливает подъём', () => {
  const player = createPlayer();
  const roof = new Box3(new Vector3(-10, 22, -10), new Vector3(10, 25, 10));
  jump(player);
  for (let i = 0; i < 6; i++) stepPlayer(player, new Vector3(), PLAYER.step, [roof], [], true);
  assert.ok(player.position.y < 22);
  assert.ok(player.velocityY <= 0);
});
