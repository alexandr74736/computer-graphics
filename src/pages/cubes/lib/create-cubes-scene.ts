import * as THREE from 'three';
import type { ThreeSceneDefinition } from '@/shared/lib/three';

export function createCubesScene(): ThreeSceneDefinition {
  const scene = new THREE.Scene();
  scene.name = 'scene';
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.name = 'camera';
  scene.add(camera);

  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const cubes = [
    { name: 'cubeX', color: 0x44aa88, x: 0 },
    { name: 'cubeY', color: 0x8844aa, x: -2 },
    { name: 'cubeZ', color: 0xaa8844, x: 2 },
  ].map(({ name, color, x }) => {
    const cube = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ color, shininess: 45 }));
    cube.name = name;
    cube.position.x = x;
    scene.add(cube);
    return cube;
  });

  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.name = 'directionalLight';
  light.position.set(-1, 2, 4);
  scene.add(light);
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  ambient.name = 'ambientLight';
  scene.add(ambient);

  return {
    scene,
    camera,
    background: 0x152131,
    update(time) {
      cubes[0]!.rotation.x = time;
      cubes[1]!.rotation.y = time;
      cubes[2]!.rotation.z = time;
    },
    resize(aspect) {
      const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // Запас включает крайние положения вершин вращающихся кубов.
      camera.position.z = Math.max(1.3 / tangent, 3.2 / (tangent * aspect)) + 1;
    },
  };
}
