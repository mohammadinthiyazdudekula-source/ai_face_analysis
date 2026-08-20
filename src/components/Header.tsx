import React from 'react';
import { Camera, Settings, ShieldCheck, Eye, Terminal } from 'lucide-react';
import type { SettingsConfig } from '../types';

interface HeaderProps {
  isCameraActive: boolean;
  isMonitoring: boolean;
  onOpenSettings: () => void;
  onToggleDebug: () => void;
  isDebugOpen: boolean;
  settings: SettingsConfig;
}

export const Header: React.FC<HeaderProps> = ({
  isCameraActive,
  isMonitoring,
  onOpenSettings,
  onToggleDebug,
  isDebugOpen,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center space-x-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
            <svg
              className="h-6 w-6 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 9a3 3 0 0 1 3 3" />
            </svg>
            <div className="absolute -bottom-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-slate-950" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                FocusGuard <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
              </h1>
              <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs font-semibold text-indigo-400 ring-1 ring-indigo-500/20">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Stay focused. Let AI guard your attention.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="flex items-center space-x-2 rounded-lg bg-slate-900/80 px-3 py-1.5 ring-1 ring-slate-800">
            <Camera className={`h-4 w-4 ${isCameraActive ? 'text-emerald-400' : 'text-slate-500'}`} />
            <span className="text-xs font-medium text-slate-300 hidden md:inline">
              {isCameraActive ? 'Camera Active' : 'Camera Off'}
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                isCameraActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'
              }`}
            />
          </div>

          <div className="flex items-center space-x-2 rounded-lg bg-slate-900/80 px-3 py-1.5 ring-1 ring-slate-800">
            <Eye className={`h-4 w-4 ${isMonitoring ? 'text-cyan-400' : 'text-slate-500'}`} />
            <span className="text-xs font-medium text-slate-300 hidden md:inline">
              {isMonitoring ? 'AI Monitoring' : 'Idle'}
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                isMonitoring ? 'bg-cyan-400 animate-ping' : 'bg-slate-600'
              }`}
            />
          </div>

          <div
            title="Privacy First: All webcam processing runs 100% locally in your browser WASM. No video leaves your device."
            className="flex items-center space-x-1.5 rounded-lg bg-emerald-950/40 px-2.5 py-1.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-800/50 hidden lg:flex"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Local WASM Privacy</span>
          </div>

          <button
            onClick={onToggleDebug}
            title="Toggle Developer Debug Panel"
            className={`rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors ${
              isDebugOpen ? 'bg-indigo-600/30 text-indigo-400 ring-1 ring-indigo-500/50' : ''
            }`}
          >
            <Terminal className="h-5 w-5" />
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center space-x-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-95"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
};
