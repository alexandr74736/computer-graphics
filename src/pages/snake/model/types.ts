export interface Cell {
  readonly x: number;
  readonly y: number;
}

export type Direction = 'up' | 'right' | 'down' | 'left';
export type GameStatus = 'ready' | 'running' | 'game-over' | 'won';
export type Collision = 'wall' | 'self' | null;

export interface GameState {
  readonly snake: readonly Cell[];
  readonly food: Cell | null;
  readonly direction: Direction;
  readonly turnQueue: readonly Direction[];
  readonly status: GameStatus;
  readonly collision: Collision;
}
