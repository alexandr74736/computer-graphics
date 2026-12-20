import * as THREE from 'three';
import { BOXES, CYLINDERS, PLAYER } from '../config/world';

export function createWorld() {
  const scene = new THREE.Scene();
  scene.name = 'warehouse';
  scene.fog = new THREE.Fog(0xc7dae0, 100, 290);
  const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 400);
  camera.name = 'firstViewCamera';
  camera.position.set(0, PLAYER.height, 0);
  camera.lookAt(0, PLAYER.height, 10);
  scene.add(camera);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshPhongMaterial({ color: 0x9baeb1, shininess: 8 }),
  );
  floor.name = 'floorPlane';
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const grid = new THREE.GridHelper(200, 20, 0x688088, 0x8b9fa6);
  grid.position.y = 0.03;
  scene.add(grid);

  const obstacles: THREE.Mesh[] = [];
  function add(name: string, geometry: THREE.BufferGeometry, height: number, x: number, z: number, color: number) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ color, shininess: 25 }));
    mesh.name = name;
    mesh.position.set(x, height / 2, z);
    scene.add(mesh);
    obstacles.push(mesh);
  }
  BOXES.forEach(({ name, size: [w, h, d], x, z, color }) => add(name, new THREE.BoxGeometry(w, h, d), h, x, z, color));
  CYLINDERS.forEach(({ name, radius, height, x, z, color }) => add(name,
    new THREE.CylinderGeometry(radius, radius, height, 24), height, x, z, color));

  const target = new THREE.Mesh(new THREE.OctahedronGeometry(3),
    new THREE.MeshPhongMaterial({ color: 0x64f5c2, emissive: 0x147359, shininess: 80 }));
  target.name = 'target';
  target.position.set(0, 34, 60);
  scene.add(target);
  const beacon = new THREE.PointLight(0x5bffcf, 600, 35);
  beacon.position.set(0, 36, 60);
  scene.add(beacon);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(80, 140, 100);
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.75));
  for (const [color, x, z] of [[0xffcc9a, -70, 70], [0xa8cfff, 65, -60]]) {
    const light = new THREE.PointLight(color, 2500);
    light.position.set(x!, 45, z!);
    scene.add(light);
  }
  scene.updateMatrixWorld(true);
  const bounds = obstacles.map((mesh) => new THREE.Box3().setFromObject(mesh));
  return { scene, camera, background: 0xc7dae0, obstacles, bounds, floor, target,
    surfaces: [floor, ...obstacles] };
}

export type ExplorationWorld = ReturnType<typeof createWorld>;
