import React, { useState } from 'react';
import { X, ShieldCheck, Sliders, RefreshCw } from 'lucide-react';
import type { SettingsConfig } from '../types';
import { CalibrationModal } from './CalibrationModal';

interface SettingsPanelProps {
  settings: SettingsConfig;
  onUpdateSettings: (newSettings: Partial<SettingsConfig>) => void;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdateSettings,
  onClose
}) => {
  const [showRecalibrateModal, setShowRecalibrateModal] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="flex h-full w-full max-w-md flex-col bg-slate-900 border-l border-slate-800 shadow-2xl overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center space-x-2">
            <Sliders className="h-5 w-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Application Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Section 1: AI Calibration & Sensitivity */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              AI Calibration & Sensitivity
            </h3>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-white">Posture & Eye Baseline</span>
                  <p className="text-xs text-slate-400">Calibrate neutral posture and eye EAR</p>
                </div>
                <button
                  onClick={() => setShowRecalibrateModal(true)}
                  className="flex items-center space-x-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Recalibrate</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">Detection Sensitivity</label>
              <select
                value={settings.sensitivity}
                onChange={(e) =>
                  onUpdateSettings({ sensitivity: e.target.value as 'low' | 'medium' | 'high' })
                }
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200"
              >
                <option value="low">Low (Tolerant to natural head movements)</option>
                <option value="medium">Medium (Balanced focus enforcement)</option>
                <option value="high">High (Strict attention requirement)</option>
              </select>
            </div>
          </div>

          {/* Section 2: Auto Pause & Temporal Logic */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Smart Auto Pause
            </h3>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <div>
                <span className="text-sm font-semibold text-white">Enable YouTube Auto-Pause</span>
                <p className="text-xs text-slate-400">Pause video on sustained distraction</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableAutoPause}
                onChange={(e) => onUpdateSettings({ enableAutoPause: e.target.checked })}
                className="h-5 w-5 rounded border-slate-700 bg-slate-900 text-amber-600 focus:ring-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span>Warning Duration Threshold</span>
                <span className="text-amber-400">{settings.warningDurationSec} seconds</span>
              </div>
              <input
                type="range"
                min="2"
                max="10"
                value={settings.warningDurationSec}
                onChange={(e) => onUpdateSettings({ warningDurationSec: parseInt(e.target.value) })}
                className="mt-2 w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span>Auto Pause Duration Threshold</span>
                <span className="text-amber-400">{settings.autoPauseDurationSec} seconds</span>
              </div>
              <input
                type="range"
                min="5"
                max="20"
                value={settings.autoPauseDurationSec}
                onChange={(e) => onUpdateSettings({ autoPauseDurationSec: parseInt(e.target.value) })}
                className="mt-2 w-full accent-amber-500"
              />
            </div>
          </div>

          {/* Section 3: Audio Alerts */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Audio Feedback
            </h3>

            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <div>
                <span className="text-sm font-semibold text-white">Alert Audio Chime</span>
                <p className="text-xs text-slate-400">Play web sound on warning & auto pause</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableAudioAlert}
                onChange={(e) => onUpdateSettings({ enableAudioAlert: e.target.checked })}
                className="h-5 w-5 rounded border-slate-700 bg-slate-900 text-cyan-600 focus:ring-cyan-500"
              />
            </div>

            {settings.enableAudioAlert && (
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Alert Volume</span>
                  <span className="text-cyan-400">{Math.round(settings.audioVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.audioVolume}
                  onChange={(e) => onUpdateSettings({ audioVolume: parseFloat(e.target.value) })}
                  className="mt-2 w-full accent-cyan-500"
                />
              </div>
            )}
          </div>

          {/* Section 4: Privacy & Security Guarantee */}
          <div className="rounded-xl border border-emerald-800/40 bg-emerald-950/20 p-4">
            <div className="flex items-start space-x-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Privacy-First Design
                </h4>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Camera processing happens locally in your browser whenever possible. FocusGuard AI does not need to upload webcam footage to a server.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showRecalibrateModal && (
        <CalibrationModal
          onComplete={() => setShowRecalibrateModal(false)}
          onCancel={() => setShowRecalibrateModal(false)}
        />
      )}
    </div>
  );
};
