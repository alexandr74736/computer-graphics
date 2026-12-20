import { Box3, Raycaster, Vector2, Vector3 } from 'three';
import type { Object3D } from 'three';
import { PLAYER } from '../config/world';

const EPSILON = 1e-6;
const down = new Vector3(0, -1, 0);

export interface PlayerState {
  position: Vector3;
  velocityY: number;
  grounded: boolean;
}

export function movementAxes(forward: boolean, backward: boolean, left: boolean, right: boolean) {
  const axes = new Vector2(Number(right) - Number(left), Number(forward) - Number(backward));
  return axes.lengthSq() > 0 ? axes.normalize() : axes;
}

export function createPlayer(): PlayerState {
  return { position: new Vector3(0, PLAYER.height, 0), velocityY: 0, grounded: true };
}

export function jump(player: PlayerState) {
  if (!player.grounded) return false;
  player.velocityY = PLAYER.jumpSpeed;
  player.grounded = false;
  return true;
}

export function playerBox(position: Vector3) {
  return new Box3(
    new Vector3(position.x - PLAYER.radius, position.y - PLAYER.height + EPSILON, position.z - PLAYER.radius),
    new Vector3(position.x + PLAYER.radius, position.y - EPSILON, position.z + PLAYER.radius),
  );
}

// Return both the support status and its height; Lab 4 uses real ray hits.
export function isOnTheFloor(position: Vector3, surfaces: Object3D[], collisions: boolean) {
  if (!collisions) return { grounded: position.y <= PLAYER.height + EPSILON, height: 0 };
  const ray = new Raycaster(position, down, 0, PLAYER.height + EPSILON);
  const hit = ray.intersectObjects(surfaces, false)[0];
  return { grounded: hit !== undefined, height: hit?.point.y ?? 0 };
}

export function stepPlayer(player: PlayerState, displacement: Vector3, delta: number,
  bounds: Box3[], surfaces: Object3D[], collisions: boolean) {
  const position = player.position;
  const limit = PLAYER.floorHalfSize - PLAYER.radius;
  // Split axes to retain movement along a wall when the other axis is blocked.
  for (const axis of ['x', 'z'] as const) {
    const previous = position[axis];
    position[axis] = Math.max(-limit, Math.min(limit, position[axis] + displacement[axis]));
    if (collisions && bounds.some((box) => playerBox(position).intersectsBox(box))) position[axis] = previous;
  }
  const previousY = position.y;
  const nextY = previousY + player.velocityY * delta + PLAYER.gravity * delta * delta / 2;
  player.velocityY += PLAYER.gravity * delta;
  player.grounded = false;

  if (collisions && nextY > previousY) {
    for (const box of bounds) {
      if (position.x + PLAYER.radius > box.min.x && position.x - PLAYER.radius < box.max.x
        && position.z + PLAYER.radius > box.min.z && position.z - PLAYER.radius < box.max.z
        && previousY <= box.min.y && nextY >= box.min.y) {
        position.y = box.min.y - EPSILON;
        player.velocityY = 0;
        return;
      }
    }
  }

  if (nextY <= previousY) {
    // Extend the downward ray over the entire fall in this step, avoiding
    // tunnelling through a surface between two sampled positions.
    const origin = new Vector3(position.x, previousY, position.z);
    const support = isOnTheFloor(origin, surfaces, collisions);
    const ray = new Raycaster(origin, down, 0, PLAYER.height + previousY - nextY + EPSILON);
    const hit = collisions ? ray.intersectObjects(surfaces, false)[0] : undefined;
    let height = Math.max(0, support.grounded ? support.height : hit?.point.y ?? 0);
    // Keep the whole body above a platform until its footprint clears the edge.
    // This also keeps vertical support consistent with conservative cylinder AABBs.
    if (collisions) {
      for (const box of bounds) {
        if (position.x + PLAYER.radius >= box.min.x && position.x - PLAYER.radius <= box.max.x
          && position.z + PLAYER.radius >= box.min.z && position.z - PLAYER.radius <= box.max.z
          && previousY - PLAYER.height >= box.max.y - EPSILON
          && nextY - PLAYER.height <= box.max.y + EPSILON) height = Math.max(height, box.max.y);
      }
    }
    if (previousY - PLAYER.height >= height - EPSILON && nextY - PLAYER.height <= height + EPSILON) {
      position.y = height + PLAYER.height;
      player.velocityY = 0;
      player.grounded = true;
      return;
    }
  }
  position.y = Math.max(PLAYER.height, nextY);
  if (position.y === PLAYER.height) {
    player.velocityY = 0;
    player.grounded = true;
  }
}

export function targetInReach(position: Vector3, direction: Vector3, target: Object3D, obstacles: Object3D[]) {
  const ray = new Raycaster(position, direction.clone().normalize(), 0, PLAYER.reach);
  // A wall in front of the target must prevent interaction.
  return ray.intersectObjects([...obstacles, target], false)[0]?.object === target;
}
