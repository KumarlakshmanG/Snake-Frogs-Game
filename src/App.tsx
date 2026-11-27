import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import {
  Difficulty,
  Direction,
  EntityType,
  FloatingText,
  Frog,
  GameMode,
  GameState,
  Level,
  Particle,
  Position,
  ScreenSizeMode,
  SnakeColor,
  Strawberry,
} from './game/types';
import {
  calculateScore,
  checkSnakeSelfBite,
  computeFrogNextJump,
  evaluateGameEnd,
  FIXED_SNAKE_LENGTH,
  generateSpawnPositions,
  getDefaultSnakeColorForLevel,
  getFrogsPerWaveForLevel,
  getMaxWaves,
  getNextHeadPosition,
  getBouncedHeadPosition,
  getSnakeStepInterval,
  getWaveInterval,
  GRID_HEIGHT,
  GRID_WIDTH,
  isGroundLevel,
  isValidDirectionChange,
  MODE_DURATIONS,
  shouldSpawnWave,
  STRAWBERRY_POINTS,
  STRAWBERRY_SPEED_BOOST_SECONDS,
  WAVE_INTERVAL_SECONDS,
} from './game/rules';
import { soundManager } from './game/audio';
import { HUD } from './components/HUD';
import { GameCanvas } from './components/GameCanvas';
import { TitleModal } from './components/TitleModal';
import { VictoryModal } from './components/VictoryModal';
import { DefeatModal } from './components/DefeatModal';
import { PauseModal } from './components/PauseModal';
import { AndroidInstallModal } from './components/AndroidInstallModal';
import { usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  // PWA / Android installation
  const { isInstallable, isInstalled, install: installPWA } = usePWAInstall();
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);

  // Game Configuration & State (Starts from Level 1, unlocks higher levels upon victory)
  const [gameState, setGameState] = useState<GameState>('title');
  const [unlockedLevel, setUnlockedLevel] = useState<Level>(() => {
    try {
      const saved = localStorage.getItem('viper_unlocked_level');
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (parsed >= 1 && parsed <= 5) return parsed as Level;
      }
    } catch {
      // ignore
    }
    return 1;
  });
  const [selectedLevel, setSelectedLevel] = useState<Level>(1);
  const [snakeColor, setSnakeColor] = useState<SnakeColor>('brown');
  const [selectedMode, setSelectedMode] = useState<GameMode>('2min');
  const [difficulty, setDifficulty] = useState<Difficulty>(() => {
    try {
      const saved = localStorage.getItem('viper_difficulty');
      if (saved === 'easy' || saved === 'normal' || saved === 'hard') {
        return saved as Difficulty;
      }
    } catch {
      // ignore
    }
    return 'normal';
  });
  const [timeRemaining, setTimeRemaining] = useState<number>(MODE_DURATIONS['2min']);
  const [score, setScore] = useState<number>(0);
  const [frogsEaten, setFrogsEaten] = useState<number>(0);
  const [waveIndex, setWaveIndex] = useState<number>(1);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [defeatReason, setDefeatReason] = useState<'time_up' | 'self_bite'>('time_up');
  const [isMuted, setIsMuted] = useState<boolean>(soundManager.getMuted());
  const [isMusicEnabled, setIsMusicEnabled] = useState<boolean>(soundManager.getMusicEnabled());
  const [shakeIntensity, setShakeIntensity] = useState<number>(0);
  const [screenSizeMode, setScreenSizeMode] = useState<ScreenSizeMode>(() => {
    try {
      const saved = localStorage.getItem('viper_screen_size');
      if (saved === 'mobile' || saved === 'tab' || saved === 'desktop') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'mobile';
  });

  const handleSelectScreenSize = useCallback((mode: ScreenSizeMode) => {
    setScreenSizeMode(mode);
    try {
      localStorage.setItem('viper_screen_size', mode);
    } catch {
      // ignore
    }
  }, []);

  // High Scores from localStorage
  const [highScore2Min, setHighScore2Min] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('viper_highscore_2min') || '0', 10);
    } catch {
      return 0;
    }
  });
  const [highScore5Min, setHighScore5Min] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('viper_highscore_5min') || '0', 10);
    } catch {
      return 0;
    }
  });

  // Snake State: Exactly 5 points (segments) from beginning of level 1 and across all levels
  const [snake, setSnake] = useState<Position[]>([
    { x: 12, y: 9 },
    { x: 11, y: 9 },
    { x: 10, y: 9 },
    { x: 9, y: 9 },
    { x: 8, y: 9 },
  ]);
  const [prevSnake, setPrevSnake] = useState<Position[]>([
    { x: 12, y: 9 },
    { x: 11, y: 9 },
    { x: 10, y: 9 },
    { x: 9, y: 9 },
    { x: 8, y: 9 },
  ]);
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const nextDirectionRef = useRef<Direction>('RIGHT');

  // Frogs State
  const [frogs, setFrogs] = useState<Frog[]>([]);

  // Strawberry power-up state (Levels 4 & 5 Ground)
  const [strawberries, setStrawberries] = useState<Strawberry[]>([]);
  const [speedBoostTimeLeft, setSpeedBoostTimeLeft] = useState<number>(0);

  // Visual Effects
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [moveProgress, setMoveProgress] = useState<number>(0);

  // Timing references
  const lastSnakeStepTimeRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  const elapsedGameSecondsRef = useRef<number>(0);
  const bannerTimeoutRef = useRef<number | null>(null);

  // Sync document.body.dataset.state for Ultra Mode & Testing
  useEffect(() => {
    const stateMap: Record<GameState, string> = {
      title: 'title',
      playing: 'playing',
      paused: 'paused',
      victory: 'gameover',
      gameover: 'gameover',
    };
    document.body.dataset.state = stateMap[gameState] || 'title';
  }, [gameState]);

  // Show temporary banner helper
  const showBanner = useCallback((msg: string) => {
    if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
    setBannerMessage(msg);
    bannerTimeoutRef.current = window.setTimeout(() => {
      setBannerMessage(null);
    }, 2800);
  }, []);

  // Spawn strawberries on ground levels (Level 4 & 5)
  const spawnStrawberries = useCallback((
    count: number,
    currentSnake: Position[],
    existingFrogs: Frog[],
    existingStrawberries: Strawberry[] = []
  ): Strawberry[] => {
    const occupied = new Set<string>();
    currentSnake.forEach((s) => occupied.add(`${s.x},${s.y}`));
    existingFrogs.forEach((f) => occupied.add(`${f.x},${f.y}`));
    existingStrawberries.forEach((b) => occupied.add(`${b.x},${b.y}`));

    const positions = generateSpawnPositions(count, occupied, GRID_WIDTH, GRID_HEIGHT);
    return positions.map((pos) => ({
      id: Math.random().toString(36).substring(2, 9),
      x: pos.x,
      y: pos.y,
      pulse: 0,
    }));
  }, []);

  // Spawn new wave of targets:
  // Level 1: Frogs, Level 2: Ducklings, Level 3: Chicks, Level 4: Lizards, Level 5: All Animals
  const spawnFrogWave = useCallback((
    count: number,
    currentSnake: Position[],
    existingFrogs: Frog[],
    level: Level = selectedLevel
  ) => {
    const occupied = new Set<string>();
    currentSnake.forEach((s) => occupied.add(`${s.x},${s.y}`));
    existingFrogs.forEach((f) => occupied.add(`${f.x},${f.y}`));

    const newPositions = generateSpawnPositions(count, occupied, GRID_WIDTH, GRID_HEIGHT);

    // In Level 2, exactly one target per spawn wave is the special 15s bonus target (if none currently active)
    const hasActiveRedFrog = existingFrogs.some((f) => f.isRed);
    const redFrogIndex = (level === 2 && !hasActiveRedFrog) ? 0 : -1;

    // Palette cycle for Level 2 Ducklings: Yellow, White, Black; Level 5 Tortoises: Green, Brown
    const DUCKLING_PALETTE: ('yellow' | 'white' | 'black')[] = ['yellow', 'white', 'black'];
    const TORTOISE_PALETTE: ('green' | 'brown')[] = ['green', 'brown'];

    const newFrogs: Frog[] = newPositions.map((pos, idx) => {
      const isRed = idx === redFrogIndex;

      let entityType: EntityType = 'frog';
      let ducklingColor: 'yellow' | 'white' | 'black' | undefined = undefined;
      let tortoiseColor: 'green' | 'brown' | undefined = undefined;

      if (level === 2) {
        entityType = 'duckling';
        ducklingColor = DUCKLING_PALETTE[idx % DUCKLING_PALETTE.length];
      } else if (level === 3) {
        entityType = 'chick';
      } else if (level === 4) {
        entityType = 'mouse';
      } else if (level === 5) {
        // Level 5: Tortoises in green and brown color
        entityType = 'tortoise';
        tortoiseColor = TORTOISE_PALETTE[idx % TORTOISE_PALETTE.length];
      }

      return {
        id: Math.random().toString(36).substring(2, 9),
        x: pos.x,
        y: pos.y,
        prevX: pos.x,
        prevY: pos.y,
        jumpProgress: 0,
        isJumping: false,
        jumpCooldown: 0.2 + Math.random() * 0.8,
        facing: 'DOWN',
        isRed,
        timeLeft: isRed ? 15.0 : undefined,
        entityType,
        ducklingColor,
        tortoiseColor,
      };
    });

    return newFrogs;
  }, [selectedLevel]);

  // Select Difficulty setting handler (Easy, Normal, Hard)
  const handleSelectDifficulty = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    try {
      localStorage.setItem('viper_difficulty', diff);
    } catch {
      // ignore
    }
  }, []);

  // Start new game with level support and 5-point snake; color is automatically selected by system based on level
  const startGame = useCallback((
    modeToStart: GameMode = selectedMode,
    levelToStart: Level = selectedLevel,
    diffToStart: Difficulty = difficulty
  ) => {
    setSelectedMode(modeToStart);
    setSelectedLevel(levelToStart);
    setDifficulty(diffToStart);

    // Automatically selected by system: level 1-brown, level 2-yellow, level 3-purple, level 4-blue, level 5-red
    const autoColor = getDefaultSnakeColorForLevel(levelToStart);
    setSnakeColor(autoColor);

    const duration = MODE_DURATIONS[modeToStart];
    setTimeRemaining(duration);
    setScore(0);
    setFrogsEaten(0);
    setWaveIndex(1);
    setDefeatReason('time_up');
    elapsedGameSecondsRef.current = 0;

    // "from beginning of level 1 the snake should be 5 points and should not change and all levels"
    const initialSnake: Position[] = [
      { x: 12, y: 9 },
      { x: 11, y: 9 },
      { x: 10, y: 9 },
      { x: 9, y: 9 },
      { x: 8, y: 9 },
    ];
    setSnake(initialSnake);
    setPrevSnake(initialSnake);
    setDirection('RIGHT');
    nextDirectionRef.current = 'RIGHT';

    // Reset speed boost & hissing pink snake state
    setSpeedBoostTimeLeft(0);

    // Spawn initial prey count based on level
    const initialCount = getFrogsPerWaveForLevel(levelToStart);
    const initialFrogs = spawnFrogWave(initialCount, initialSnake, [], levelToStart);
    setFrogs(initialFrogs);

    // In Level 4 & 5 (Ground garden), spawn edible strawberries for 2-block speed boost
    if (isGroundLevel(levelToStart)) {
      const initialBerries = spawnStrawberries(2, initialSnake, initialFrogs, []);
      setStrawberries(initialBerries);
    } else {
      setStrawberries([]);
    }

    setParticles([]);
    setFloatingTexts([]);
    setGameState('playing');
    lastSnakeStepTimeRef.current = performance.now();
    lastFrameTimeRef.current = performance.now();

    // Start ambient water soundscape and generative lotus music
    soundManager.startWaterAmbienceAndMusic();

    if (levelToStart === 2) {
      showBanner('Level 2: Catch the yellow, white & black ducklings (+5/wave)! 15s bonus duckling = +25 pts!');
    } else if (levelToStart === 3) {
      showBanner('Level 3: Rose Garden! Hunt all baby chicks among the small rose plants (+6/wave)!');
    } else if (levelToStart === 4) {
      showBanner('Level 4: Ground Garden! Hunt pure white mice! Eat Strawberries for 2-Block Speed Boost!');
    } else if (levelToStart === 5) {
      showBanner('Level 5: Grand Hunt (RED snake)! Catch all green & brown tortoises (+8/wave) with Strawberry Boost!');
    } else {
      showBanner(`Level ${levelToStart} begins (${autoColor.toUpperCase()} snake)! Catch all frogs (+${initialCount}/wave)!`);
    }
    soundManager.playWaveAlert();
  }, [selectedMode, selectedLevel, difficulty, spawnFrogWave, spawnStrawberries, showBanner]);

  // Handle Autostart query parameter (?autostart=1)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        startGame('2min');
      }
    }
  }, [startGame]);

  // Direction input handler (from on-screen buttons or keyboard)
  const handleDirectionInput = useCallback((newDir: Direction) => {
    if (isValidDirectionChange(direction, newDir)) {
      nextDirectionRef.current = newDir;
    }
  }, [direction]);

  // Keyboard navigation & Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If on title screen, Enter or Space starts game
      if (gameState === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      // Pause toggle with Escape or P
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        if (gameState === 'playing') setGameState('paused');
        else if (gameState === 'paused') setGameState('playing');
        return;
      }

      // Mute toggle with M
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setIsMuted(soundManager.toggleMute());
        return;
      }

      // Direction controls
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          handleDirectionInput('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          handleDirectionInput('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          handleDirectionInput('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          handleDirectionInput('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleDirectionInput, startGame]);

  // Main 60 FPS Game Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    let animationFrameId: number;

    const gameLoop = (currentTime: number) => {
      const rawDt = (currentTime - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = currentTime;
      // Clamp dt to avoid huge jumps on tab switch
      const dt = Math.min(rawDt, 0.05);

      // 1. Advance Game Timer
      elapsedGameSecondsRef.current += dt;
      const duration = MODE_DURATIONS[selectedMode];
      const newTimeRemaining = Math.max(0, duration - elapsedGameSecondsRef.current);
      setTimeRemaining(newTimeRemaining);

      const waveInterval = getWaveInterval(difficulty);
      const maxWaves = getMaxWaves(selectedMode, difficulty);
      const currentWaveIndex = Math.min(
        maxWaves,
        Math.floor(elapsedGameSecondsRef.current / waveInterval) + 1
      );
      setWaveIndex(currentWaveIndex);

      // 2. Check Wave Spawns: based on difficulty waveInterval
      setFrogs((currentFrogs) => {
        let updatedFrogs = [...currentFrogs];

        const frogsPerWave = getFrogsPerWaveForLevel(selectedLevel);
        const waveCountSpawned = Math.floor(elapsedGameSecondsRef.current / waveInterval);

        if (
          waveCountSpawned > 0 &&
          waveCountSpawned < maxWaves &&
          shouldSpawnWave(elapsedGameSecondsRef.current, waveIndex - 1, maxWaves, difficulty)
        ) {
          // If we haven't spawned this wave yet:
          if (waveIndex <= waveCountSpawned) {
            const spawned = spawnFrogWave(frogsPerWave, snake, updatedFrogs, selectedLevel);
            updatedFrogs = [...updatedFrogs, ...spawned];

            // On ground levels (4 & 5), replenish strawberries if needed
            if (isGroundLevel(selectedLevel)) {
              setStrawberries((prev) => {
                if (prev.length < 2) {
                  const needed = 2 - prev.length;
                  const newBerries = spawnStrawberries(needed, snake, updatedFrogs, prev);
                  return [...prev, ...newBerries];
                }
                return prev;
              });
            }

            if (selectedLevel === 2) {
              showBanner(`Wave ${waveCountSpawned + 1}: +5 Ducklings Arrived (Yellow, White & Black)!`);
            } else if (selectedLevel === 3) {
              showBanner(`Wave ${waveCountSpawned + 1}: +6 Chicks Arrived in the Rose Garden!`);
            } else if (selectedLevel === 4) {
              showBanner(`Wave ${waveCountSpawned + 1}: +7 White Mice scurried onto the ground!`);
            } else if (selectedLevel === 5) {
              showBanner(`Wave ${waveCountSpawned + 1}: +8 Tortoises (Green & Brown) lumbered onto the ground!`);
            } else {
              showBanner(`Wave ${waveCountSpawned + 1}: +${frogsPerWave} Frogs Arrived!`);
            }
            soundManager.playWaveAlert();
          }
        }

        // 3. Update Targets Movement and Level 2 15-second countdown
        let targetEscaped = false;
        const nextFrogs: Frog[] = [];

        for (const frog of updatedFrogs) {
          let { jumpCooldown, isJumping, jumpProgress, x, y, prevX, prevY, facing, isRed, timeLeft } = frog;

          // Countdown 15s timer for Level 2 Bonus Target
          if (isRed && typeof timeLeft === 'number') {
            timeLeft -= dt;
            if (timeLeft <= 0) {
              targetEscaped = true;
              continue; // bonus target escapes!
            }
          }

          if (isJumping) {
            // Jump animation duration is ~0.26 seconds
            const nextProgress = jumpProgress + dt / 0.26;
            if (nextProgress >= 1) {
              isJumping = false;
              jumpProgress = 0;
              jumpCooldown = 1.0; // Reset to 1 step per second!
            } else {
              jumpProgress = nextProgress;
            }
          } else {
            jumpCooldown -= dt;
            if (jumpCooldown <= 0) {
              // Initiate 1-step jump/swim
              const jump = computeFrogNextJump({ x, y }, GRID_WIDTH, GRID_HEIGHT);
              prevX = x;
              prevY = y;
              x = jump.nextPos.x;
              y = jump.nextPos.y;
              facing = jump.facing;
              isJumping = true;
              jumpProgress = 0;

              // Audio by entity type
              if (frog.entityType === 'duckling') {
                soundManager.playQuack();
              } else if (frog.entityType === 'chick') {
                soundManager.playChirp();
              } else if (frog.entityType === 'mouse' || frog.entityType === 'lizard') {
                soundManager.playSqueak();
              } else if (frog.entityType === 'tortoise') {
                soundManager.playPlod();
              } else {
                soundManager.playHop();
              }
            }
          }

          nextFrogs.push({
            ...frog,
            x,
            y,
            prevX,
            prevY,
            isJumping,
            jumpProgress,
            jumpCooldown,
            facing,
            isRed,
            timeLeft,
          });
        }

        updatedFrogs = nextFrogs;

        if (targetEscaped) {
          if (selectedLevel === 2) {
            showBanner('The 15s Bonus Duckling swam away!');
          } else {
            showBanner('The Bonus Target escaped!');
          }
        }

        return updatedFrogs;
      });

      // Update speed boost countdown timer
      setSpeedBoostTimeLeft((prev) => Math.max(0, prev - dt));

      // 4. Update Snake Movement at interval (with difficulty base speed & 2-block speed boost support)
      const snakeIntervalMs = getSnakeStepInterval(difficulty);
      const timeSinceLastStep = currentTime - lastSnakeStepTimeRef.current;
      setMoveProgress(Math.min(1, timeSinceLastStep / snakeIntervalMs));

      if (timeSinceLastStep >= snakeIntervalMs) {
        lastSnakeStepTimeRef.current = currentTime;
        setMoveProgress(0);

        // Play gentle swimming water splash as snake slithers across the pond / garden
        soundManager.playWaterSplash();

        // If strawberry speed boost is active on Ground levels, snake moves 2 blocks per tick
        const isBoosted = speedBoostTimeLeft > 0 && isGroundLevel(selectedLevel);
        const stepsToTake = isBoosted ? 2 : 1;

        setSnake((currentSnake) => {
          setPrevSnake(currentSnake);
          let workingSnake = [...currentSnake];

          for (let s = 0; s < stepsToTake; s++) {
            const currentHead = workingSnake[0];
            const newDir = nextDirectionRef.current;

            const { nextPos, nextDirection, bounced } = getBouncedHeadPosition(
              currentHead,
              newDir,
              GRID_WIDTH,
              GRID_HEIGHT
            );

            if (bounced) {
              nextDirectionRef.current = nextDirection;
              setDirection(nextDirection);
              setShakeIntensity(0.25);
            } else {
              setDirection(newDir);
            }

            const nextHead = nextPos;

            // Check if snake bites itself!
            if (checkSnakeSelfBite(nextHead, workingSnake)) {
              soundManager.playDefeat();
              setDefeatReason('self_bite');
              setGameState('gameover');
              setShakeIntensity(1.0);
              return workingSnake;
            }

            // Check if snake ate an edible Strawberry on Ground levels (4 & 5)
            if (isGroundLevel(selectedLevel)) {
              let strawberryIndex = -1;
              strawberries.forEach((berry, bIdx) => {
                if (berry.x === nextHead.x && berry.y === nextHead.y) {
                  strawberryIndex = bIdx;
                }
              });

              if (strawberryIndex !== -1) {
                const eatenBerry = strawberries[strawberryIndex];
                soundManager.playPowerUp();
                setScore((prev) => prev + STRAWBERRY_POINTS);
                setSpeedBoostTimeLeft(STRAWBERRY_SPEED_BOOST_SECONDS);
                setShakeIntensity(0.7);
                showBanner('⚡ Strawberry Power! Snake moves 2 blocks per step for 12s!');

                // Remove strawberry
                setStrawberries((prev) => prev.filter((_, bIdx) => bIdx !== strawberryIndex));

                // Floating text
                const canvasW = 800;
                const cellW = canvasW / GRID_WIDTH;
                setFloatingTexts((prev) => [
                  ...prev,
                  {
                    id: Math.random().toString(),
                    text: '+15 ⚡SPEED!',
                    x: eatenBerry.x * cellW + cellW / 2,
                    y: eatenBerry.y * cellW + cellW / 2,
                    alpha: 1,
                    color: '#f43f5e',
                    scale: 1.6,
                  },
                ]);

                // Strawberry sparkles
                const berryParticles: Particle[] = [];
                for (let p = 0; p < 18; p++) {
                  const angle = Math.random() * Math.PI * 2;
                  const speed = 50 + Math.random() * 90;
                  berryParticles.push({
                    x: eatenBerry.x * cellW + cellW / 2,
                    y: eatenBerry.y * cellW + cellW / 2,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    color: Math.random() > 0.4 ? '#f43f5e' : '#fb7185',
                    size: 3 + Math.random() * 3,
                    alpha: 1,
                    life: 0,
                    maxLife: 0.5,
                  });
                }
                setParticles((prev) => [...prev, ...berryParticles]);
              }
            }

            // Check if snake head caught any frog / prey
            let frogCaughtIndex = -1;
            frogs.forEach((frog, idx) => {
              if (frog.x === nextHead.x && frog.y === nextHead.y) {
                frogCaughtIndex = idx;
              }
            });

            if (frogCaughtIndex !== -1) {
              const caughtFrog = frogs[frogCaughtIndex];
              const isRedFrog = !!caughtFrog.isRed;
              const pointsAwarded = isRedFrog ? 25 : 10;

              // 1. Audio and Score
              soundManager.playChomp();
              setScore((prev) => prev + pointsAwarded);
              setFrogsEaten((prev) => prev + 1);
              setShakeIntensity(isRedFrog ? 0.9 : 0.6);

              if (isRedFrog) {
                if (selectedLevel === 2) {
                  showBanner('BONUS! Caught the 15s Bonus Duckling (+25 PTS)!');
                } else {
                  showBanner('BONUS! Caught the RED Frog (+25 PTS)!');
                }
              }

              // 2. Remove target from targets array
              setFrogs((prev) => prev.filter((_, idx) => idx !== frogCaughtIndex));

              // 3. Spawn Floating Text
              const canvasW = 800;
              const cellW = canvasW / GRID_WIDTH;
              setFloatingTexts((prev) => [
                ...prev,
                {
                  id: Math.random().toString(),
                  text: isRedFrog ? '+25' : '+10',
                  x: caughtFrog.x * cellW + cellW / 2,
                  y: caughtFrog.y * cellW + cellW / 2,
                  alpha: 1,
                  color: isRedFrog
                    ? '#f43f5e'
                    : caughtFrog.entityType === 'duckling'
                    ? caughtFrog.ducklingColor === 'white'
                      ? '#ffffff'
                      : caughtFrog.ducklingColor === 'black'
                      ? '#94a3b8'
                      : '#facc15'
                    : caughtFrog.entityType === 'chick'
                    ? '#fde047'
                    : caughtFrog.entityType === 'mouse'
                    ? '#ffffff'
                    : caughtFrog.entityType === 'lizard'
                    ? '#22c55e'
                    : caughtFrog.entityType === 'tortoise'
                    ? caughtFrog.tortoiseColor === 'brown'
                      ? '#d97706'
                      : '#22c55e'
                    : '#4ade80',
                  scale: isRedFrog ? 1.5 : 1.2,
                },
              ]);

              // 4. Spawn Particles matching target entity
              const newParticles: Particle[] = [];
              const particleCount = isRedFrog ? 22 : 14;
              for (let p = 0; p < particleCount; p++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 40 + Math.random() * (isRedFrog ? 110 : 80);

                let pColor = isRedFrog
                  ? (Math.random() > 0.4 ? '#f43f5e' : '#fbbf24')
                  : (Math.random() > 0.4 ? '#4ade80' : '#f59e0b');

                if (!isRedFrog) {
                  if (caughtFrog.entityType === 'duckling') {
                    if (caughtFrog.ducklingColor === 'white') {
                      pColor = Math.random() > 0.3 ? '#ffffff' : '#e2e8f0';
                    } else if (caughtFrog.ducklingColor === 'black') {
                      pColor = Math.random() > 0.4 ? '#334155' : '#1e293b';
                    } else {
                      pColor = Math.random() > 0.4 ? '#fde047' : '#f59e0b';
                    }
                  } else if (caughtFrog.entityType === 'chick') {
                    pColor = Math.random() > 0.4 ? '#fef08a' : '#facc15';
                  } else if (caughtFrog.entityType === 'mouse') {
                    pColor = Math.random() > 0.4 ? '#ffffff' : (Math.random() > 0.5 ? '#f8fafc' : '#fbcfe8');
                  } else if (caughtFrog.entityType === 'lizard') {
                    pColor = Math.random() > 0.4 ? '#22c55e' : '#15803d';
                  } else if (caughtFrog.entityType === 'tortoise') {
                    if (caughtFrog.tortoiseColor === 'brown') {
                      pColor = Math.random() > 0.4 ? '#92400e' : (Math.random() > 0.5 ? '#d97706' : '#b45309');
                    } else {
                      pColor = Math.random() > 0.4 ? '#22c55e' : '#15803d';
                    }
                  }
                }

                newParticles.push({
                  x: caughtFrog.x * cellW + cellW / 2,
                  y: caughtFrog.y * cellW + cellW / 2,
                  vx: Math.cos(angle) * speed,
                  vy: Math.sin(angle) * speed,
                  color: pColor,
                  size: (isRedFrog ? 3.5 : 2.5) + Math.random() * 2.5,
                  alpha: 1,
                  life: 0,
                  maxLife: 0.45 + Math.random() * 0.2,
                });
              }
              setParticles((prev) => [...prev, ...newParticles]);
            }

            // Snake length: strictly 5 points across all levels
            workingSnake = [nextHead, ...workingSnake.slice(0, FIXED_SNAKE_LENGTH - 1)];
          }

          return workingSnake;
        });
      }

      // 5. Update Particles & Floating Text
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt,
            y: p.y + p.vy * dt,
            life: p.life + dt,
            alpha: 1 - p.life / p.maxLife,
          }))
          .filter((p) => p.life < p.maxLife)
      );

      setFloatingTexts((prev) =>
        prev
          .map((ft) => ({
            ...ft,
            y: ft.y - 45 * dt,
            alpha: ft.alpha - 1.2 * dt,
            scale: ft.scale + 0.1 * dt,
          }))
          .filter((ft) => ft.alpha > 0)
      );

      // Decay screen shake
      setShakeIntensity((prev) => Math.max(0, prev - 3 * dt));

      // 6. Check Win/Loss Condition:
      const { isOver, isVictory } = evaluateGameEnd(
        newTimeRemaining,
        frogs.length,
        waveIndex,
        maxWaves
      );

      if (isOver) {
        if (isVictory) {
          soundManager.playVictory();
          setGameState('victory');

          // Unlock next level if previous level completed successfully!
          if (selectedLevel < 5) {
            const newUnlock = Math.max(unlockedLevel, selectedLevel + 1) as Level;
            setUnlockedLevel(newUnlock);
            try {
              localStorage.setItem('viper_unlocked_level', String(newUnlock));
            } catch {
              // ignore
            }
          }

          // Update High Score if needed
          const finalScore = score;
          if (selectedMode === '2min' && finalScore > highScore2Min) {
            setHighScore2Min(finalScore);
            try {
              localStorage.setItem('viper_highscore_2min', String(finalScore));
            } catch {
              // ignore
            }
          } else if (selectedMode === '5min' && finalScore > highScore5Min) {
            setHighScore5Min(finalScore);
            try {
              localStorage.setItem('viper_highscore_5min', String(finalScore));
            } catch {
              // ignore
            }
          }
        } else {
          soundManager.playDefeat();
          setGameState('gameover');
        }
        return;
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [
    gameState,
    selectedMode,
    difficulty,
    waveIndex,
    frogs,
    snake,
    frogsEaten,
    highScore2Min,
    highScore5Min,
    showBanner,
    spawnFrogWave,
    spawnStrawberries,
    strawberries,
    speedBoostTimeLeft,
    selectedLevel,
  ]);

  // Calculate next wave countdown in seconds based on difficulty
  const currentElapsed = elapsedGameSecondsRef.current;
  const activeWaveInterval = getWaveInterval(difficulty);
  const nextWaveInSeconds = Math.max(0, activeWaveInterval - (Math.floor(currentElapsed) % activeWaveInterval));

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* HUD Header */}
      <HUD
        score={score}
        timeRemaining={timeRemaining}
        frogsCount={frogs.length}
        level={selectedLevel}
        snakeColor={snakeColor}
        waveIndex={waveIndex}
        maxWaves={getMaxWaves(selectedMode, difficulty)}
        nextWaveInSeconds={nextWaveInSeconds}
        difficulty={difficulty}
        waveIntervalSeconds={activeWaveInterval}
        isPaused={gameState === 'paused'}
        isMuted={isMuted}
        isMusicEnabled={isMusicEnabled}
        isSpeedBoosted={speedBoostTimeLeft > 0}
        speedBoostSecondsLeft={Math.ceil(speedBoostTimeLeft)}
        onTogglePause={() => {
          if (gameState === 'playing') setGameState('paused');
          else if (gameState === 'paused') setGameState('playing');
        }}
        onToggleMute={() => setIsMuted(soundManager.toggleMute())}
        onToggleMusic={() => setIsMusicEnabled(soundManager.toggleMusic())}
        onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
        bannerMessage={bannerMessage}
      />

      {/* Main Playfield with Direct Mouse, Touch, Stylus, S Pen & Apple Pencil Steering */}
      <main className="flex-1 w-full flex flex-col items-center justify-center p-2 sm:p-3 gap-2 overflow-hidden relative min-h-0">
        {/* Canvas Arena Container: 400x300 on Mobile, doubled (800x600) on Tab / Desktop */}
        <div
          data-testid="game-arena-container"
          data-screen-mode={screenSizeMode}
          className={`aspect-[4/3] flex items-center justify-center shrink-0 rounded-2xl shadow-2xl shadow-amber-950/30 transition-[width] duration-200 ease-out ${
            screenSizeMode === 'tab' || screenSizeMode === 'desktop'
              ? 'w-[min(800px,96vw,calc((100vh-130px)*4/3))]'
              : 'w-[min(400px,94vw,calc((100vh-140px)*4/3))]'
          }`}
        >
          <GameCanvas
            snake={snake}
            prevSnake={prevSnake}
            moveProgress={moveProgress}
            direction={direction}
            snakeColor={snakeColor}
            level={selectedLevel}
            frogs={frogs}
            strawberries={strawberries}
            isSpeedBoosted={speedBoostTimeLeft > 0}
            particles={particles}
            floatingTexts={floatingTexts}
            shakeIntensity={shakeIntensity}
            onDirectionInput={handleDirectionInput}
          />
        </div>

        {/* Bottom Bar: 3 Small Screen Size Buttons (Mobile / Tab / Desktop) + Controls Hint */}
        <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Game Screen Size"
            className="flex items-center gap-1 bg-slate-900/85 backdrop-blur-sm p-1 rounded-xl border border-slate-700/70 shadow-md"
          >
            {(
              [
                { id: 'mobile', label: 'Mobile', title: 'Mobile size (1× • 400×300)', Icon: Smartphone },
                { id: 'tab', label: 'Tab', title: 'Tablet size (2× • 800×600)', Icon: Tablet },
                { id: 'desktop', label: 'Desktop', title: 'Desktop size (2× • 800×600)', Icon: Monitor },
              ] as const
            ).map(({ id, label, title, Icon }) => {
              const isActive = screenSizeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`screen-size-${id}`}
                  aria-pressed={isActive}
                  title={title}
                  onClick={() => handleSelectScreenSize(id)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95 ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-sm shadow-amber-900/50'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Input guidance pill: Mouse / Stylus / Apple Pencil / S Pen & Keyboard */}
          <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs text-amber-200/80 bg-slate-900/70 backdrop-blur-sm px-3 py-1 rounded-full border border-amber-500/20 shadow-md select-none pointer-events-none">
            <span className="text-amber-400 font-bold">✨ Controls:</span>
            <span>Click / Tap screen with mouse, S Pen or Apple Pencil to steer</span>
            <span className="hidden sm:inline text-amber-500/50">•</span>
            <span className="hidden sm:inline text-amber-300/60">WASD / Arrow Keys</span>
          </div>
        </div>
      </main>

      {/* Modals */}
      {gameState === 'title' && (
        <TitleModal
          selectedLevel={selectedLevel}
          unlockedLevel={unlockedLevel}
          onSelectLevel={(lvl) => {
            setSelectedLevel(lvl);
            setSnakeColor(getDefaultSnakeColorForLevel(lvl));
          }}
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          selectedDifficulty={difficulty}
          onSelectDifficulty={handleSelectDifficulty}
          onStartGame={() => startGame(selectedMode, selectedLevel, difficulty)}
          highScore2Min={highScore2Min}
          highScore5Min={highScore5Min}
          onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
        />
      )}

      {gameState === 'paused' && (
        <PauseModal
          score={score}
          timeRemaining={timeRemaining}
          mode={selectedMode}
          onResume={() => setGameState('playing')}
          onRestart={() => startGame(selectedMode, selectedLevel, difficulty)}
          onGoToTitle={() => setGameState('title')}
        />
      )}

      {gameState === 'victory' && (
        <VictoryModal
          score={score}
          frogsEaten={frogsEaten}
          level={selectedLevel}
          mode={selectedMode}
          onPlayAgain={() => startGame(selectedMode, selectedLevel, difficulty)}
          onNextLevel={() => {
            const nextLvl = Math.min(5, selectedLevel + 1) as Level;
            setSelectedLevel(nextLvl);
            setSnakeColor(getDefaultSnakeColorForLevel(nextLvl));
            startGame(selectedMode, nextLvl, difficulty);
          }}
          onGoToTitle={() => setGameState('title')}
          isNewHighScore={
            selectedMode === '2min' ? score >= highScore2Min : score >= highScore5Min
          }
        />
      )}

      {gameState === 'gameover' && (
        <DefeatModal
          score={score}
          frogsEaten={frogsEaten}
          frogsRemaining={frogs.length}
          level={selectedLevel}
          mode={selectedMode}
          reason={defeatReason}
          onTryAgain={() => startGame(selectedMode, selectedLevel, difficulty)}
          onGoToTitle={() => setGameState('title')}
        />
      )}

      {/* Android Installation Modal */}
      <AndroidInstallModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onInstall={installPWA}
      />
    </div>
  );
}
