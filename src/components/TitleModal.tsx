import React from 'react';
import { Play, Sparkles, Timer, Trophy, Lock, Palette, Gauge, Zap, Smartphone } from 'lucide-react';
import titleSnakeImage from '../assets/images/hungry_snake_title_1794333493778.jpg';
import { Difficulty, GameMode, Level, SnakeColor } from '../game/types';
import {
  AVAILABLE_SNAKE_COLORS,
  DIFFICULTIES,
  DIFFICULTY_CONFIGS,
  getDefaultSnakeColorForLevel,
  getFloraNameForLevel,
  getFrogsPerWaveForLevel,
  getMaxWaves,
  getPreyEmojiForLevel,
  getPreyNameForLevel,
  getWaveInterval,
  LEVELS,
  SNAKE_THEMES,
} from '../game/rules';

interface TitleModalProps {
  selectedLevel: Level;
  unlockedLevel: Level;
  onSelectLevel: (level: Level) => void;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  selectedDifficulty: Difficulty;
  onSelectDifficulty: (difficulty: Difficulty) => void;
  onStartGame: () => void;
  highScore2Min: number;
  highScore5Min: number;
  onOpenAndroidModal?: () => void;
}

const LEVEL_COLOR_MAP: Record<Level, { label: string; dot: string; glow: string }> = {
  1: { label: 'Brown', dot: '#b45309', glow: '#d97706' },
  2: { label: 'Yellow', dot: '#eab308', glow: '#facc15' },
  3: { label: 'Purple', dot: '#a855f7', glow: '#c084fc' },
  4: { label: 'Blue', dot: '#3b82f6', glow: '#60a5fa' },
  5: { label: 'Red', dot: '#ef4444', glow: '#f43f5e' },
};

export const TitleModal: React.FC<TitleModalProps> = ({
  selectedLevel,
  unlockedLevel,
  onSelectLevel,
  selectedMode,
  onSelectMode,
  selectedDifficulty,
  onSelectDifficulty,
  onStartGame,
  highScore2Min,
  highScore5Min,
  onOpenAndroidModal,
}) => {
  const frogsPerWave = getFrogsPerWaveForLevel(selectedLevel);
  const autoSnakeColor = getDefaultSnakeColorForLevel(selectedLevel);
  const currentTheme = SNAKE_THEMES[autoSnakeColor];
  const selectedPreyName = getPreyNameForLevel(selectedLevel);
  const selectedPreyEmoji = getPreyEmojiForLevel(selectedLevel);
  const selectedFlora = getFloraNameForLevel(selectedLevel);
  const difficultyConfig = DIFFICULTY_CONFIGS[selectedDifficulty];
  const waveInterval = getWaveInterval(selectedDifficulty);
  const maxWaves2Min = getMaxWaves('2min', selectedDifficulty);
  const maxWaves5Min = getMaxWaves('5min', selectedDifficulty);

  return (
    <div
      data-testid="title-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto"
    >
      <div className="w-full max-w-lg max-h-[94vh] overflow-y-auto rounded-3xl bg-slate-900 border-2 border-amber-600/50 p-4 sm:p-6 shadow-2xl shadow-amber-950/60 flex flex-col items-center text-center">
        {/* Snake Image Emblem without top overlay badge */}
        <div className="relative mb-2 flex items-center justify-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-amber-500/70 p-0.5 bg-gradient-to-tr from-amber-600 via-rose-600 to-emerald-500 shadow-xl shadow-amber-950/60 shrink-0">
            <img
              src={titleSnakeImage}
              alt="Hungry Viper"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
          Hungry Viper
        </h1>
        <p className="text-xs sm:text-sm text-amber-300 font-semibold mb-1">
          {selectedFlora} &bull; Fixed 5-Segment Snake
        </p>
        <div className="w-full rounded-xl bg-slate-950/60 border border-slate-800 p-2 mb-3 text-[11px] text-slate-300 space-y-0.5">
          <div className="font-semibold text-emerald-300">
            Lvl 1: Frogs 🐸 &bull; Lvl 2: Ducklings 🦆 &bull; Lvl 3: Chicks 🐥 &bull; Lvl 4: White Mice 🐭 &bull; Lvl 5: Tortoises 🐢
          </div>
          <div className="text-[10px] text-amber-200/90 font-medium">
            ⚡ Lvl 4 & 5: Eat strawberries for <strong>2-block speed boost</strong> to hunt prey quickly!
          </div>
        </div>

        {/* Level Progression Selector: Starts from Level 1 */}
        <div className="w-full mb-3">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Levels (Complete previous to unlock)
            </span>
            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
              <span>{selectedPreyEmoji}</span>
              <span>Lvl {selectedLevel}: +{frogsPerWave} {selectedPreyName.toLowerCase()} / {waveInterval}s</span>
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {LEVELS.map((lvl) => {
              const count = getFrogsPerWaveForLevel(lvl);
              const isSelected = selectedLevel === lvl;
              const isLocked = lvl > unlockedLevel;
              const lvlColor = LEVEL_COLOR_MAP[lvl];
              const preyEmoji = getPreyEmojiForLevel(lvl);
              const preyName = getPreyNameForLevel(lvl);

              if (isLocked) {
                return (
                  <div
                    key={lvl}
                    className="py-2 px-1 rounded-xl border border-slate-800/80 bg-slate-950/40 text-slate-600 flex flex-col items-center justify-center cursor-not-allowed select-none relative group"
                    title={`Complete Level ${lvl - 1} to unlock Level ${lvl}!`}
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-500 mb-0.5" />
                    <span className="text-xs font-bold text-slate-500">Lvl {lvl}</span>
                    <span className="text-[9px] text-slate-600 font-medium">{preyEmoji} Locked</span>
                  </div>
                );
              }

              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onSelectLevel(lvl)}
                  className={`py-2 px-1 rounded-xl border-2 transition-all flex flex-col items-center justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-amber-600 border-amber-300 text-white shadow-lg shadow-amber-600/40 scale-102 font-black'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1 mb-0.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/40 inline-block shrink-0"
                      style={{ backgroundColor: lvlColor.dot }}
                    />
                    <span className="text-xs sm:text-sm font-black">Lvl {lvl}</span>
                  </div>
                  <span
                    className={`text-[10px] flex items-center gap-0.5 ${
                      isSelected ? 'text-amber-100 font-bold' : 'text-emerald-400'
                    }`}
                  >
                    <span>{preyEmoji}</span>
                    <span>+{count}/{waveInterval}s</span>
                  </span>
                  <span
                    className={`text-[9px] font-semibold ${
                      isSelected ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {lvlColor.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty Setting: Adjusts Snake Base Speed & Frequency of Enemy Spawns */}
        <div className="w-full mb-3.5">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-amber-400" />
              <span>Difficulty (Snake Speed &amp; Spawn Pace)</span>
            </span>
            <span className="text-[10px] font-bold text-amber-300">
              {difficultyConfig.snakeStepIntervalMs}ms speed &bull; {waveInterval}s waves
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((diffKey) => {
              const cfg = DIFFICULTY_CONFIGS[diffKey];
              const isSelected = selectedDifficulty === diffKey;

              const activeColors =
                diffKey === 'easy'
                  ? 'bg-emerald-950/80 border-emerald-400 text-white shadow-lg shadow-emerald-950/50'
                  : diffKey === 'hard'
                  ? 'bg-rose-950/80 border-rose-400 text-white shadow-lg shadow-rose-950/50'
                  : 'bg-amber-950/80 border-amber-400 text-white shadow-lg shadow-amber-950/50';

              return (
                <button
                  key={diffKey}
                  type="button"
                  onClick={() => onSelectDifficulty(diffKey)}
                  className={`py-2 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                    isSelected
                      ? `${activeColors} scale-102 font-black`
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-xs">{diffKey === 'easy' ? '🐢' : diffKey === 'hard' ? '⚡' : '🐍'}</span>
                    <span className="text-xs sm:text-sm font-black">{cfg.name}</span>
                  </div>
                  <span
                    className={`text-[9px] font-bold uppercase tracking-wide ${
                      isSelected
                        ? diffKey === 'easy'
                          ? 'text-emerald-300'
                          : diffKey === 'hard'
                          ? 'text-rose-300'
                          : 'text-amber-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {cfg.tagline}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">
                    {cfg.snakeStepIntervalMs}ms &bull; {cfg.waveIntervalSeconds}s
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-1.5 px-1 text-[10px] text-slate-400 text-left">
            <span className="text-amber-300 font-semibold">{difficultyConfig.name} Mode:</span> {difficultyConfig.description}
          </p>
        </div>

        {/* Game Mode Selector (2 Min / 5 Min) */}
        <div className="w-full mb-4">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 text-left px-1">
            Game Duration Option
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {/* 2 Min Mode */}
            <button
              type="button"
              onClick={() => onSelectMode('2min')}
              className={`p-2.5 rounded-2xl border-2 transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                selectedMode === '2min'
                  ? 'bg-amber-950/70 border-amber-500 text-white shadow-lg shadow-amber-900/40'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-black text-sm">
                <Timer className="w-4 h-4 text-amber-400" />
                <span>2 Min Sprint</span>
              </div>
              <span className="text-[10px] text-amber-200/80">
                {maxWaves2Min} waves ({frogsPerWave * maxWaves2Min} {selectedPreyName.toLowerCase()} max &bull; /{waveInterval}s)
              </span>
              <div className="flex items-center gap-1 text-[10px] text-amber-300 font-bold mt-0.5">
                <Trophy className="w-3 h-3" />
                <span>Best: {highScore2Min} pts</span>
              </div>
            </button>

            {/* 5 Min Mode */}
            <button
              type="button"
              onClick={() => onSelectMode('5min')}
              className={`p-2.5 rounded-2xl border-2 transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                selectedMode === '5min'
                  ? 'bg-amber-950/70 border-amber-500 text-white shadow-lg shadow-amber-900/40'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5 font-black text-sm">
                <Timer className="w-4 h-4 text-emerald-400" />
                <span>5 Min Marathon</span>
              </div>
              <span className="text-[10px] text-emerald-200/80">
                {maxWaves5Min} waves ({frogsPerWave * maxWaves5Min} {selectedPreyName.toLowerCase()} max &bull; /{waveInterval}s)
              </span>
              <div className="flex items-center gap-1 text-[10px] text-amber-300 font-bold mt-0.5">
                <Trophy className="w-3 h-3" />
                <span>Best: {highScore5Min} pts</span>
              </div>
            </button>
          </div>
        </div>

        {/* Start Game CTA */}
        <button
          type="button"
          data-start="true"
          onClick={onStartGame}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-rose-600 to-amber-600 hover:from-amber-500 hover:to-rose-500 active:scale-95 text-white font-black text-base sm:text-lg tracking-wide uppercase transition-all shadow-xl shadow-amber-700/40 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>
            Start Level {selectedLevel} ({selectedMode === '2min' ? '2 Min' : '5 Min'} &bull; {difficultyConfig.name})
          </span>
          <Sparkles className="w-4 h-4 text-amber-300" />
        </button>

        {/* Android App Installation CTA */}
        {onOpenAndroidModal && (
          <button
            type="button"
            onClick={onOpenAndroidModal}
            className="w-full mt-2 py-2.5 px-4 rounded-xl bg-slate-950/80 hover:bg-emerald-950/60 border border-emerald-500/40 hover:border-emerald-500/70 text-emerald-300 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Install on Android Phone / Tablet (Android 10+)</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold uppercase">
              WebAPK
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
