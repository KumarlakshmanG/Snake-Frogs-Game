import React, { useState } from 'react';
import { Volume2, VolumeX, Pause, Play, Trophy, Clock, Sparkles, Music, Layers, Smartphone } from 'lucide-react';
import {
  formatTime,
  getFrogsPerWaveForLevel,
  getPreyNameForLevel,
  getPreyEmojiForLevel,
  SNAKE_THEMES,
} from '../game/rules';
import { Difficulty, Level, SnakeColor } from '../game/types';

interface HUDProps {
  score: number;
  timeRemaining: number;
  frogsCount: number;
  level: Level;
  snakeColor: SnakeColor;
  waveIndex: number;
  maxWaves: number;
  nextWaveInSeconds: number;
  difficulty?: Difficulty;
  waveIntervalSeconds?: number;
  isPaused: boolean;
  isMuted: boolean;
  isMusicEnabled: boolean;
  isSpeedBoosted?: boolean;
  speedBoostSecondsLeft?: number;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenAndroidModal?: () => void;
  bannerMessage: string | null;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  timeRemaining,
  frogsCount,
  level,
  snakeColor,
  waveIndex,
  maxWaves,
  nextWaveInSeconds,
  difficulty = 'normal',
  waveIntervalSeconds = 30,
  isPaused,
  isMuted,
  isMusicEnabled,
  isSpeedBoosted = false,
  speedBoostSecondsLeft = 0,
  onTogglePause,
  onToggleMute,
  onToggleMusic,
  onOpenAndroidModal,
  bannerMessage,
}) => {
  const [isMusicBouncing, setIsMusicBouncing] = useState(false);
  const [isMuteBouncing, setIsMuteBouncing] = useState(false);

  const handleMusicClick = () => {
    setIsMusicBouncing(true);
    setTimeout(() => setIsMusicBouncing(false), 360);
    onToggleMusic();
  };

  const handleMuteClick = () => {
    setIsMuteBouncing(true);
    setTimeout(() => setIsMuteBouncing(false), 360);
    onToggleMute();
  };

  const isTimeUrgent = timeRemaining <= 15 && timeRemaining > 0;
  const frogsPerWave = getFrogsPerWaveForLevel(level);
  const preyName = getPreyNameForLevel(level);
  const preyEmoji = getPreyEmojiForLevel(level);
  const currentTheme = SNAKE_THEMES[snakeColor];

  const diffEmoji = difficulty === 'easy' ? '🐢' : difficulty === 'hard' ? '⚡' : '🐍';
  const diffColorClass =
    difficulty === 'easy'
      ? 'border-emerald-500/50 text-emerald-300 bg-emerald-950/60'
      : difficulty === 'hard'
      ? 'border-rose-500/50 text-rose-300 bg-rose-950/60'
      : 'border-amber-500/50 text-amber-300 bg-amber-950/60';

  return (
    <div className="w-full pointer-events-none select-none relative z-20">
      {/* Top Bar */}
      <div className="w-full flex items-center justify-between px-3 sm:px-6 py-2.5">
        {/* Top Left: Timer & Wave Info */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-300 ${
              isTimeUrgent
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse shadow-lg shadow-rose-900/40'
                : 'bg-slate-900/80 border-slate-700/70 text-slate-100 shadow-md'
            }`}
          >
            <Clock
              className={`w-4 h-4 sm:w-5 sm:h-5 ${isTimeUrgent ? 'text-rose-400' : 'text-amber-400'}`}
            />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                Time Left
              </span>
              <span
                data-testid="hud-timer"
                className="text-lg sm:text-2xl font-black font-mono tracking-tight tabular-nums leading-tight"
              >
                {formatTime(timeRemaining)}
              </span>
            </div>
          </div>

          {/* Level & Wave Badge */}
          <div className="hidden xs:flex flex-col justify-center px-2.5 py-1 rounded-xl bg-slate-900/80 border border-amber-600/40 text-[11px] text-slate-300 shadow-md">
            <div className="flex items-center gap-1 font-bold text-amber-300">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Level {level}</span>
              <span className="text-[10px] text-emerald-400 font-semibold">(+{frogsPerWave} {preyName.toLowerCase()}/{waveIntervalSeconds}s)</span>
            </div>
            {waveIndex < maxWaves ? (
              <span className="text-[10px] text-slate-400">
                Wave {waveIndex}/{maxWaves} &bull; Next in <strong className="text-emerald-400 tabular-nums">{nextWaveInSeconds}s</strong>
              </span>
            ) : (
              <span className="text-[10px] text-amber-400 font-bold">
                Wave {maxWaves}/{maxWaves} (Final Wave!)
              </span>
            )}
          </div>

          {/* Difficulty Setting Badge */}
          <div
            className={`hidden md:flex items-center gap-1 px-2 py-1 rounded-xl border text-[11px] font-bold shadow-md select-none ${diffColorClass}`}
            title={`Difficulty: ${difficulty.toUpperCase()}`}
          >
            <span>{diffEmoji}</span>
            <span className="capitalize">{difficulty}</span>
          </div>
        </div>

        {/* Center: Targets Counter (Mobile/Tablet Friendly) */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 shadow-md">
            <span className="text-base sm:text-lg animate-bounce" role="img" aria-label={preyName}>
              {preyEmoji}
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 leading-none">
                {preyName} Left
              </span>
              <span
                data-testid="hud-frogs-left"
                className="text-base sm:text-xl font-black font-mono tabular-nums leading-tight text-emerald-200"
              >
                {frogsCount}
              </span>
            </div>
          </div>

          {/* Automatically Assigned Snake Color Badge (Read-only, chosen by system) */}
          <div
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/70 text-slate-300 flex items-center gap-1.5 shadow-md select-none"
            title={`Level ${level} Snake: ${currentTheme.label} (Automatically assigned by system)`}
            data-testid="hud-snake-color-badge"
          >
            <span
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-black/50 shadow-sm shrink-0"
              style={{ backgroundColor: currentTheme.headColors[1] }}
            />
            <span className="hidden sm:inline text-[11px] font-bold capitalize">{snakeColor}</span>
          </div>

          {/* Speed Boost Active Indicator */}
          {isSpeedBoosted && (
            <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-rose-600 border border-rose-300 text-white flex items-center gap-1 shadow-lg shadow-rose-900/50 animate-pulse">
              <span className="text-xs">⚡</span>
              <span className="text-[10px] font-black uppercase tracking-wider hidden xs:inline">2-Block Speed</span>
              <span className="text-[10px] font-mono font-bold bg-rose-950/60 px-1 rounded">{speedBoostSecondsLeft}s</span>
            </div>
          )}

          {/* Water Music Toggle with tactile subtle bounce */}
          <button
            type="button"
            onClick={handleMusicClick}
            className={`p-2 rounded-xl border transition-all duration-200 active:scale-90 flex items-center gap-1 cursor-pointer ${
              isMusicBouncing ? 'animate-subtle-bounce shadow-lg shadow-amber-950/60' : ''
            } ${
              isMusicEnabled && !isMuted
                ? 'bg-amber-950/80 border-amber-500/60 text-amber-300 hover:bg-amber-900'
                : 'bg-slate-900/80 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
            aria-label={isMusicEnabled ? 'Pause Water Music' : 'Play Water Music'}
            title="Pond & Garden Ambience"
          >
            <Music className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Sound Mute Toggle with tactile subtle bounce */}
          <button
            type="button"
            onClick={handleMuteClick}
            className={`p-2 rounded-xl bg-slate-900/80 border border-slate-700/70 text-slate-300 hover:text-white hover:bg-slate-800 active:scale-90 transition-all duration-200 cursor-pointer ${
              isMuteBouncing ? 'animate-subtle-bounce shadow-lg shadow-rose-950/60' : ''
            }`}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />}
          </button>

          {/* Android App Install Button */}
          {onOpenAndroidModal && (
            <button
              type="button"
              onClick={onOpenAndroidModal}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 hover:text-emerald-300 active:scale-90 transition-all cursor-pointer shadow-md"
              title="Android App (Android 10+)"
              aria-label="Android App Installation"
            >
              <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onTogglePause}
            className="p-2 rounded-xl bg-slate-900/80 border border-slate-700/70 text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
            aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
          >
            {isPaused ? <Play className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Pause className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300" />}
          </button>
        </div>

        {/* Top Right: Score Display */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-amber-500/40 text-amber-300 shadow-md shadow-amber-950/20">
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            <div className="flex flex-col text-right">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400/80 leading-none">
                Score (+10/Target)
              </span>
              <span
                data-testid="hud-score"
                className="text-lg sm:text-2xl font-black font-mono tracking-tight tabular-nums leading-tight text-amber-300"
              >
                {score}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Center Notification Banner */}
      {bannerMessage && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-amber-950/95 border border-amber-500 text-amber-100 text-xs sm:text-sm font-bold shadow-xl shadow-amber-950/60 flex items-center gap-2 animate-bounce pointer-events-none">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{bannerMessage}</span>
        </div>
      )}
    </div>
  );
};
