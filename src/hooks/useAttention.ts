/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  AttentionState,
  SettingsConfig,
  VisionAnalysis,
  SessionMetrics,
  CalibrationData
} from '../types';
import { FaceLandmarkerService } from '../vision/faceLandmarker';
import { EyeAnalyzer } from '../vision/eyeAnalyzer';
import { HeadPoseAnalyzer } from '../vision/headPoseAnalyzer';
import { YawnDetector } from '../vision/yawnDetector';
import { AttentionEngine } from '../attention/attentionEngine';
import { AttentionStateMachine } from '../attention/stateMachine';
import { SessionManager } from '../session/sessionManager';
import { calibrationManager } from '../vision/calibration';
import { youtubeController } from '../youtube/youtubeController';
import { audioService } from '../utils/audio';

export interface UseAttentionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isCameraActive: boolean;
  settings: SettingsConfig;
  onAutoPauseTriggered?: (reason: AttentionState) => void;
  onWarningTriggered?: (countdown: number, reason: AttentionState) => void;
  onWarningCancelled?: () => void;
}

export function useAttention({
  videoRef,
  isCameraActive,
  settings,
  onAutoPauseTriggered,
  onWarningTriggered,
  onWarningCancelled
}: UseAttentionOptions) {
  const [isVisionReady, setIsVisionReady] = useState(false);
  const [visionError, setVisionError] = useState<string | null>(null);

  const [calibrationData, setCalibrationData] = useState<CalibrationData>(
    calibrationManager.getBaseline()
  );

  const [currentAnalysis, setCurrentAnalysis] = useState<VisionAnalysis>({
    faceDetected: false,
    faceCount: 0,
    landmarksDetected: false,
    landmarkCount: 0,
    eye: {
      leftEar: 0,
      rightEar: 0,
      avgEar: 0,
      state: 'OPEN',
      blinkCount: 0,
      isBlinking: false,
      closedDurationMs: 0,
      isSustainedClosed: false
    },
    head: { pitch: 0, yaw: 0, roll: 0, direction: 'CENTER', isLookingAway: false },
    yawn: { mar: 0, isYawning: false, yawnCount: 0, drowsinessLevel: 'NONE', facialActivityScore: 100 },
    fps: 0,
    rawScore: 100,
    smoothedScore: 100,
    state: 'FOCUSED',
    distractionTimerMs: 0,
    drowsinessTimerMs: 0,
    warningActive: false,
    warningCountdown: 5,
    autoPaused: false
  });

  const [warningState, setWarningState] = useState<{
    isActive: boolean;
    countdown: number;
    reason: AttentionState;
  }>({
    isActive: false,
    countdown: 5,
    reason: 'DISTRACTED'
  });

  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [demoModeState, setDemoModeState] = useState<AttentionState | null>(null);

  const landmarkerServiceRef = useRef<FaceLandmarkerService>(FaceLandmarkerService.getInstance());
  const eyeAnalyzerRef = useRef<EyeAnalyzer>(new EyeAnalyzer());
  const headAnalyzerRef = useRef<HeadPoseAnalyzer>(new HeadPoseAnalyzer());
  const yawnDetectorRef = useRef<YawnDetector>(new YawnDetector());
  const attentionEngineRef = useRef<AttentionEngine>(new AttentionEngine(0.25));
  const sessionManagerRef = useRef<SessionManager>(new SessionManager());
  const stateMachineRef = useRef<AttentionStateMachine | null>(null);

  const [sessionMetrics, setSessionMetrics] = useState<SessionMetrics>(
    sessionManagerRef.current.getMetrics()
  );

  const animFrameIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(performance.now());
  const fpsCounterRef = useRef<number[]>([]);

  // State Machine setup with YouTube controller auto-pause connection
  useEffect(() => {
    stateMachineRef.current = new AttentionStateMachine(
      settings.warningDurationSec,
      settings.autoPauseDurationSec,
      2,
      {
        onWarningStart: (remaining, reason) => {
          setWarningState({ isActive: true, countdown: remaining, reason });
          if (settings.enableAudioAlert) {
            audioService.playWarningSound(settings.audioVolume);
          }
          onWarningTriggered?.(remaining, reason);
        },
        onWarningTick: (remaining) => {
          setWarningState((prev) => ({ ...prev, countdown: remaining }));
        },
        onWarningCancel: () => {
          setWarningState((prev) => ({ ...prev, isActive: false }));
          onWarningCancelled?.();
        },
        onAutoPause: (reason) => {
          setIsAutoPaused(true);
          setWarningState((prev) => ({ ...prev, isActive: false }));

          // Execute safe YouTube Auto-Pause
          if (settings.enableAutoPause) {
            youtubeController.triggerAutoPause();
          }

          sessionManagerRef.current.incrementAutoPause();
          if (settings.enableAudioAlert) {
            audioService.playPauseAlertSound(settings.audioVolume);
          }
          onAutoPauseTriggered?.(reason);
        },
        onRecovery: () => {
          setIsAutoPaused(false);
          setWarningState((prev) => ({ ...prev, isActive: false }));
          if (settings.enableAudioAlert) {
            audioService.playRecoverySound(settings.audioVolume);
          }
        }
      }
    );
  }, [settings, onAutoPauseTriggered, onWarningTriggered, onWarningCancelled]);

  useEffect(() => {
    stateMachineRef.current?.updateConfig(
      settings.warningDurationSec,
      settings.autoPauseDurationSec,
      2
    );
  }, [settings.warningDurationSec, settings.autoPauseDurationSec]);

  // MediaPipe Vision Init
  useEffect(() => {
    let isMounted = true;
    landmarkerServiceRef.current.initialize().then((success) => {
      if (!isMounted) return;
      if (success) {
        setIsVisionReady(true);
        setVisionError(null);
      } else {
        setVisionError(
          landmarkerServiceRef.current.getInitError() || 'Failed to initialize AI vision engine'
        );
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Main Detection Loop
  const processFrame = useCallback(() => {
    if (!settings.enableMonitoring) return;

    const now = performance.now();
    const delta = now - lastFrameTimeRef.current;
    lastFrameTimeRef.current = now;

    fpsCounterRef.current.push(1000 / (delta || 16));
    if (fpsCounterRef.current.length > 20) fpsCounterRef.current.shift();
    const avgFps = Math.round(
      fpsCounterRef.current.reduce((a, b) => a + b, 0) / fpsCounterRef.current.length
    );

    let analysisResult: VisionAnalysis;

    // DEVELOPER DEMO MODE OVERRIDE
    if (demoModeState) {
      let score = 90;
      if (demoModeState === 'DISTRACTED') score = 55;
      if (demoModeState === 'DROWSY') score = 30;
      if (demoModeState === 'AWAY') score = 0;

      analysisResult = {
        faceDetected: demoModeState !== 'AWAY',
        faceCount: demoModeState === 'AWAY' ? 0 : 1,
        landmarksDetected: demoModeState !== 'AWAY',
        landmarkCount: demoModeState === 'AWAY' ? 0 : 478,
        eye: {
          leftEar: demoModeState === 'DROWSY' ? 0.12 : 0.28,
          rightEar: demoModeState === 'DROWSY' ? 0.12 : 0.28,
          avgEar: demoModeState === 'DROWSY' ? 0.12 : 0.28,
          state: demoModeState === 'DROWSY' ? 'CLOSED' : 'OPEN',
          blinkCount: 12,
          isBlinking: false,
          closedDurationMs: demoModeState === 'DROWSY' ? 1800 : 0,
          isSustainedClosed: demoModeState === 'DROWSY'
        },
        head: {
          pitch: demoModeState === 'DISTRACTED' ? 25 : 0,
          yaw: demoModeState === 'DISTRACTED' ? 30 : 0,
          roll: 0,
          direction: demoModeState === 'DISTRACTED' ? 'RIGHT' : 'CENTER',
          isLookingAway: demoModeState === 'DISTRACTED'
        },
        yawn: {
          mar: demoModeState === 'DROWSY' ? 0.65 : 0.15,
          isYawning: demoModeState === 'DROWSY',
          yawnCount: demoModeState === 'DROWSY' ? 2 : 0,
          drowsinessLevel: demoModeState === 'DROWSY' ? 'HIGH' : 'NONE',
          facialActivityScore: demoModeState === 'DROWSY' ? 30 : 90
        },
        fps: avgFps,
        rawScore: score,
        smoothedScore: score,
        state: demoModeState,
        distractionTimerMs: demoModeState === 'DISTRACTED' ? 6000 : 0,
        drowsinessTimerMs: demoModeState === 'DROWSY' ? 6000 : 0,
        warningActive: false,
        warningCountdown: 5,
        autoPaused: false
      };
    } else {
      // REAL VISION INGESTION
      const videoEl = videoRef.current;
      const detection = videoEl && isCameraActive
        ? landmarkerServiceRef.current.detectForVideo(videoEl, Date.now())
        : { faceDetected: false, faceCount: 0, landmarks: null, timestamp: Date.now() };

      const landmarkCount = detection.landmarks ? detection.landmarks.length : 0;
      const landmarksDetected = detection.faceDetected && landmarkCount > 0;

      // Calibration sample recording
      if (landmarksDetected && calibrationManager.isCurrentlyCalibrating()) {
        calibrationManager.recordSample(detection.landmarks as any);
      }

      const baseline = calibrationManager.getBaseline();

      const eye = eyeAnalyzerRef.current.analyze(
        detection.landmarks as any,
        baseline.baselineAvgEar,
        1500
      );

      const head = headAnalyzerRef.current.analyze(
        detection.landmarks as any,
        baseline.baselinePitch,
        baseline.baselineYaw,
        settings.sensitivity
      );

      const yawn = yawnDetectorRef.current.analyze(
        detection.landmarks as any,
        eye.closedDurationMs,
        head.pitch,
        baseline.baselineMar
      );

      const engineResult = attentionEngineRef.current.process(
        detection.faceDetected,
        detection.faceCount,
        landmarkCount,
        eye,
        head,
        yawn
      );

      analysisResult = {
        faceDetected: detection.faceDetected,
        faceCount: detection.faceCount,
        landmarksDetected,
        landmarkCount,
        eye,
        head,
        yawn,
        fps: avgFps,
        rawScore: engineResult.rawScore,
        smoothedScore: engineResult.smoothedScore,
        state: engineResult.state,
        distractionTimerMs: 0,
        drowsinessTimerMs: 0,
        warningActive: false,
        warningCountdown: 5,
        autoPaused: false
      };
    }

    // State Machine Tick
    const smTick = stateMachineRef.current?.tick(analysisResult.state);
    if (smTick) {
      analysisResult.state = smTick.state;
      analysisResult.distractionTimerMs = smTick.distractionTimerMs;
      analysisResult.drowsinessTimerMs = smTick.drowsinessTimerMs;
      analysisResult.warningActive = smTick.isWarningActive;
      analysisResult.warningCountdown = smTick.warningCountdown;
      analysisResult.autoPaused = smTick.isAutoPaused;
    }

    setCurrentAnalysis(analysisResult);

    // Session Metrics Record
    sessionManagerRef.current.recordTick(
      analysisResult.smoothedScore,
      analysisResult.state
    );
    setSessionMetrics(sessionManagerRef.current.getMetrics());

    animFrameIdRef.current = requestAnimationFrame(processFrame);
  }, [
    settings.enableMonitoring,
    settings.sensitivity,
    demoModeState,
    videoRef,
    isCameraActive
  ]);

  useEffect(() => {
    if (settings.enableMonitoring) {
      animFrameIdRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [settings.enableMonitoring, processFrame]);

  const startSession = useCallback(() => {
    sessionManagerRef.current.startSession();
    setSessionMetrics(sessionManagerRef.current.getMetrics());
  }, []);

  const pauseSession = useCallback(() => {
    sessionManagerRef.current.pauseSession();
    setSessionMetrics(sessionManagerRef.current.getMetrics());
  }, []);

  const endSession = useCallback(() => {
    const finalMetrics = sessionManagerRef.current.endSession();
    setSessionMetrics(finalMetrics);
    return finalMetrics;
  }, []);

  const resetSession = useCallback(() => {
    sessionManagerRef.current.resetSession();
    eyeAnalyzerRef.current.reset();
    yawnDetectorRef.current.reset();
    attentionEngineRef.current.reset();
    stateMachineRef.current?.reset();
    setIsAutoPaused(false);
    setWarningState({ isActive: false, countdown: 5, reason: 'DISTRACTED' });
    setSessionMetrics(sessionManagerRef.current.getMetrics());
  }, []);

  const handleManualResume = useCallback(() => {
    stateMachineRef.current?.manualResume();
    youtubeController.manualResume();
    setIsAutoPaused(false);
  }, []);

  const handleCalibrationComplete = useCallback((data: CalibrationData) => {
    setCalibrationData(data);
  }, []);

  return {
    isVisionReady,
    visionError,
    calibrationData,
    analysis: currentAnalysis,
    warningState,
    isAutoPaused,
    sessionMetrics,
    focusPercentage: sessionManagerRef.current.getFocusPercentage(),
    demoModeState,
    setDemoModeState,
    startSession,
    pauseSession,
    endSession,
    resetSession,
    handleManualResume,
    handleCalibrationComplete
  };
}
