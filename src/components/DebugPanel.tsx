import React, { useEffect, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import type { VisionAnalysis, AttentionState, YouTubePlayerStatus } from '../types';
import { youtubeController } from '../youtube/youtubeController';

interface DebugPanelProps {
  analysis: VisionAnalysis;
  warningCountdown: number;
  isAutoPaused: boolean;
  demoModeState: AttentionState | null;
  onSetDemoMode: (state: AttentionState | null) => void;
  onClose: () => void;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  analysis,
  warningCountdown,
  isAutoPaused,
  demoModeState,
  onSetDemoMode,
  onClose
}) => {
  const [ytStatus, setYtStatus] = useState<YouTubePlayerStatus>(youtubeController.getPlayerStatus());

  useEffect(() => {
    const unsubscribe = youtubeController.subscribe((status) => {
      setYtStatus(status);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm rounded-2xl border border-indigo-500/40 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-md ring-1 ring-indigo-500/30 text-xs font-mono text-slate-200 animate-slideUp">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center space-x-2">
          <Terminal className="h-4 w-4 text-indigo-400" />
          <span className="font-bold text-white uppercase tracking-wider">AI Vision Live Debug Panel</span>
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Developer Demo Mode Banner */}
      <div className="mb-3 rounded-xl border border-amber-500/40 bg-amber-950/30 p-2.5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-bold text-amber-300 uppercase tracking-wide text-[10px]">
            DEVELOPER DEMO MODE
          </span>
          {demoModeState && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
              ACTIVE OVERRIDE
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onSetDemoMode(null)}
            className={`rounded px-2 py-1 text-[10px] font-bold ${
              demoModeState === null
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Real Camera Vision
          </button>
          <button
            onClick={() => onSetDemoMode('DISTRACTED')}
            className={`rounded px-2 py-1 text-[10px] font-bold ${
              demoModeState === 'DISTRACTED'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Simulate Distracted
          </button>
          <button
            onClick={() => onSetDemoMode('DROWSY')}
            className={`rounded px-2 py-1 text-[10px] font-bold ${
              demoModeState === 'DROWSY'
                ? 'bg-orange-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Simulate Drowsy
          </button>
          <button
            onClick={() => onSetDemoMode('AWAY')}
            className={`rounded px-2 py-1 text-[10px] font-bold ${
              demoModeState === 'AWAY'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Simulate Away
          </button>
        </div>
      </div>

      {/* Realtime Raw Debug Telemetry (Section 23 Specs) */}
      <div className="space-y-1 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 text-[11px]">
        <div className="flex justify-between">
          <span className="text-slate-400">Face Detected:</span>
          <span className={analysis.faceDetected ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
            {analysis.faceDetected ? 'YES' : 'NO'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Landmarks Detected:</span>
          <span className={analysis.landmarksDetected ? 'text-emerald-400' : 'text-rose-400'}>
            {analysis.landmarksDetected ? `YES (${analysis.landmarkCount} points)` : 'NO'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">FPS:</span>
          <span className="font-bold text-emerald-400">{analysis.fps}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Eyes State:</span>
          <span>{analysis.eye.state}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Left / Right EAR:</span>
          <span>
            L:{analysis.eye.leftEar.toFixed(3)} R:{analysis.eye.rightEar.toFixed(3)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Head Pitch / Yaw:</span>
          <span>
            P:{analysis.head.pitch}° Y:{analysis.head.yaw}°
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Looking Direction:</span>
          <span className={analysis.head.isLookingAway ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
            {analysis.head.isLookingAway ? 'AWAY' : 'SCREEN'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Mouth Ratio (MAR):</span>
          <span>{analysis.yawn.mar.toFixed(3)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Drowsiness Level:</span>
          <span className={analysis.yawn.drowsinessLevel === 'HIGH' ? 'text-rose-400 font-bold' : 'text-purple-300'}>
            {analysis.yawn.drowsinessLevel}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Attention Score:</span>
          <span className="font-bold text-cyan-300">{analysis.smoothedScore} / 100</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Attention State:</span>
          <span className="font-bold text-purple-300">{analysis.state}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Distraction Timer:</span>
          <span>{analysis.distractionTimerMs} ms</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Warning Status:</span>
          <span className={analysis.warningActive ? 'text-amber-400 font-bold' : 'text-slate-500'}>
            {analysis.warningActive ? `ON (${warningCountdown}s)` : 'OFF'}
          </span>
        </div>
        <div className="flex justify-between border-t border-slate-800 pt-1 mt-1">
          <span className="text-slate-400">YouTube Player Ready:</span>
          <span className={ytStatus.isReady ? 'text-emerald-400' : 'text-slate-500'}>
            {ytStatus.isReady ? 'YES' : 'NO'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">YouTube Player State:</span>
          <span className="font-bold text-indigo-300">{ytStatus.stateName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Auto Paused:</span>
          <span className={isAutoPaused ? 'text-amber-400 font-bold' : 'text-slate-500'}>
            {isAutoPaused ? 'YES' : 'NO'}
          </span>
        </div>
      </div>
    </div>
  );
};
