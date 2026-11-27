import React from 'react';
import { RotateCcw, Trophy, Award, Sparkles, Home, ArrowRight } from 'lucide-react';
import { GameMode, Level } from '../game/types';
import { getPreyNameForLevel, getPreyEmojiForLevel } from '../game/rules';

interface VictoryModalProps {
  score: number;
  frogsEaten: number;
  level: Level;
  mode: GameMode;
  onPlayAgain: () => void;
  onNextLevel?: () => void;
  onGoToTitle: () => void;
  isNewHighScore: boolean;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  score,
  frogsEaten,
  level,
  mode,
  onPlayAgain,
  onNextLevel,
  onGoToTitle,
  isNewHighScore,
}) => {
  const preyName = getPreyNameForLevel(level);
  const preyEmoji = getPreyEmojiForLevel(level);

  return (
    <div
      data-testid="victory-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500/60 p-6 sm:p-8 shadow-2xl shadow-emerald-950/60 flex flex-col items-center text-center">
        {/* Crown / Trophy */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-950/80 border-2 border-emerald-400 flex items-center justify-center text-3xl sm:text-4xl mb-3 shadow-lg shadow-emerald-500/30 animate-bounce">
          👑
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight uppercase">
          Level {level} Cleared!
        </h2>
        <p className="text-sm font-semibold text-emerald-200 mb-3">
          You caught ALL the {preyName.toLowerCase()} {preyEmoji} by the end of the timer!
        </p>

        {isNewHighScore && (
          <div className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-black uppercase tracking-wider mb-4 flex items-center gap-1.5 animate-pulse">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>New High Score!</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="w-full grid grid-cols-2 gap-3 mb-5">
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Score
            </span>
            <div className="flex items-center gap-1 text-2xl font-black font-mono text-amber-300">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>{score}</span>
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
          {level < 5 && onNextLevel && (
            <button
              type="button"
              data-start="true"
              onClick={onNextLevel}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-600 via-rose-600 to-amber-600 hover:from-amber-500 hover:to-rose-500 active:scale-95 text-white font-black text-base tracking-wide uppercase transition-all shadow-xl shadow-amber-900/40 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Advance to Level {level + 1}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full py-3 px-6 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Level {level} ({mode === '2min' ? '2 Min' : '5 Min'})</span>
          </button>

          <button
            type="button"
            onClick={onGoToTitle}
            className="w-full py-2.5 px-6 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 active:scale-95 text-slate-400 hover:text-slate-200 font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>Back to Level Select</span>
          </button>
        </div>
      </div>
    </div>
  );
};
