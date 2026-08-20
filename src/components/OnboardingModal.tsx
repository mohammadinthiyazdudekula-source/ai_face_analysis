import React, { useState } from 'react';
import { Camera, CheckCircle2, ShieldCheck, ArrowRight, UserCheck, AlertTriangle, Sparkles } from 'lucide-react';

interface OnboardingModalProps {
  onComplete: () => void;
  onRequestCamera: () => Promise<void>;
  onEnableDemoMode: () => void;
  isCameraActive: boolean;
  isFaceDetected: boolean;
  cameraError: string | null;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onComplete,
  onRequestCamera,
  onEnableDemoMode,
  isCameraActive,
  isFaceDetected,
  cameraError
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isGranting, setIsGranting] = useState(false);

  const handleGrantCamera = async () => {
    setIsGranting(true);
    await onRequestCamera();
    setIsGranting(false);
    setStep(2);
  };

  const handleBypassWithDemo = () => {
    onEnableDemoMode();
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl ring-1 ring-slate-700/50">
        <div className="border-b border-slate-800 bg-slate-950/50 px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Setup Calibration ({step}/3)
            </span>
            <div className="flex space-x-1.5">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-8 rounded-full transition-colors ${
                    step >= s ? 'bg-indigo-500' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {step === 1 && (
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/30">
                <Camera className="h-8 w-8" />
              </div>
              <h2 className="mt-6 text-2xl font-bold text-white">Welcome to FocusGuard AI</h2>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                FocusGuard AI requires webcam access to track your attention and eye state in real time while watching YouTube videos.
              </p>
              <div className="mt-6 rounded-xl bg-slate-950/60 p-4 text-left border border-slate-800">
                <div className="flex items-start space-x-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300">
                    <strong className="text-white">Strict Privacy Guarantee:</strong> All face processing happens 100% locally in your browser using MediaPipe WebAssembly. No video or biometric data is stored or transmitted.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button
                  onClick={handleGrantCamera}
                  disabled={isGranting}
                  className="flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
                >
                  <span>{isGranting ? 'Requesting Access...' : 'Allow Camera & Calibrate'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={handleBypassWithDemo}
                  className="flex w-full items-center justify-center space-x-2 rounded-xl bg-slate-800/80 px-6 py-2.5 text-xs font-semibold text-amber-300 border border-amber-500/30 hover:bg-slate-800 hover:text-white transition-all"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>No Camera? Launch Developer Demo Mode</span>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/30">
                <UserCheck className="h-8 w-8" />
              </div>
              <h2 className="mt-6 text-2xl font-bold text-white">Position Yourself</h2>
              <p className="mt-2 text-sm text-slate-400">
                Center your face clearly in front of the camera under good lighting.
              </p>

              <div className="mt-6 flex flex-col items-center justify-center rounded-xl bg-slate-950 p-6 border border-slate-800">
                {cameraError ? (
                  <div className="flex flex-col items-center text-center space-y-3">
                    <AlertTriangle className="h-8 w-8 text-rose-400" />
                    <p className="text-xs font-semibold text-rose-300 max-w-xs">{cameraError}</p>
                    <div className="rounded-lg bg-slate-900 p-3 text-[11px] text-slate-400 text-left space-y-1">
                      <p>💡 <strong>Troubleshooting Steps:</strong></p>
                      <p>1. Check if the camera icon in your browser URL bar is blocked.</p>
                      <p>2. Close other apps using your camera (Zoom, Teams, Skype).</p>
                    </div>
                  </div>
                ) : isCameraActive ? (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="flex items-center space-x-2 text-emerald-400">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="text-sm font-medium">Camera Feed Connected</span>
                    </div>
                    {isFaceDetected ? (
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
                        ✓ Primary Face Landmark Mesh Locks
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/30 animate-pulse">
                        Searching for face...
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">Connecting to webcam stream...</p>
                )}
              </div>

              <div className="mt-8 flex flex-col gap-3">
                {cameraError ? (
                  <>
                    <button
                      onClick={handleGrantCamera}
                      className="flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      <span>Retry Camera Access</span>
                    </button>
                    <button
                      onClick={handleBypassWithDemo}
                      className="flex w-full items-center justify-center space-x-2 rounded-xl bg-amber-600/20 px-6 py-3 text-xs font-bold text-amber-300 border border-amber-500/40 hover:bg-amber-600/30"
                    >
                      <Sparkles className="h-4 w-4 text-amber-400" />
                      <span>Continue with Developer Demo Mode</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setStep(3)}
                    disabled={!isCameraActive}
                    className="flex w-full items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 disabled:opacity-50 transition-all"
                  >
                    <span>Continue to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="mt-6 text-2xl font-bold text-white">You're All Set!</h2>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                FocusGuard AI is ready to monitor your YouTube focus sessions. Paste any YouTube video link to start.
              </p>
              <button
                onClick={onComplete}
                className="mt-8 flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:opacity-95 transition-all"
              >
                <span>Launch Focus Guardian</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
