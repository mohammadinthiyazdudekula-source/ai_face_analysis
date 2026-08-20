import React from 'react';
import { Award, X } from 'lucide-react';
import type { SessionMetrics } from '../types';
import { formatTimeDetailed } from '../utils/format';

interface SessionSummaryModalProps {
  metrics: SessionMetrics;
  focusRate: number;
  onClose: () => void;
}

export const SessionSummaryModal: React.FC<SessionSummaryModalProps> = ({
  metrics,
  focusRate,
  onClose
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl ring-1 ring-slate-700/50">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30">
            <Award className="h-8 w-8" />
          </div>

          <h2 className="mt-4 text-2xl font-black text-white">Session Complete!</h2>
          <p className="mt-1 text-xs text-slate-400">Great job staying guarded by AI.</p>

          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-4 text-left">
            <div className="flex justify-between items-center py-2 border-b border-slate-800/80">
              <span className="text-xs text-slate-400">Total Duration:</span>
              <span className="text-sm font-bold text-white">
                {formatTimeDetailed(metrics.totalSeconds)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-slate-800/80">
              <span className="text-xs text-slate-400">Focus Efficiency Rate:</span>
              <span className="text-sm font-bold text-emerald-400">{focusRate}%</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-slate-800/80">
              <span className="text-xs text-slate-400">Distractions Recorded:</span>
              <span className="text-sm font-bold text-amber-400">{metrics.distractionCount}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-slate-800/80">
              <span className="text-xs text-slate-400">Drowsiness Events:</span>
              <span className="text-sm font-bold text-orange-400">{metrics.drowsinessCount}</span>
            </div>

            <div className="flex justify-between items-center py-2">
              <span className="text-xs text-slate-400">Auto Pauses Triggered:</span>
              <span className="text-sm font-bold text-rose-400">{metrics.autoPauseCount}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-6 flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
          >
            <span>Close & Start New Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
