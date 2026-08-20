import React from 'react';
import type { AttentionState } from '../types';

interface FocusScoreCardProps {
  score: number;
  state: AttentionState;
}

export const FocusScoreCard: React.FC<FocusScoreCardProps> = ({ score, state }) => {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let strokeColor = '#10b981';
  let badgeBg = 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/30';

  if (state === 'DISTRACTED') {
    strokeColor = '#f59e0b';
    badgeBg = 'bg-amber-500/10 text-amber-400 ring-amber-500/30';
  } else if (state === 'DROWSY') {
    strokeColor = '#f97316';
    badgeBg = 'bg-orange-500/10 text-orange-400 ring-orange-500/30';
  } else if (state === 'AWAY') {
    strokeColor = '#ef4444';
    badgeBg = 'bg-rose-500/10 text-rose-400 ring-rose-500/30';
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
        Focus Score Index
      </span>

      <div className="relative flex items-center justify-center">
        <svg className="h-32 w-32 transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="#1e293b"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke={strokeColor}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>

        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-3xl font-black tracking-tight text-white">{score}</span>
          <span className="text-[10px] font-semibold text-slate-400">/ 100</span>
        </div>
      </div>

      <div className={`mt-3 rounded-full px-3 py-0.5 text-xs font-bold ring-1 ${badgeBg}`}>
        {state}
      </div>
    </div>
  );
};
