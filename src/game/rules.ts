import { Difficulty, Direction, Frog, GameMode, Level, Position, SnakeColor } from './types';

export const GRID_WIDTH = 24;
export const GRID_HEIGHT = 18;
export const POINTS_PER_FROG = 10;
export const BASE_FROGS_COUNT = 4;
export const WAVE_INTERVAL_SECONDS = 30;
export const FROG_JUMP_INTERVAL_SECONDS = 1.0;

// "from beginning of level 1 the snake should be 5 points and should not change and all levels"
export const FIXED_SNAKE_LENGTH = 5;

export const LEVELS: Level[] = [1, 2, 3, 4, 5];

export const AVAILABLE_SNAKE_COLORS: SnakeColor[] = ['brown', 'yellow', 'purple', 'blue', 'red'];

export interface SnakeColorTheme {
  name: SnakeColor;
  label: string;
  glow: string;
  border: string;
  headColors: [string, string, string, string]; // 0%, 35%, 75%, 100%
  bodyColors: [string, string, string]; // 0%, 40%, 100%
  dots: string;
  dotsBorder: string;
  eyeColor: string;
  uiBadgeBg: string;
  uiBorder: string;
}

export const SNAKE_THEMES: Record<SnakeColor, SnakeColorTheme> = {
  brown: {
    name: 'brown',
    label: 'Warm Brown',
    glow: '#d97706',
    border: '#d97706',
    headColors: ['#b45309', '#92400e', '#78350f', '#451a03'],
    bodyColors: ['#b45309', '#92400e', '#78350f'],
    dots: '#09090b',
    dotsBorder: '#18181b',
    eyeColor: '#f59e0b',
    uiBadgeBg: 'bg-amber-950/80',
    uiBorder: 'border-amber-600',
  },
  yellow: {
    name: 'yellow',
    label: 'Golden Yellow',
    glow: '#eab308',
    border: '#facc15',
    headColors: ['#fef08a', '#facc15', '#ca8a04', '#713f12'],
    bodyColors: ['#fde047', '#eab308', '#a16207'],
    dots: '#09090b',
    dotsBorder: '#18181b',
    eyeColor: '#ef4444',
    uiBadgeBg: 'bg-yellow-950/80',
    uiBorder: 'border-yellow-500',
  },
  purple: {
    name: 'purple',
    label: 'Vibrant Purple',
    glow: '#a855f7',
    border: '#c084fc',
    headColors: ['#d8b4fe', '#a855f7', '#7e22ce', '#3b0764'],
    bodyColors: ['#c084fc', '#9333ea', '#6b21a8'],
    dots: '#09090b',
    dotsBorder: '#18181b',
    eyeColor: '#facc15',
    uiBadgeBg: 'bg-purple-950/80',
    uiBorder: 'border-purple-500',
  },
  blue: {
    name: 'blue',
    label: 'Cobalt Blue',
    glow: '#38bdf8',
    border: '#60a5fa',
    headColors: ['#93c5fd', '#3b82f6', '#1d4ed8', '#172554'],
    bodyColors: ['#60a5fa', '#2563eb', '#1e40af'],
    dots: '#09090b',
    dotsBorder: '#18181b',
    eyeColor: '#facc15',
    uiBadgeBg: 'bg-blue-950/80',
    uiBorder: 'border-blue-500',
  },
  red: {
    name: 'red',
    label: 'Crimson Red',
    glow: '#f43f5e',
    border: '#fb7185',
    headColors: ['#fca5a5', '#ef4444', '#b91c1c', '#450a0a'],
    bodyColors: ['#f87171', '#dc2626', '#991b1b'],
    dots: '#09090b',
    dotsBorder: '#18181b',
    eyeColor: '#fef08a',
    uiBadgeBg: 'bg-rose-950/80',
    uiBorder: 'border-rose-500',
  },
};

/**
 * Default snake color mapped per level (or user custom selection):
 * Level 1: Brown
 * Level 2: Yellow
 * Level 3: Purple
 * Level 4: Blue
 * Level 5: Red
 */
export function getDefaultSnakeColorForLevel(level: Level): SnakeColor {
  const colors: SnakeColor[] = ['brown', 'yellow', 'purple', 'blue', 'red'];
  return colors[level - 1] || 'brown';
}

/**
 * Returns the number of frogs spawned at start and for every 30-second wave for a given level:
 * Level 1: 4 frogs
 * Level 2: 4 + 1 = 5 frogs
 * Level 3: 6 frogs
 * Level 4: 7 frogs
 * Level 5: 8 frogs
 */
export function getFrogsPerWaveForLevel(level: Level): number {
  return BASE_FROGS_COUNT + (level - 1);
}

/**
 * Returns the prey name for a given level:
 * Level 1: Frogs
 * Level 2: Ducklings (Yellow, White, Black)
 * Level 3: Chicks
 * Level 4: White Mice
 * Level 5: Tortoises (Green & Brown)
 */
export function getPreyNameForLevel(level: Level): string {
  switch (level) {
    case 2:
      return 'Ducklings';
    case 3:
      return 'Chicks';
    case 4:
      return 'White Mice';
    case 5:
      return 'Tortoises (Green & Brown)';
    default:
      return 'Frogs';
  }
}

/**
 * Returns short prey name for labels and buttons.
 */
export function getShortPreyNameForLevel(level: Level): string {
  switch (level) {
    case 2:
      return 'Ducklings';
    case 3:
      return 'Chicks';
    case 4:
      return 'White Mice';
    case 5:
      return 'Tortoises';
    default:
      return 'Frogs';
  }
}

/**
 * Returns the prey icon/emoji for a given level.
 */
export function getPreyEmojiForLevel(level: Level): string {
  switch (level) {
    case 2:
      return '🦆';
    case 3:
      return '🐥';
    case 4:
      return '🐭';
    case 5:
      return '🐢';
    default:
      return '🐸';
  }
}

/**
 * Returns the arena flora / ground environment name for a given level:
 * Level 1 & 2: Lotus Pond (Water Lilies & Pads)
 * Level 3: Rose Garden (Small Rose Plants)
 * Level 4 & 5: Ground Garden (Rose & Strawberry Plants)
 */
export function getFloraNameForLevel(level: Level): string {
  if (level === 3) return 'Rose Garden (Small Rose Plants)';
  if (level === 4 || level === 5) return 'Ground Garden (Rose & Strawberry Plants)';
  return 'Lotus Pond (Water Lilies & Pads)';
}

/**
 * Checks if the level takes place on soil/ground rather than in pond water.
 */
export function isGroundLevel(level: Level): boolean {
  return level === 4 || level === 5;
}

export const STRAWBERRY_SPEED_BOOST_SECONDS = 12;
export const STRAWBERRY_POINTS = 15;

export const MODE_DURATIONS: Record<GameMode, number> = {
  '2min': 120, // 2 minutes in seconds
  '5min': 300, // 5 minutes in seconds
};

export interface DifficultyConfig {
  id: Difficulty;
  name: string;
  tagline: string;
  badge: string;
  snakeStepIntervalMs: number;
  waveIntervalSeconds: number;
  description: string;
}

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    name: 'Easy',
    tagline: 'Relaxed & Accessible',
    badge: '🐢 Easy',
    snakeStepIntervalMs: 180, // Slower base speed (180ms per move), comfortable turns
    waveIntervalSeconds: 40,  // Enemy wave spawns every 40s (more time to hunt)
    description: '180ms step speed • 40s spawn waves. Gentle and accessible for relaxed play.',
  },
  normal: {
    id: 'normal',
    name: 'Normal',
    tagline: 'Standard Balance',
    badge: '🐍 Normal',
    snakeStepIntervalMs: 140, // Standard baseline speed (140ms per move)
    waveIntervalSeconds: 30,  // Enemy wave spawns every 30s (standard baseline)
    description: '140ms step speed • 30s spawn waves. The authentic balanced arcade challenge.',
  },
  hard: {
    id: 'hard',
    name: 'Hard',
    tagline: 'Frenzy & Fast',
    badge: '⚡ Hard',
    snakeStepIntervalMs: 105, // Fast base speed (105ms per move), quick twitch reflexes
    waveIntervalSeconds: 22,  // Enemy wave spawns every 22s (frequent enemy swarms)
    description: '105ms step speed • 22s spawn waves. High-intensity pace for expert serpent masters.',
  },
};

/**
 * Returns snake base movement step interval in ms based on difficulty:
 * Easy: 180ms, Normal: 140ms, Hard: 105ms
 */
export function getSnakeStepInterval(difficulty: Difficulty = 'normal'): number {
  return DIFFICULTY_CONFIGS[difficulty]?.snakeStepIntervalMs ?? 140;
}

/**
 * Returns enemy wave spawn interval in seconds based on difficulty:
 * Easy: 40s, Normal: 30s, Hard: 22s
 */
export function getWaveInterval(difficulty: Difficulty = 'normal'): number {
  return DIFFICULTY_CONFIGS[difficulty]?.waveIntervalSeconds ?? WAVE_INTERVAL_SECONDS;
}

/**
 * Returns full difficulty configuration details.
 */
export function getDifficultyConfig(difficulty: Difficulty = 'normal'): DifficultyConfig {
  return DIFFICULTY_CONFIGS[difficulty] ?? DIFFICULTY_CONFIGS.normal;
}

/**
 * Returns total number of waves for a given game mode and difficulty.
 * e.g. 2 min (120s) at 30s -> 4 waves.
 */
export function getMaxWaves(mode: GameMode, difficulty: Difficulty = 'normal'): number {
  const interval = getWaveInterval(difficulty);
  return Math.ceil(MODE_DURATIONS[mode] / interval);
}

/**
 * Returns true if a new wave of frogs should spawn given current elapsed time and difficulty.
 */
export function shouldSpawnWave(
  elapsedSeconds: number,
  wavesSpawned: number,
  maxWaves: number,
  difficulty: Difficulty = 'normal'
): boolean {
  if (wavesSpawned >= maxWaves) return false;
  const interval = getWaveInterval(difficulty);
  const expectedWaveIndex = Math.floor(elapsedSeconds / interval);
  return expectedWaveIndex >= wavesSpawned;
}

/**
 * Validates if the next direction is legal (cannot directly reverse into self).
 */
export function isValidDirectionChange(current: Direction, next: Direction): boolean {
  if (current === 'UP' && next === 'DOWN') return false;
  if (current === 'DOWN' && next === 'UP') return false;
  if (current === 'LEFT' && next === 'RIGHT') return false;
  if (current === 'RIGHT' && next === 'LEFT') return false;
  return true;
}

/**
 * Checks if the snake bites itself (head collides with any segment in the rest of its body).
 * Excludes the tail if the snake did not eat, but for safety checks against all segments except index 0.
 */
export function checkSnakeSelfBite(head: Position, body: Position[]): boolean {
  // body[0] is the current head, so check segments from index 1 onward
  for (let i = 1; i < body.length; i++) {
    if (head.x === body[i].x && head.y === body[i].y) {
      return true;
    }
  }
  return false;
}

/**
 * Computes next head position keeping the snake strictly INSIDE the screen.
 * When the snake hits any screen boundary, it bounces off in a perpendicular
 * inward direction and continues movement inside the arena.
 */
export function getBouncedHeadPosition(
  head: Position,
  direction: Direction,
  width: number = GRID_WIDTH,
  height: number = GRID_HEIGHT
): { nextPos: Position; nextDirection: Direction; bounced: boolean } {
  let { x, y } = head;
  let targetX = x;
  let targetY = y;

  switch (direction) {
    case 'UP':
      targetY -= 1;
      break;
    case 'DOWN':
      targetY += 1;
      break;
    case 'LEFT':
      targetX -= 1;
      break;
    case 'RIGHT':
      targetX += 1;
      break;
  }

  // Check if target position stays inside screen
  if (targetX >= 0 && targetX < width && targetY >= 0 && targetY < height) {
    return {
      nextPos: { x: targetX, y: targetY },
      nextDirection: direction,
      bounced: false,
    };
  }

  // Hit screen edge! Snake must bounce in a new direction and remain inside
  let newDirection: Direction = direction;

  if (targetX < 0) {
    // Hit Left Edge: bounce UP or DOWN towards arena interior
    if (y <= 0) {
      newDirection = 'DOWN';
    } else if (y >= height - 1) {
      newDirection = 'UP';
    } else {
      newDirection = y >= height / 2 ? 'UP' : 'DOWN';
    }
    const nextY = newDirection === 'UP' ? y - 1 : y + 1;
    return {
      nextPos: { x: 0, y: Math.max(0, Math.min(height - 1, nextY)) },
      nextDirection: newDirection,
      bounced: true,
    };
  }

  if (targetX >= width) {
    // Hit Right Edge: bounce UP or DOWN towards arena interior
    if (y <= 0) {
      newDirection = 'DOWN';
    } else if (y >= height - 1) {
      newDirection = 'UP';
    } else {
      newDirection = y >= height / 2 ? 'UP' : 'DOWN';
    }
    const nextY = newDirection === 'UP' ? y - 1 : y + 1;
    return {
      nextPos: { x: width - 1, y: Math.max(0, Math.min(height - 1, nextY)) },
      nextDirection: newDirection,
      bounced: true,
    };
  }

  if (targetY < 0) {
    // Hit Top Edge: bounce LEFT or RIGHT towards arena interior
    if (x <= 0) {
      newDirection = 'RIGHT';
    } else if (x >= width - 1) {
      newDirection = 'LEFT';
    } else {
      newDirection = x >= width / 2 ? 'LEFT' : 'RIGHT';
    }
    const nextX = newDirection === 'LEFT' ? x - 1 : x + 1;
    return {
      nextPos: { x: Math.max(0, Math.min(width - 1, nextX)), y: 0 },
      nextDirection: newDirection,
      bounced: true,
    };
  }

  // targetY >= height (Hit Bottom Edge): bounce LEFT or RIGHT towards arena interior
  if (x <= 0) {
    newDirection = 'RIGHT';
  } else if (x >= width - 1) {
    newDirection = 'LEFT';
  } else {
    newDirection = x >= width / 2 ? 'LEFT' : 'RIGHT';
  }
  const nextX = newDirection === 'LEFT' ? x - 1 : x + 1;
  return {
    nextPos: { x: Math.max(0, Math.min(width - 1, nextX)), y: height - 1 },
    nextDirection: newDirection,
    bounced: true,
  };
}

/**
 * Backwards compatibility helper returning next position.
 */
export function getNextHeadPosition(
  head: Position,
  direction: Direction,
  width: number = GRID_WIDTH,
  height: number = GRID_HEIGHT
): Position {
  return getBouncedHeadPosition(head, direction, width, height).nextPos;
}

/**
 * Calculates score for frogs eaten.
 */
export function calculateScore(frogsEaten: number): number {
  return frogsEaten * POINTS_PER_FROG;
}

/**
 * Formats seconds into MM:SS format.
 */
export function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Determines win/loss condition according to rules:
 * "if snake eats all frogs by end of timer then gamer wins the game else he loses"
 */
export function evaluateGameEnd(
  timeRemaining: number,
  frogsRemainingCount: number,
  wavesSpawned: number,
  maxWaves: number
): { isOver: boolean; isVictory: boolean } {
  // If all waves have spawned and there are 0 frogs left on screen, the player wins!
  if (wavesSpawned >= maxWaves && frogsRemainingCount === 0) {
    return { isOver: true, isVictory: true };
  }

  // When timer reaches 0 or below
  if (timeRemaining <= 0) {
    return {
      isOver: true,
      isVictory: frogsRemainingCount === 0,
    };
  }

  return { isOver: false, isVictory: false };
}

/**
 * Computes the 1-step jump for a frog.
 * Frogs jump only 1 step every second, staying within the grid boundaries.
 */
export function computeFrogNextJump(
  frog: Position,
  width: number = GRID_WIDTH,
  height: number = GRID_HEIGHT,
  rng: () => number = Math.random
): { nextPos: Position; facing: Direction } {
  const candidateMoves: { dx: number; dy: number; facing: Direction }[] = [
    { dx: 0, dy: -1, facing: 'UP' },
    { dx: 0, dy: 1, facing: 'DOWN' },
    { dx: -1, dy: 0, facing: 'LEFT' },
    { dx: 1, dy: 0, facing: 'RIGHT' },
    { dx: 1, dy: -1, facing: 'RIGHT' },
    { dx: -1, dy: -1, facing: 'LEFT' },
    { dx: 1, dy: 1, facing: 'RIGHT' },
    { dx: -1, dy: 1, facing: 'LEFT' },
  ];

  const validMoves = candidateMoves.filter((m) => {
    const targetX = frog.x + m.dx;
    const targetY = frog.y + m.dy;
    return targetX >= 0 && targetX < width && targetY >= 0 && targetY < height;
  });

  if (validMoves.length === 0) {
    return { nextPos: { ...frog }, facing: 'DOWN' };
  }

  const pick = validMoves[Math.floor(rng() * validMoves.length)];
  return {
    nextPos: {
      x: frog.x + pick.dx,
      y: frog.y + pick.dy,
    },
    facing: pick.facing,
  };
}

/**
 * Spawns N frogs on empty grid coordinates not occupied by snake or existing frogs.
 */
export function generateSpawnPositions(
  count: number,
  occupied: Set<string>,
  width: number = GRID_WIDTH,
  height: number = GRID_HEIGHT,
  rng: () => number = Math.random
): Position[] {
  const result: Position[] = [];
  const maxAttempts = count * 50;
  let attempts = 0;

  while (result.length < count && attempts < maxAttempts) {
    attempts++;
    const x = Math.floor(rng() * width);
    const y = Math.floor(rng() * height);
    const key = `${x},${y}`;

    if (!occupied.has(key)) {
      occupied.add(key);
      result.push({ x, y });
    }
  }

  if (result.length < count) {
    for (let x = 0; x < width && result.length < count; x++) {
      for (let y = 0; y < height && result.length < count; y++) {
        const key = `${x},${y}`;
        if (!occupied.has(key)) {
          occupied.add(key);
          result.push({ x, y });
        }
      }
    }
  }

  return result;
}
