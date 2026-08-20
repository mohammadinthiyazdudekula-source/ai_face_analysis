import { useState, useEffect, useCallback, useRef } from 'react';
import { useCamera } from './hooks/useCamera';
import { useAttention } from './hooks/useAttention';
import type { SettingsConfig, ToastMessage } from './types';
import { DEFAULT_TEMPORAL_CONFIG } from './attention/thresholds';

// Components
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { OnboardingModal } from './components/OnboardingModal';
import { WebcamPanel } from './components/WebcamPanel';
import { YouTubePlayerContainer } from './components/YouTubePlayerContainer';
import { FocusScoreCard } from './components/FocusScoreCard';
import { AttentionStatusCard } from './components/AttentionStatusCard';
import { RealtimeMetrics } from './components/RealtimeMetrics';
import { SessionAnalytics } from './components/SessionAnalytics';
import { SettingsPanel } from './components/SettingsPanel';
import { DebugPanel } from './components/DebugPanel';
import { ToastContainer } from './components/Toast';
import { SessionSummaryModal } from './components/SessionSummaryModal';

export function App() {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const hasAutoStartedRef = useRef(false);

  const [settings, setSettings] = useState<SettingsConfig>(() => {
    try {
      const saved = localStorage.getItem('focusguard_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return {
      enableMonitoring: true,
      cameraDeviceId: '',
      sensitivity: 'medium',
      enableAutoPause: true,
      warningDurationSec: DEFAULT_TEMPORAL_CONFIG.warningDurationSec,
      autoPauseDurationSec: DEFAULT_TEMPORAL_CONFIG.autoPauseDurationSec,
      enableAudioAlert: true,
      audioVolume: 0.5,
      darkMode: true,
      autoResumeOnFocus: false
    };
  });

  const handleUpdateSettings = (newSettings: Partial<SettingsConfig>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('focusguard_settings', JSON.stringify(updated));
      } catch {
        // Fallback
      }
      return updated;
    });
  };

  const addToast = useCallback((type: ToastMessage['type'], title: string, message?: string) => {
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      title,
      message
    };
    setToasts((prev) => [...prev.slice(-4), newToast]);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const camera = useCamera(settings.cameraDeviceId);

  const attention = useAttention({
    videoRef: camera.videoRef,
    isCameraActive: camera.isActive,
    settings,
    onAutoPauseTriggered: (reason) => {
      addToast('warning', '⏸ YouTube Auto-Paused', `Distraction detected (${reason}). Take a breath.`);
    },
    onWarningTriggered: (countdown) => {
      addToast('warning', '⚠️ Stay Focused', `Video will pause in ${countdown}s`);
    }
  });

  // Automatically request camera ONCE when dashboard view becomes active
  useEffect(() => {
    if (view === 'dashboard' && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      camera.startCamera();
    }
  }, [view, camera]);

  const handleStartFocusSession = () => {
    try {
      const onboardingCompleted = localStorage.getItem('focusguard_onboarding');
      if (!onboardingCompleted) {
        setShowOnboarding(true);
      } else {
        setView('dashboard');
        hasAutoStartedRef.current = true;
        camera.startCamera();
        attention.startSession();
        addToast('info', 'Focus Session Started', 'AI vision is now guarding your attention.');
      }
    } catch {
      setView('dashboard');
    }
  };

  const handleCompleteOnboarding = () => {
    try {
      localStorage.setItem('focusguard_onboarding', 'true');
    } catch {
      // Storage fallback
    }
    setShowOnboarding(false);
    setView('dashboard');
    hasAutoStartedRef.current = true;
    camera.startCamera();
    attention.startSession();
    addToast('success', 'FocusGuard AI Ready', 'Camera calibrated successfully!');
  };

  const handleEndSession = () => {
    attention.endSession();
    setShowSummaryModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white font-sans">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {view === 'landing' ? (
        <LandingPage
          onStartSession={handleStartFocusSession}
          onSeeHowItWorks={() => {
            const el = document.getElementById('how-it-works');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      ) : (
        <div className="flex flex-col min-h-screen">
          <Header
            isCameraActive={camera.isActive}
            isMonitoring={settings.enableMonitoring}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onToggleDebug={() => setIsDebugOpen(!isDebugOpen)}
            isDebugOpen={isDebugOpen}
            settings={settings}
          />

          <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <YouTubePlayerContainer
                  attentionState={attention.analysis.state}
                  isWarningActive={attention.warningState.isActive}
                  warningCountdown={attention.warningState.countdown}
                  isAutoPaused={attention.isAutoPaused}
                  onManualResume={attention.handleManualResume}
                />
              </div>

              <div className="flex flex-col gap-6">
                <WebcamPanel
                  videoRef={camera.videoRef}
                  isCameraActive={camera.isActive}
                  isLoading={camera.isLoading}
                  error={camera.error}
                  analysis={attention.analysis}
                  devices={camera.devices}
                  selectedDeviceId={camera.selectedDeviceId}
                  onSelectDevice={(id) => {
                    handleUpdateSettings({ cameraDeviceId: id });
                    camera.startCamera(id);
                  }}
                  onStartCamera={() => camera.startCamera()}
                  onStopCamera={() => camera.stopCamera()}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <FocusScoreCard
                    score={attention.analysis.smoothedScore}
                    state={attention.analysis.state}
                  />
                  <AttentionStatusCard state={attention.analysis.state} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div>
                <RealtimeMetrics analysis={attention.analysis} />
              </div>

              <div className="lg:col-span-2">
                <SessionAnalytics
                  metrics={attention.sessionMetrics}
                  focusPercentage={attention.focusPercentage}
                  onStartSession={attention.startSession}
                  onPauseSession={attention.pauseSession}
                  onEndSession={handleEndSession}
                  onResetSession={attention.resetSession}
                />
              </div>
            </div>
          </main>
        </div>
      )}

      {showOnboarding && (
        <OnboardingModal
          onComplete={handleCompleteOnboarding}
          onRequestCamera={() => camera.startCamera()}
          onEnableDemoMode={() => {
            attention.setDemoModeState('FOCUSED');
            setIsDebugOpen(true);
          }}
          isCameraActive={camera.isActive}
          isFaceDetected={attention.analysis.faceDetected}
          cameraError={camera.error}
        />
      )}

      {isSettingsOpen && (
        <SettingsPanel
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isDebugOpen && (
        <DebugPanel
          analysis={attention.analysis}
          warningCountdown={attention.warningState.countdown}
          isAutoPaused={attention.isAutoPaused}
          demoModeState={attention.demoModeState}
          onSetDemoMode={attention.setDemoModeState}
          onClose={() => setIsDebugOpen(false)}
        />
      )}

      {showSummaryModal && (
        <SessionSummaryModal
          metrics={attention.sessionMetrics}
          focusRate={attention.focusPercentage}
          onClose={() => setShowSummaryModal(false)}
        />
      )}
    </div>
  );
}
