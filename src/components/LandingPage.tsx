import React from 'react';
import { Eye, Cpu, PauseCircle, LineChart, Sparkles, Play, CheckCircle2, Lock } from 'lucide-react';

interface LandingPageProps {
  onStartSession: () => void;
  onSeeHowItWorks: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartSession, onSeeHowItWorks }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-cyan-600/20 via-indigo-600/30 to-purple-600/20 blur-3xl opacity-70" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-24 text-center sm:px-6 lg:pt-24 lg:pb-32">
        <div className="inline-flex items-center space-x-2 rounded-full bg-indigo-500/10 px-4 py-1.5 ring-1 ring-indigo-500/30 backdrop-blur-md mb-8">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            Local Computer Vision AI Focus Guardian
          </span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
          FocusGuard <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">AI</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-xl font-medium text-indigo-200/90 sm:text-2xl">
          “Stay focused. Let AI guard your attention.”
        </p>

        <p className="mx-auto mt-6 max-w-3xl text-base text-slate-400 sm:text-lg leading-relaxed">
          FocusGuard AI uses real-time local WebAssembly computer vision to monitor your eye movement, head pose, and drowsiness while watching educational content on YouTube. Automatically warns and pauses video playback when your mind drifts.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            onClick={onStartSession}
            className="group relative flex items-center justify-center space-x-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 px-8 py-4 text-base font-bold text-white shadow-xl shadow-indigo-600/25 transition-all hover:scale-105 hover:shadow-indigo-500/40 active:scale-95"
          >
            <Play className="h-5 w-5 fill-current transition-transform group-hover:translate-x-0.5" />
            <span>Start Focus Session</span>
          </button>

          <button
            onClick={onSeeHowItWorks}
            className="flex items-center justify-center space-x-2 rounded-xl bg-slate-900/90 px-8 py-4 text-base font-semibold text-slate-300 ring-1 ring-slate-800 backdrop-blur-md transition-all hover:bg-slate-800 hover:text-white"
          >
            <span>See How It Works</span>
          </button>
        </div>

        <div className="mt-8 flex items-center justify-center space-x-2 text-xs text-slate-400">
          <Lock className="h-4 w-4 text-emerald-400" />
          <span>100% Private Browser Analysis • Zero Video Server Uploads</span>
        </div>
      </div>

      <div id="how-it-works" className="border-t border-slate-900 bg-slate-950/60 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              How FocusGuard AI Works
            </h2>
            <p className="mt-3 text-slate-400">
              Autonomous computer vision pipeline processing 478 face mesh landmarks in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Detect',
                desc: 'Accesses your webcam stream to detect your face with MediaPipe Face Landmarker.',
                icon: Eye,
                color: 'text-cyan-400'
              },
              {
                num: '02',
                title: 'Analyze',
                desc: 'Calculates Eye Aspect Ratio (EAR), Head Yaw/Pitch orientation, and Mouth opening (MAR).',
                icon: Cpu,
                color: 'text-indigo-400'
              },
              {
                num: '03',
                title: 'Understand',
                desc: 'Attention Engine calculates a smoothed score (0-100) classifying state into Focused, Distracted, Drowsy, or Away.',
                icon: LineChart,
                color: 'text-purple-400'
              },
              {
                num: '04',
                title: 'Protect',
                desc: 'If distraction or eye closure persists, FocusGuard issues a warning countdown and auto-pauses YouTube playback.',
                icon: PauseCircle,
                color: 'text-emerald-400'
              }
            ].map((step, idx) => (
              <div
                key={idx}
                className="relative rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-sm transition-all hover:border-slate-700 hover:bg-slate-900/80"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-slate-700">{step.num}</span>
                  <step.icon className={`h-7 w-7 ${step.color}`} />
                </div>
                <h3 className="mt-6 text-xl font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="py-20 bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Production-Grade Features
            </h2>
            <p className="mt-3 text-slate-400">
              Built for students, developers, researchers, and lifelong learners.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Real-time Eye Aspect Ratio (EAR)',
                desc: 'Precision landmark analysis detects eye open, partial closure, and blinking.'
              },
              {
                title: 'Head Orientation (Yaw / Pitch)',
                desc: 'Calculates 3D head direction to detect looking away left, right, up, or down.'
              },
              {
                title: 'Yawn & Drowsiness Alert',
                desc: 'Mouth Aspect Ratio (MAR) tracking detects fatigue and prolonged eye closures.'
              },
              {
                title: 'Smart YouTube Auto-Pause',
                desc: 'Direct YouTube Player IFrame API integration automatically pauses videos when attention drops.'
              },
              {
                title: 'Session Analytics & Timeline',
                desc: 'Track total focus time, distraction occurrences, and view live score timeline graphs.'
              },
              {
                title: 'Privacy-First Architecture',
                desc: 'Zero server uploads. 100% browser-based MediaPipe WebAssembly execution.'
              }
            ].map((feat, idx) => (
              <div
                key={idx}
                className="flex items-start space-x-4 rounded-xl border border-slate-800 bg-slate-900/30 p-5 ring-1 ring-slate-800/50"
              >
                <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-base font-semibold text-white">{feat.title}</h4>
                  <p className="mt-1 text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <p>© 2026 FocusGuard AI • Built with React, TypeScript & MediaPipe Tasks Vision</p>
      </footer>
    </div>
  );
};
