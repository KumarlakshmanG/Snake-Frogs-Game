import React from 'react';
import { RotateCcw, Home, Clock, Award } from 'lucide-react';
import { GameMode, Level } from '../game/types';
import { getPreyNameForLevel, getPreyEmojiForLevel } from '../game/rules';

interface DefeatModalProps {
  score: number;
  frogsEaten: number;
  frogsRemaining: number;
  level: Level;
  mode: GameMode;
  reason?: 'time_up' | 'self_bite';
  onTryAgain: () => void;
  onGoToTitle: () => void;
}

export const DefeatModal: React.FC<DefeatModalProps> = ({
  score,
  frogsEaten,
  frogsRemaining,
  level,
  mode,
  reason = 'time_up',
  onTryAgain,
  onGoToTitle,
}) => {
  const isSelfBite = reason === 'self_bite';
  const preyName = getPreyNameForLevel(level);
  const preyEmoji = getPreyEmojiForLevel(level);
  const singularPrey = level === 2 ? 'duckling' : level === 3 ? 'chick' : 'frog';
  const pluralPrey = preyName.toLowerCase();

  return (
    <div
      data-testid="defeat-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-rose-500/60 p-6 sm:p-8 shadow-2xl shadow-rose-950/60 flex flex-col items-center text-center">
        {/* Skull / Snake bite icon */}
        <div className="w-20 h-20 rounded-full bg-rose-950/80 border-2 border-rose-500 flex items-center justify-center text-4xl mb-3 shadow-lg shadow-rose-500/30 animate-pulse">
          {isSelfBite ? '💥' : '⏳'}
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-rose-400 tracking-tight uppercase">
          {isSelfBite ? `Level ${level}: Self-Bite!` : `Level ${level}: Time's Up!`}
        </h2>
        <p className="text-sm font-semibold text-rose-200 mb-4">
          {isSelfBite
            ? 'The snake bit its own body! Game over.'
            : `${frogsRemaining} ${frogsRemaining === 1 ? `${singularPrey} escaped` : `${pluralPrey} escaped`} before the timer expired!`}
        </p>

        {/* Info Note */}
        <div className="w-full rounded-2xl bg-rose-950/40 border border-rose-500/30 p-3 mb-5 text-xs text-rose-300">
          {isSelfBite
            ? 'Watch your turns! Avoid slithering into your own 5-segment tail and body.'
            : `Rule: You must eat all ${pluralPrey} before the timer reaches 00:00 to win!`}
        </div>

        {/* Stats Grid */}
        <div className="w-full grid grid-cols-2 gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Score (+10/ea)
            </span>
            <div className="text-2xl font-black font-mono text-amber-300">
              {score}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {preyName} Caught
            </span>
            <div className="flex items-center gap-1 text-2xl font-black font-mono text-emerald-400">
              <Award className="w-5 h-5 text-emerald-400" />
              <span>{frogsEaten}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onTryAgain}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-rose-600 to-amber-600 hover:from-amber-500 hover:to-rose-500 active:scale-95 text-white font-black text-base tracking-wide uppercase transition-all shadow-xl shadow-amber-900/40 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Try Again ({mode === '2min' ? '2 Min' : '5 Min'})</span>
          </button>

          <button
            type="button"
            onClick={onGoToTitle}
            className="w-full py-3 px-6 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>Change Mode / Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
