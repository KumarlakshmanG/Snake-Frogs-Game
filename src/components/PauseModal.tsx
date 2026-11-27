import React from 'react';
import { Play, RotateCcw, Home } from 'lucide-react';
import { GameMode } from '../game/types';

interface PauseModalProps {
  score: number;
  timeRemaining: number;
  mode: GameMode;
  onResume: () => void;
  onRestart: () => void;
  onGoToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  score,
  mode,
  onResume,
  onRestart,
  onGoToTitle,
}) => {
  return (
    <div
      data-testid="pause-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border-2 border-slate-700 p-6 shadow-2xl flex flex-col items-center text-center">
        <h2 className="text-2xl font-black text-white tracking-tight uppercase mb-1">
          Game Paused
        </h2>
        <p className="text-xs text-slate-400 mb-5">
          Mode: {mode === '2min' ? '2-Minute Sprint' : '5-Minute Marathon'} · Score: {score}
        </p>

        <div className="w-full space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3.5 px-4 rounded-2xl bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-black text-base uppercase transition-all shadow-lg shadow-amber-900/40 flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Resume Hunt</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-sm transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>Restart Match</span>
          </button>

          <button
            type="button"
            onClick={onGoToTitle}
            className="w-full py-3 px-4 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-300 font-bold text-sm transition-all flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>Title Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
