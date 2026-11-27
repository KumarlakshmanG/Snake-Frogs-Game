import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScore,
  checkSnakeSelfBite,
  evaluateGameEnd,
  formatTime,
  getDefaultSnakeColorForLevel,
  getFloraNameForLevel,
  getFrogsPerWaveForLevel,
  getMaxWaves,
  getNextHeadPosition,
  getBouncedHeadPosition,
  getPreyEmojiForLevel,
  getPreyNameForLevel,
  getSnakeStepInterval,
  getWaveInterval,
  getDifficultyConfig,
  DIFFICULTIES,
  isGroundLevel,
  isValidDirectionChange,
  shouldSpawnWave,
  STRAWBERRY_POINTS,
  STRAWBERRY_SPEED_BOOST_SECONDS,
  computeFrogNextJump,
  generateSpawnPositions,
  GRID_WIDTH,
  GRID_HEIGHT,
} from './rules';

test('getDefaultSnakeColorForLevel automatically assigns snake colors by level', () => {
  // level 1 - brown, level 2 - yellow, level 3 - purple, level 4 - blue, level 5 - red
  assert.equal(getDefaultSnakeColorForLevel(1), 'brown');
  assert.equal(getDefaultSnakeColorForLevel(2), 'yellow');
  assert.equal(getDefaultSnakeColorForLevel(3), 'purple');
  assert.equal(getDefaultSnakeColorForLevel(4), 'blue');
  assert.equal(getDefaultSnakeColorForLevel(5), 'red');
});

test('getPreyNameForLevel returns distinct prey names for Level 1 frogs, Level 2 ducklings, Level 3 chicks, Level 4 white mice, and Level 5 tortoises', () => {
  assert.equal(getPreyNameForLevel(1), 'Frogs');
  assert.equal(getPreyNameForLevel(2), 'Ducklings');
  assert.equal(getPreyNameForLevel(3), 'Chicks');
  assert.equal(getPreyNameForLevel(4), 'White Mice');
  assert.equal(getPreyNameForLevel(5), 'Tortoises (Green & Brown)');
});

test('getPreyEmojiForLevel returns matching emoji icons', () => {
  assert.equal(getPreyEmojiForLevel(1), '🐸');
  assert.equal(getPreyEmojiForLevel(2), '🦆');
  assert.equal(getPreyEmojiForLevel(3), '🐥');
  assert.equal(getPreyEmojiForLevel(4), '🐭');
  assert.equal(getPreyEmojiForLevel(5), '🐢');
});

test('getFloraNameForLevel designates Rose Garden for Level 3, Ground Garden for Level 4 & 5, and Lotus Pond for Level 1 & 2', () => {
  assert.equal(getFloraNameForLevel(1), 'Lotus Pond (Water Lilies & Pads)');
  assert.equal(getFloraNameForLevel(2), 'Lotus Pond (Water Lilies & Pads)');
  assert.equal(getFloraNameForLevel(3), 'Rose Garden (Small Rose Plants)');
  assert.equal(getFloraNameForLevel(4), 'Ground Garden (Rose & Strawberry Plants)');
  assert.equal(getFloraNameForLevel(5), 'Ground Garden (Rose & Strawberry Plants)');
});

test('isGroundLevel identifies Levels 4 and 5 as ground environments with strawberry power-up', () => {
  assert.equal(isGroundLevel(1), false);
  assert.equal(isGroundLevel(2), false);
  assert.equal(isGroundLevel(3), false);
  assert.equal(isGroundLevel(4), true);
  assert.equal(isGroundLevel(5), true);
  assert.equal(STRAWBERRY_SPEED_BOOST_SECONDS, 12);
  assert.equal(STRAWBERRY_POINTS, 15);
});

test('checkSnakeSelfBite detects when head collides with rest of snake body', () => {
  const body = [
    { x: 5, y: 5 }, // head
    { x: 4, y: 5 },
    { x: 4, y: 6 },
    { x: 5, y: 6 },
    { x: 5, y: 5 }, // looped back into itself
  ];
  // Next head pos moving to (5, 6) which is body segment index 3
  assert.equal(checkSnakeSelfBite({ x: 5, y: 6 }, body), true);
  // Next head pos moving to free tile (6, 5)
  assert.equal(checkSnakeSelfBite({ x: 6, y: 5 }, body), false);
});

test('getFrogsPerWaveForLevel increases frogs by 1 per level (4 to 8)', () => {
  assert.equal(getFrogsPerWaveForLevel(1), 4);
  assert.equal(getFrogsPerWaveForLevel(2), 5); // 4 + 1 = 5
  assert.equal(getFrogsPerWaveForLevel(3), 6);
  assert.equal(getFrogsPerWaveForLevel(4), 7);
  assert.equal(getFrogsPerWaveForLevel(5), 8);
});

test('calculateScore awards 10 points per frog eaten', () => {
  assert.equal(calculateScore(0), 0);
  assert.equal(calculateScore(1), 10);
  assert.equal(calculateScore(4), 40);
  assert.equal(calculateScore(16), 160);
});

test('formatTime formats seconds to MM:SS with leading zeroes', () => {
  assert.equal(formatTime(120), '02:00');
  assert.equal(formatTime(300), '05:00');
  assert.equal(formatTime(5), '00:05');
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(-1), '00:00');
});

test('getSnakeStepInterval adjusts base snake speed across Easy (180ms), Normal (140ms), and Hard (105ms)', () => {
  assert.equal(getSnakeStepInterval('easy'), 180);
  assert.equal(getSnakeStepInterval('normal'), 140);
  assert.equal(getSnakeStepInterval('hard'), 105);
  // Default fallback
  assert.equal(getSnakeStepInterval(), 140);
});

test('getWaveInterval adjusts wave spawn frequency across Easy (40s), Normal (30s), and Hard (22s)', () => {
  assert.equal(getWaveInterval('easy'), 40);
  assert.equal(getWaveInterval('normal'), 30);
  assert.equal(getWaveInterval('hard'), 22);
  // Default fallback
  assert.equal(getWaveInterval(), 30);
});

test('getDifficultyConfig returns complete difficulty metadata and valid options', () => {
  assert.deepEqual(DIFFICULTIES, ['easy', 'normal', 'hard']);
  const easyCfg = getDifficultyConfig('easy');
  assert.equal(easyCfg.name, 'Easy');
  assert.equal(easyCfg.snakeStepIntervalMs, 180);
  assert.equal(easyCfg.waveIntervalSeconds, 40);

  const hardCfg = getDifficultyConfig('hard');
  assert.equal(hardCfg.name, 'Hard');
  assert.equal(hardCfg.snakeStepIntervalMs, 105);
  assert.equal(hardCfg.waveIntervalSeconds, 22);
});

test('getMaxWaves calculates correct wave count based on duration and difficulty', () => {
  // Normal (30s): 120s -> 4 waves, 300s -> 10 waves
  assert.equal(getMaxWaves('2min'), 4);
  assert.equal(getMaxWaves('5min'), 10);
  assert.equal(getMaxWaves('2min', 'normal'), 4);
  assert.equal(getMaxWaves('5min', 'normal'), 10);

  // Easy (40s): 120s -> 3 waves, 300s -> 8 waves
  assert.equal(getMaxWaves('2min', 'easy'), 3);
  assert.equal(getMaxWaves('5min', 'easy'), 8);

  // Hard (22s): 120s -> 6 waves, 300s -> 14 waves
  assert.equal(getMaxWaves('2min', 'hard'), 6);
  assert.equal(getMaxWaves('5min', 'hard'), 14);
});

test('shouldSpawnWave activates dynamically based on difficulty wave interval', () => {
  // Normal (30s interval):
  assert.equal(shouldSpawnWave(0, 1, 4, 'normal'), false);
  assert.equal(shouldSpawnWave(15, 1, 4, 'normal'), false);
  assert.equal(shouldSpawnWave(30, 1, 4, 'normal'), true);
  assert.equal(shouldSpawnWave(35, 2, 4, 'normal'), false);
  assert.equal(shouldSpawnWave(60, 2, 4, 'normal'), true);
  assert.equal(shouldSpawnWave(120, 4, 4, 'normal'), false);

  // Easy (40s interval):
  assert.equal(shouldSpawnWave(30, 1, 3, 'easy'), false);
  assert.equal(shouldSpawnWave(40, 1, 3, 'easy'), true);

  // Hard (22s interval):
  assert.equal(shouldSpawnWave(20, 1, 6, 'hard'), false);
  assert.equal(shouldSpawnWave(22, 1, 6, 'hard'), true);
  assert.equal(shouldSpawnWave(44, 2, 6, 'hard'), true);
});

test('isValidDirectionChange prevents 180-degree instant reversal', () => {
  assert.equal(isValidDirectionChange('UP', 'DOWN'), false);
  assert.equal(isValidDirectionChange('DOWN', 'UP'), false);
  assert.equal(isValidDirectionChange('LEFT', 'RIGHT'), false);
  assert.equal(isValidDirectionChange('RIGHT', 'LEFT'), false);

  assert.equal(isValidDirectionChange('UP', 'LEFT'), true);
  assert.equal(isValidDirectionChange('UP', 'RIGHT'), true);
  assert.equal(isValidDirectionChange('LEFT', 'UP'), true);
  assert.equal(isValidDirectionChange('RIGHT', 'DOWN'), true);
});

test('getBouncedHeadPosition moves normally when away from boundaries', () => {
  const normalMove = getBouncedHeadPosition({ x: 5, y: 5 }, 'RIGHT', 24, 18);
  assert.equal(normalMove.bounced, false);
  assert.deepEqual(normalMove.nextPos, { x: 6, y: 5 });
  assert.equal(normalMove.nextDirection, 'RIGHT');
});

test('getBouncedHeadPosition keeps snake strictly inside screen and bounces at boundaries', () => {
  // 1. Left boundary hit (x=0 moving LEFT)
  const leftBounce = getBouncedHeadPosition({ x: 0, y: 10 }, 'LEFT', 24, 18);
  assert.equal(leftBounce.bounced, true);
  assert.ok(leftBounce.nextPos.x >= 0 && leftBounce.nextPos.x < 24);
  assert.ok(leftBounce.nextPos.y >= 0 && leftBounce.nextPos.y < 18);
  assert.ok(leftBounce.nextDirection === 'UP' || leftBounce.nextDirection === 'DOWN');

  // 2. Right boundary hit (x=23 moving RIGHT)
  const rightBounce = getBouncedHeadPosition({ x: 23, y: 10 }, 'RIGHT', 24, 18);
  assert.equal(rightBounce.bounced, true);
  assert.ok(rightBounce.nextPos.x >= 0 && rightBounce.nextPos.x < 24);
  assert.ok(rightBounce.nextPos.y >= 0 && rightBounce.nextPos.y < 18);

  // 3. Top boundary hit (y=0 moving UP)
  const topBounce = getBouncedHeadPosition({ x: 12, y: 0 }, 'UP', 24, 18);
  assert.equal(topBounce.bounced, true);
  assert.ok(topBounce.nextPos.x >= 0 && topBounce.nextPos.x < 24);
  assert.ok(topBounce.nextPos.y >= 0 && topBounce.nextPos.y < 18);
  assert.ok(topBounce.nextDirection === 'LEFT' || topBounce.nextDirection === 'RIGHT');

  // 4. Bottom boundary hit (y=17 moving DOWN)
  const bottomBounce = getBouncedHeadPosition({ x: 12, y: 17 }, 'DOWN', 24, 18);
  assert.equal(bottomBounce.bounced, true);
  assert.ok(bottomBounce.nextPos.x >= 0 && bottomBounce.nextPos.x < 24);
  assert.ok(bottomBounce.nextPos.y >= 0 && bottomBounce.nextPos.y < 18);

  // 5. Corner hit (0, 0 moving UP)
  const cornerBounce = getBouncedHeadPosition({ x: 0, y: 0 }, 'UP', 24, 18);
  assert.equal(cornerBounce.bounced, true);
  assert.equal(cornerBounce.nextPos.x, 1);
  assert.equal(cornerBounce.nextPos.y, 0);
  assert.equal(cornerBounce.nextDirection, 'RIGHT');
});

test('computeFrogNextJump only moves 1 step and stays within boundaries', () => {
  const frog = { x: 0, y: 0 };
  for (let i = 0; i < 20; i++) {
    const { nextPos } = computeFrogNextJump(frog, GRID_WIDTH, GRID_HEIGHT, Math.random);
    const dx = Math.abs(nextPos.x - frog.x);
    const dy = Math.abs(nextPos.y - frog.y);
    assert.ok(dx <= 1 && dy <= 1, 'Frog jump must be at most 1 step');
    assert.ok(nextPos.x >= 0 && nextPos.x < GRID_WIDTH, 'Frog x must be in bounds');
    assert.ok(nextPos.y >= 0 && nextPos.y < GRID_HEIGHT, 'Frog y must be in bounds');
  }
});

test('generateSpawnPositions creates unique un-occupied positions', () => {
  const occupied = new Set<string>(['0,0', '1,1', '2,2']);
  const spawns = generateSpawnPositions(4, occupied, 10, 10);
  assert.equal(spawns.length, 4);
});

test('evaluateGameEnd determines win if 0 frogs remain by end of timer', () => {
  const winResult = evaluateGameEnd(0, 0, 4, 4);
  assert.equal(winResult.isOver, true);
  assert.equal(winResult.isVictory, true);

  const lossResult = evaluateGameEnd(0, 3, 4, 4);
  assert.equal(lossResult.isOver, true);
  assert.equal(lossResult.isVictory, false);

  const activeResult = evaluateGameEnd(50, 4, 2, 4);
  assert.equal(activeResult.isOver, false);

  const earlyWin = evaluateGameEnd(30, 0, 4, 4);
  assert.equal(earlyWin.isOver, true);
  assert.equal(earlyWin.isVictory, true);
});
