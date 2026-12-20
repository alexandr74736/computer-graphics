import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const result = await build({
  configFile: false,
  logLevel: 'silent',
  build: {
    write: false,
    minify: false,
    lib: {
      entry: fileURLToPath(new URL('./three-scenes.ts', import.meta.url)),
      formats: ['es'],
    },
  },
});
const output = (Array.isArray(result) ? result[0] : result).output;
const chunk = output.find((item) => item.type === 'chunk' && item.isEntry);
const {
  createCubesScene, createPlanetsScene, createStaticScene,
  disposeScene, Box3, Quaternion, Vector3,
} = await import(`data:text/javascript;base64,${Buffer.from(chunk.code).toString('base64')}`);

function close(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < 1e-8, message ?? `${actual} ≠ ${expected}`);
}

function assertVisible(definition) {
  definition.scene.updateMatrixWorld(true);
  definition.camera.updateProjectionMatrix();
  definition.scene.traverse((object) => {
    if (!object.isMesh) return;
    const bounds = new Box3().setFromObject(object);
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const point = new Vector3(x, y, z).project(definition.camera);
          assert.ok(Math.abs(point.x) <= 1 && Math.abs(point.y) <= 1
            && point.z >= -1 && point.z <= 1, `${object.name} выходит за объём наблюдения`);
        }
      }
    }
  });
}

test('кубы используют общую геометрию, разные материалы и три оси вращения', () => {
  const definition = createCubesScene();
  const x = definition.scene.getObjectByName('cubeX');
  const y = definition.scene.getObjectByName('cubeY');
  const z = definition.scene.getObjectByName('cubeZ');
  assert.equal(x.geometry, y.geometry);
  assert.equal(y.geometry, z.geometry);
  assert.notEqual(x.material, y.material);
  assert.notEqual(y.material, z.material);
  definition.update(2);
  assert.deepEqual([x.rotation.x, x.rotation.y, x.rotation.z], [2, 0, 0]);
  assert.deepEqual([y.rotation.x, y.rotation.y, y.rotation.z], [0, 2, 0]);
  assert.deepEqual([z.rotation.x, z.rotation.y, z.rotation.z], [0, 0, 2]);
  disposeScene(definition.scene);
});

test('кадр включает все кубы при вращении на широком и узком экране', () => {
  const definition = createCubesScene();
  for (const aspect of [0.35, 1, 16 / 9, 3]) {
    definition.camera.aspect = aspect;
    definition.resize(aspect);
    for (let step = 0; step < 16; step += 1) {
      definition.update(step * Math.PI / 8);
      assertVisible(definition);
    }
  }
  disposeScene(definition.scene);
});

test('масштаб Солнца не наследуется Землёй и Луной', () => {
  const definition = createPlanetsScene();
  const earth = definition.scene.getObjectByName('earthMesh');
  const moon = definition.scene.getObjectByName('moonMesh');
  const sun = definition.scene.getObjectByName('sunMesh');
  for (const time of [0, 1, 3, 7]) {
    definition.update(time);
    definition.scene.updateMatrixWorld(true);
    close(earth.getWorldScale(new Vector3()).x, 1);
    close(moon.getWorldScale(new Vector3()).x, 0.5);
    const earthPosition = earth.getWorldPosition(new Vector3());
    close(earthPosition.distanceTo(sun.getWorldPosition(new Vector3())), 10);
    close(earthPosition.distanceTo(moon.getWorldPosition(new Vector3())), 2);
  }
  disposeScene(definition.scene);
});

test('новая планета остаётся в XY, а кольцо сохраняет мировой наклон 30° за полный оборот', () => {
  const definition = createPlanetsScene();
  const planet = definition.scene.getObjectByName('newPlanetMesh');
  const ring = definition.scene.getObjectByName('ringMesh');
  const orbit = definition.scene.getObjectByName('newPlanetOrbit');
  assert.equal(orbit.parent, definition.scene);
  assert.equal(ring.parent, planet.parent);
  assert.equal(ring.geometry.type, 'TorusGeometry');
  close(ring.geometry.parameters.radius - ring.geometry.parameters.tube - planet.scale.x, 3);
  for (let step = 0; step <= 64; step += 1) {
    definition.update(step * (Math.PI * 2 / 0.4) / 64);
    definition.scene.updateMatrixWorld(true);
    const position = planet.getWorldPosition(new Vector3());
    close(position.z, 0);
    close(position.length(), 22);
    const normal = new Vector3(0, 0, 1).applyQuaternion(ring.getWorldQuaternion(new Quaternion()));
    close(Math.acos(normal.z) * 180 / Math.PI, 30);
    assertVisible(definition);
  }
  disposeScene(definition.scene);
});

test('статическая сцена имеет заданную камеру, пол и блоки без пересечений', () => {
  const definition = createStaticScene();
  assert.equal(definition.update, undefined);
  assert.deepEqual(definition.camera.position.toArray(), [0, 50, 220]);
  const expectedDirection = new Vector3(0, -40, -220).normalize();
  close(definition.camera.getWorldDirection(new Vector3()).distanceTo(expectedDirection), 0);
  const floor = definition.scene.getObjectByName('floorPlane');
  assert.equal(floor.geometry.parameters.width, 200);
  assert.equal(floor.geometry.parameters.height, 200);
  const normal = new Vector3(0, 0, 1).applyQuaternion(floor.quaternion);
  close(normal.y, 1);
  const main = definition.scene.getObjectByName('mainBox');
  assert.deepEqual([main.geometry.parameters.width, main.geometry.parameters.height,
    main.geometry.parameters.depth], [15, 20, 15]);
  definition.scene.updateMatrixWorld(true);
  const boxes = definition.scene.children.filter((object) => object.isMesh && object !== floor);
  assert.equal(boxes.length, 5);
  const bounds = boxes.map((box) => new Box3().setFromObject(box));
  for (let index = 0; index < bounds.length; index += 1) {
    const box = bounds[index];
    close(box.min.y, 0);
    assert.ok(box.min.x >= -100 && box.max.x <= 100 && box.min.z >= -100 && box.max.z <= 100);
    for (const other of bounds.slice(index + 1)) assert.ok(!box.intersectsBox(other));
  }
  assert.equal(definition.scene.children.filter((object) => object.isDirectionalLight).length, 1);
  assert.equal(definition.scene.children.filter((object) => object.isAmbientLight).length, 1);
  assert.equal(definition.scene.children.filter((object) => object.isPointLight).length, 2);
  definition.camera.aspect = 1.6;
  assertVisible(definition);
  disposeScene(definition.scene);
});

test('общая геометрия освобождается однократно, каждый материал — отдельно', () => {
  const definition = createCubesScene();
  const cubes = definition.scene.children.filter((object) => object.isMesh);
  let geometryDisposals = 0;
  let materialDisposals = 0;
  cubes[0].geometry.addEventListener('dispose', () => { geometryDisposals += 1; });
  cubes.forEach((cube) => cube.material.addEventListener('dispose', () => { materialDisposals += 1; }));
  disposeScene(definition.scene);
  assert.equal(geometryDisposals, 1);
  assert.equal(materialDisposals, 3);
  assert.equal(definition.scene.children.length, 0);
});
