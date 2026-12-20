import * as THREE from 'three';
import type { ThreeSceneDefinition } from '@/shared/lib/three';
import { PLANET_SETTINGS as settings } from '../config/scene';

export function createPlanetsScene(): ThreeSceneDefinition {
  const scene = new THREE.Scene();
  scene.name = 'scene';
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
  camera.name = 'camera';
  camera.position.set(35, 45, 55);
  camera.lookAt(0, 0, 0);
  scene.add(camera);

  const pointLight = new THREE.PointLight(0xffffff, 800);
  pointLight.name = 'pointLight';
  scene.add(pointLight);
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  ambientLight.name = 'ambientLight';
  scene.add(ambientLight);

  // Небольшое число сегментов позволяет видеть собственное вращение сфер.
  const sphereGeometry = new THREE.SphereGeometry(1, 12, 8);
  const solarSystem = new THREE.Object3D();
  solarSystem.name = 'solarSystem';
  scene.add(solarSystem);

  const sunMesh = new THREE.Mesh(sphereGeometry, new THREE.MeshPhongMaterial({
    color: 0xffbd3d, emissive: 0xffb326, emissiveIntensity: 1, flatShading: true,
  }));
  sunMesh.name = 'sunMesh';
  sunMesh.scale.setScalar(settings.sunRadius);
  solarSystem.add(sunMesh);

  const earthOrbit = new THREE.Object3D();
  earthOrbit.name = 'earthOrbit';
  earthOrbit.position.x = settings.earthDistance;
  solarSystem.add(earthOrbit);

  const earthMesh = new THREE.Mesh(sphereGeometry, new THREE.MeshPhongMaterial({
    color: 0x458fe6, emissive: 0x10233d, flatShading: true,
  }));
  earthMesh.name = 'earthMesh';
  earthMesh.scale.setScalar(settings.earthRadius);
  earthOrbit.add(earthMesh);

  const moonMesh = new THREE.Mesh(sphereGeometry, new THREE.MeshPhongMaterial({
    color: 0xb5bfce, emissive: 0x12151b, flatShading: true,
  }));
  moonMesh.name = 'moonMesh';
  moonMesh.position.x = settings.moonDistance;
  moonMesh.scale.setScalar(settings.moonRadius);
  earthOrbit.add(moonMesh);

  // Собственная ветка под корнем: родительское вращение Y не наклонит орбиту XY.
  const newPlanetOrbit = new THREE.Object3D();
  newPlanetOrbit.name = 'newPlanetOrbit';
  scene.add(newPlanetOrbit);
  const newPlanetSystem = new THREE.Object3D();
  newPlanetSystem.name = 'newPlanetSystem';
  newPlanetSystem.position.x = settings.newPlanetDistance;
  newPlanetOrbit.add(newPlanetSystem);

  const newPlanetMesh = new THREE.Mesh(sphereGeometry, new THREE.MeshPhongMaterial({
    color: 0xd97b62, emissive: 0x28150f, flatShading: true,
  }));
  newPlanetMesh.name = 'newPlanetMesh';
  newPlanetMesh.scale.setScalar(settings.newPlanetRadius);
  newPlanetSystem.add(newPlanetMesh);

  const ringRadius = settings.newPlanetRadius + settings.ringGap + settings.ringTubeRadius;
  const ringMesh = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius, settings.ringTubeRadius, 12, 96),
    new THREE.MeshPhongMaterial({ color: 0xe6c49c, emissive: 0x211a12 }),
  );
  ringMesh.name = 'ringMesh';
  ringMesh.rotation.x = THREE.MathUtils.degToRad(settings.ringTiltDegrees);
  newPlanetSystem.add(ringMesh);

  return {
    scene,
    camera,
    background: 0x101b2a,
    update(time) {
      solarSystem.rotation.y = settings.speeds.solarSystem * time;
      sunMesh.rotation.y = settings.speeds.sun * time;
      earthOrbit.rotation.y = settings.speeds.earthOrbit * time;
      earthMesh.rotation.y = settings.speeds.earth * time;
      moonMesh.rotation.y = settings.speeds.moon * time;
      newPlanetOrbit.rotation.z = settings.speeds.newPlanetOrbit * time;
      newPlanetMesh.rotation.y = settings.speeds.newPlanet * time;
    },
  };
}
