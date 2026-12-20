import type { PerspectiveCamera, Scene } from 'three';

export interface ThreeSceneDefinition {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  readonly background: number;
  readonly update?: (elapsedSeconds: number) => void;
  readonly resize?: (aspect: number) => void;
}
