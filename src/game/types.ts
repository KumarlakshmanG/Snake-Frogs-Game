export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Position {
  x: number;
  y: number;
}

export type GameMode = '2min' | '5min';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type Level = 1 | 2 | 3 | 4 | 5;
export type SnakeColor = 'brown' | 'yellow' | 'purple' | 'blue' | 'red';
export type ScreenSizeMode = 'mobile' | 'tab' | 'desktop';

export type GameState = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export type EntityType = 'frog' | 'duckling' | 'chick' | 'mouse' | 'lizard' | 'tortoise';
export type DucklingColor = 'yellow' | 'white' | 'black';
export type TortoiseColor = 'green' | 'brown';

export interface Strawberry {
  id: string;
  x: number;
  y: number;
  pulse?: number;
}

export interface Frog {
  id: string;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  jumpProgress: number; // 0 to 1 during the hop
  isJumping: boolean;
  jumpCooldown: number; // counts down each second (1.0s)
  facing: Direction;
  colorVariant?: number;
  isRed?: boolean;
  timeLeft?: number; // 15 seconds countdown for red bonus target
  entityType?: EntityType;
  ducklingColor?: DucklingColor;
  tortoiseColor?: TortoiseColor;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  alpha: number;
  color: string;
  scale: number;
}

export interface GameStats {
  score: number;
  frogsEaten: number;
  totalFrogsSpawned: number;
  timeRemaining: number;
  totalDuration: number;
  mode: GameMode;
  wavesSpawned: number;
  maxWaves: number;
}
