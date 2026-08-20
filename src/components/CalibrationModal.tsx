import React, { useEffect, useState } from 'react';
import { Eye, CheckCircle2 } from 'lucide-react';
import { calibrationManager } from '../vision/calibration';
import type { CalibrationData } from '../types';

interface CalibrationModalProps {
  onComplete: (data: CalibrationData) => void;
  onCancel?: () => void;
}

export const CalibrationModal: React.FC<CalibrationModalProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [data, setData] = useState<CalibrationData | null>(null);

  useEffect(() => {
    calibrationManager.startCalibration();

    const interval = setInterval(() => {
      const p = calibrationManager.getCalibrationProgress();
      setProgress(p);

      if (p >= 100) {
        clearInterval(interval);
        const result = calibrationManager.finishCalibration();
        setData(result);
        setIsDone(true);
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl ring-1 ring-slate-700/50 p-6 sm:p-8 text-center">
        {!isDone ? (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/30">
              <Eye className="h-8 w-8 animate-pulse" />
            </div>

            <h3 className="mt-4 text-2xl font-bold text-white">Baseline Calibration</h3>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Look directly at the screen in your normal posture for 3 seconds.
            </p>

            <div className="mt-6">
              <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
                <span>Calibrating Geometry...</span>
                <span className="text-cyan-400">{progress}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="mt-4 text-2xl font-bold text-white">Calibration Complete!</h3>
            <p className="mt-1 text-xs text-slate-300">
              Your baseline eye openness and head posture have been locked.
            </p>

            {data && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3 text-left space-y-1 text-xs font-mono text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Baseline EAR:</span>
                  <span className="text-cyan-300">{data.baselineAvgEar}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Baseline Pitch/Yaw:</span>
                  <span className="text-indigo-300">
                    P:{data.baselinePitch}° Y:{data.baselineYaw}°
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={() => data && onComplete(data)}
              className="mt-6 flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-indigo-500 transition-all"
            >
              <span>Save & Continue</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
