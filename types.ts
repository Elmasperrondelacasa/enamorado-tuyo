
export type EntityType = 'PLAYER' | 'ENEMY' | 'COIN' | 'PLATFORM';

export interface Vector {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  type: EntityType;
  pos: Vector;
  vel: Vector;
  width: number;
  height: number;
  color: string;
  isGrounded?: boolean;
  isDead?: boolean;
  variant?: 'BASIC' | 'SPIKY' | 'FLYING';
}

export interface GameState {
  score: number;
  lives: number;
  status: 'START' | 'LEVEL_SELECT' | 'PLAYING' | 'GAMEOVER' | 'VICTORY';
  level: number;
}
