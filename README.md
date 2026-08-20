# FocusGuard AI

> “Stay focused. Let AI guard your attention.”

FocusGuard AI is a production-quality, privacy-first web application that monitors your webcam stream while watching YouTube videos to estimate attention, distraction, drowsiness, and absence. When distraction or drowsiness persists beyond configurable thresholds, FocusGuard AI issues a warning countdown and automatically pauses YouTube video playback.

---

## Architecture Overview

```text
               [ Webcam Stream ]
                      │
                      ▼
           [ MediaPipe Landmarker ]
           (Local Browser WASM AI)
                      │
                      ▼
          ┌───────────────────────┐
          │   Vision Analyzers    │
          │ - Eye Aspect Ratio    │
          │ - Head Pose (Yaw/P/R) │
          │ - Yawn / Mouth Ratio  │
          └───────────┬───────────┘
                      │
                      ▼
          ┌───────────────────────┐
          │   Attention Engine    │
          │ - Weighted Metric Calc│
          │ - Score (0-100)       │
          │ - Exponential Smooth  │
          └───────────┬───────────┘
                      │
                      ▼
          ┌───────────────────────┐
          │     State Machine     │
          │ FOCUSED -> DISTRACTED │
          │  -> WARNING -> PAUSED │
          └───────────┬───────────┘
                      │
              ┌───────┴───────────────┐
              ▼                       ▼
   [ YouTube Player API ]   [ Session Analytics ]
   (Auto Pause & Resume)    (Live Telemetry & Graph)
```

---

## Features

- **Real-Time Eye Aspect Ratio (EAR)**: Precision 478-point landmark analysis tracking eye open state, partial closure, and blinking.
- **3D Head Orientation (Yaw / Pitch / Roll)**: Calculates looking direction (Left, Right, Up, Down) to identify when user looks away from the screen.
- **Yawn & Fatigue Detection**: Mouth Aspect Ratio (MAR) tracking combined with temporal eye closure tracking detects fatigue and drowsiness.
- **Smart YouTube Auto-Pause**: Embedded YouTube IFrame Player API integration pauses video playback when distraction or drowsiness persists.
- **Temporal Warning System**: Non-intrusive 5-second countdown banner before triggering auto-pause, allowing recovery without abrupt interruption.
- **Privacy-First Architecture**: 100% in-browser MediaPipe WebAssembly execution. Zero webcam frames or biometric data leave the user's browser.
- **Developer Demo & Debug Tools**: Toggleable Developer Demo Mode for simulating Distracted, Drowsy, and Away states without physical movement, plus live vision telemetry readout.
- **Session Performance Analytics**: Real-time breakdown of total duration, focus efficiency percentage, distraction counters, auto-pause counters, and live interactive SVG timeline graph.

---

## Tech Stack

- **Frontend Core**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Glassmorphism design tokens
- **Computer Vision**: MediaPipe Tasks Vision (`@mediapipe/tasks-vision` via WebAssembly)
- **Audio Synthesizer**: Web Audio API (Dependency-free alert chimes)
- **Icons**: Lucide React
- **Video Integration**: Official YouTube IFrame Player API
- **Testing**: Vitest, React Testing Library

---

## Installation & Running Locally

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Setup Commands

```bash
# Clone or navigate to directory
cd "c:/Users/Inthiyaz D/OneDrive/Desktop/ai face detection project"

# Install dependencies
npm install

# Run development server
npm run dev

# Run unit test suite
npx vitest run

# Build for production
npm run build
```

---

## Browser Permissions & Privacy

- **Camera Permission**: Requested only when starting a focus session or entering calibration onboarding.
- **100% Local Execution**: All computer vision inference runs locally in browser WASM. Webcam video tracks are never recorded, saved, or uploaded to any external server.

---

## Limitations

- **Lighting Conditions**: Requires moderate facial lighting for accurate landmark mesh identification.
- **Side Profiles & Occlusion**: Extreme side profile angles (>45° yaw) or heavy face coverage may reduce landmark confidence.
- **YouTube IFrame Restrictions**: Auto-pause control functions on embedded YouTube videos loaded via the YouTube IFrame API within FocusGuard AI. Direct manipulation of external `youtube.com` browser tabs is restricted by standard browser cross-origin security policies.

---

## License

MIT License © 2026 FocusGuard AI
