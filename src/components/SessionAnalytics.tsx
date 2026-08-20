import React from 'react';
import { Play, RotateCcw, TrendingUp, StopCircle } from 'lucide-react';
import type { SessionMetrics } from '../types';
import { formatTimeDetailed } from '../utils/format';

interface SessionAnalyticsProps {
  metrics: SessionMetrics;
  focusPercentage: number;
  onStartSession: () => void;
  onPauseSession: () => void;
  onEndSession: () => void;
  onResetSession: () => void;
}

export const SessionAnalytics: React.FC<SessionAnalyticsProps> = ({
  metrics,
  focusPercentage,
  onStartSession,
  onPauseSession,
  onEndSession,
  onResetSession
}) => {
  const timelinePoints = metrics.timeline || [];
  const svgWidth = 400;
  const svgHeight = 100;

  const pointsString = timelinePoints.map((pt, idx) => {
    const x = (idx / Math.max(1, timelinePoints.length - 1)) * svgWidth;
    const y = svgHeight - (pt.score / 100) * svgHeight;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <TrendingUp className="h-4 w-4 text-indigo-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Session Performance Analytics
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          {!metrics.isActive ? (
            <button
              onClick={onStartSession}
              className="flex items-center space-x-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-emerald-500 transition-all"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Start Session</span>
            </button>
          ) : (
            <>
              {metrics.isPaused ? (
                <button
                  onClick={onStartSession}
                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Resume
                </button>
              ) : (
                <button
                  onClick={onPauseSession}
                  className="rounded-lg bg-amber-600/30 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-600/40"
                >
                  Pause
                </button>
              )}
              <button
                onClick={onEndSession}
                className="flex items-center space-x-1 rounded-lg bg-rose-600/30 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-600/40"
              >
                <StopCircle className="h-3.5 w-3.5" />
                <span>End</span>
              </button>
            </>
          )}
          <button
            onClick={onResetSession}
            title="Reset Session"
            className="rounded-lg bg-slate-800 p-1.5 text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Total Duration</span>
          <p className="mt-1 text-base font-black text-white">
            {formatTimeDetailed(metrics.totalSeconds)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Focus Efficiency</span>
          <p className="mt-1 text-base font-black text-emerald-400">{focusPercentage}%</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Distractions</span>
          <p className="mt-1 text-base font-black text-amber-400">{metrics.distractionCount}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Auto Pauses</span>
          <p className="mt-1 text-base font-black text-rose-400">{metrics.autoPauseCount}</p>
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-slate-400">
          <span>Time Allocation Breakdown</span>
          <span>Focused: {formatTimeDetailed(metrics.focusedSeconds)}</span>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-950 ring-1 ring-slate-800">
          {metrics.totalSeconds > 0 ? (
            <>
              <div
                style={{ width: `${(metrics.focusedSeconds / metrics.totalSeconds) * 100}%` }}
                className="bg-emerald-500 transition-all duration-300"
                title="Focused Time"
              />
              <div
                style={{ width: `${(metrics.distractedSeconds / metrics.totalSeconds) * 100}%` }}
                className="bg-amber-500 transition-all duration-300"
                title="Distracted Time"
              />
              <div
                style={{ width: `${(metrics.drowsySeconds / metrics.totalSeconds) * 100}%` }}
                className="bg-orange-500 transition-all duration-300"
                title="Drowsy Time"
              />
              <div
                style={{ width: `${(metrics.awaySeconds / metrics.totalSeconds) * 100}%` }}
                className="bg-rose-500 transition-all duration-300"
                title="Away Time"
              />
            </>
          ) : (
            <div className="w-full bg-slate-800" />
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-300">Live Attention Timeline</span>
          <span className="text-[10px] text-slate-500">Score 0 - 100</span>
        </div>
        <div className="relative h-24 w-full">
          {timelinePoints.length > 1 ? (
            <svg className="h-full w-full overflow-visible" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
              <line x1="0" y1="30" x2={svgWidth} y2="30" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.5" />
              <line x1="0" y1="60" x2={svgWidth} y2="60" stroke="#334155" strokeDasharray="3 3" strokeWidth="0.5" />

              <polyline
                fill="none"
                stroke="url(#timeline-gradient)"
                strokeWidth="2.5"
                points={pointsString}
              />
              <defs>
                <linearGradient id="timeline-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-slate-600">
              Gathering timeline telemetry...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
