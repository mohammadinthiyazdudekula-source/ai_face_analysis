import React from 'react';
import { Eye, Compass, Smile, UserCheck, Activity } from 'lucide-react';
import type { VisionAnalysis } from '../types';

interface RealtimeMetricsProps {
  analysis: VisionAnalysis;
}

export const RealtimeMetrics: React.FC<RealtimeMetricsProps> = ({ analysis }) => {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Activity className="h-4 w-4 text-cyan-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Real-Time AI Telemetry
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-500">Live Ingestion</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Focus Score</span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-lg font-black text-white">{analysis.smoothedScore}%</span>
            <span className="text-[10px] text-slate-500">Smoothed</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Current State</span>
          <div className="mt-1 text-sm font-bold truncate">
            {analysis.state === 'FOCUSED' && <span className="text-emerald-400">Focused</span>}
            {analysis.state === 'DISTRACTED' && <span className="text-amber-400">Distracted</span>}
            {analysis.state === 'DROWSY' && <span className="text-orange-400">Drowsy</span>}
            {analysis.state === 'AWAY' && <span className="text-rose-400">Away</span>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Face Detected</span>
          <div className="mt-1 flex items-center space-x-1.5 text-sm font-bold">
            <UserCheck className="h-3.5 w-3.5 text-slate-400" />
            <span className={analysis.faceDetected ? 'text-emerald-400' : 'text-rose-400'}>
              {analysis.faceDetected ? `Yes (${analysis.faceCount})` : 'No'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Eyes State</span>
          <div className="mt-1 flex items-center justify-between text-xs font-bold text-slate-200">
            <div className="flex items-center space-x-1">
              <Eye className="h-3.5 w-3.5 text-cyan-400" />
              <span>{analysis.eye.state}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              EAR: {analysis.eye.avgEar.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Head Direction</span>
          <div className="mt-1 flex items-center justify-between text-xs font-bold text-slate-200">
            <div className="flex items-center space-x-1">
              <Compass className="h-3.5 w-3.5 text-indigo-400" />
              <span>{analysis.head.direction}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              Y:{analysis.head.yaw}° P:{analysis.head.pitch}°
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <span className="text-[10px] font-semibold text-slate-400">Drowsiness</span>
          <div className="mt-1 flex items-center justify-between text-xs font-bold text-slate-200">
            <div className="flex items-center space-x-1">
              <Smile className="h-3.5 w-3.5 text-purple-400" />
              <span>{analysis.yawn.drowsinessLevel}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              MAR: {analysis.yawn.mar.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
