import * as THREE from 'three';
import type { ThreeSceneDefinition } from '@/shared/lib/three';
import { STATIC_BOXES } from '../config/scene';

export function createStaticScene(): ThreeSceneDefinition {
  const scene = new THREE.Scene();
  scene.name = 'scene';
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 600);
  camera.name = 'camera';
  camera.position.set(0, 50, 220);
  camera.lookAt(0, 10, 0);
  scene.add(camera);

  const floorPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshPhongMaterial({ color: 0xc0c7c6, shininess: 8 }),
  );
  floorPlane.name = 'floorPlane';
  floorPlane.rotation.x = -Math.PI / 2;
  scene.add(floorPlane);

  STATIC_BOXES.forEach(({ name, size, x, z, color }) => {
    const [width, height, depth] = size;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshPhongMaterial({ color, shininess: 35 }),
    );
    box.name = name;
    box.position.set(x, height / 2, z);
    scene.add(box);
  });

  const directionalLight = new THREE.DirectionalLight(0xffffff, 2.4);
  directionalLight.name = 'directionalLight';
  directionalLight.position.set(80, 140, 100);
  scene.add(directionalLight);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  ambientLight.name = 'ambientLight';
  scene.add(ambientLight);

  const warmLight = new THREE.PointLight(0xffcc9a, 2500);
  warmLight.name = 'warmLight';
  warmLight.position.set(-70, 45, 70);
  scene.add(warmLight);

  const coolLight = new THREE.PointLight(0xa8cfff, 2000);
  coolLight.name = 'coolLight';
  coolLight.position.set(65, 35, -60);
  scene.add(coolLight);

  return { scene, camera, background: 0xcccccc };
}
