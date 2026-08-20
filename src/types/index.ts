export type AttentionState = 'FOCUSED' | 'DISTRACTED' | 'DROWSY' | 'AWAY';

export type EyeState = 'OPEN' | 'PARTIALLY_CLOSED' | 'CLOSED';
export type HeadDirection = 'CENTER' | 'LEFT' | 'RIGHT' | 'UP' | 'DOWN';
export type DrowsinessLevel = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
export type SensitivityLevel = 'low' | 'medium' | 'high';

export interface CalibrationData {
  baselineLeftEar: number;
  baselineRightEar: number;
  baselineAvgEar: number;
  baselinePitch: number;
  baselineYaw: number;
  baselineMar: number;
  isCalibrated: boolean;
  timestamp: number;
}

export interface EyeMetrics {
  leftEar: number;
  rightEar: number;
  avgEar: number;
  state: EyeState;
  blinkCount: number;
  isBlinking: boolean;
  closedDurationMs: number;
  isSustainedClosed: boolean;
}

export interface HeadPoseMetrics {
  pitch: number; // looking up/down in degrees relative to baseline
  yaw: number;   // looking left/right in degrees relative to baseline
  roll: number;  // tilt in degrees
  direction: HeadDirection;
  isLookingAway: boolean;
}

export interface YawnMetrics {
  mar: number; // mouth aspect ratio
  isYawning: boolean;
  yawnCount: number;
  drowsinessLevel: DrowsinessLevel;
  facialActivityScore: number; // 0-100 micro movement score
}

export interface FaceDetectionResult {
  faceDetected: boolean;
  faceCount: number;
  landmarks: Array<{ x: number; y: number; z: number }> | null;
  timestamp: number;
}

export interface VisionAnalysis {
  faceDetected: boolean;
  faceCount: number;
  landmarksDetected: boolean;
  landmarkCount: number;
  eye: EyeMetrics;
  head: HeadPoseMetrics;
  yawn: YawnMetrics;
  fps: number;
  rawScore: number;
  smoothedScore: number;
  state: AttentionState;
  distractionTimerMs: number;
  drowsinessTimerMs: number;
  warningActive: boolean;
  warningCountdown: number;
  autoPaused: boolean;
}

export interface SettingsConfig {
  enableMonitoring: boolean;
  cameraDeviceId: string;
  sensitivity: SensitivityLevel;
  enableAutoPause: boolean;
  warningDurationSec: number; // default 5s (5000ms)
  autoPauseDurationSec: number; // default 10s (10000ms)
  enableAudioAlert: boolean;
  audioVolume: number;
  darkMode: boolean;
  autoResumeOnFocus: boolean;
}

export interface SessionMetrics {
  startTime: number;
  endTime: number | null;
  isActive: boolean;
  isPaused: boolean;
  totalSeconds: number;
  focusedSeconds: number;
  distractedSeconds: number;
  drowsySeconds: number;
  awaySeconds: number;
  distractionCount: number;
  drowsinessCount: number;
  autoPauseCount: number;
  timeline: Array<{
    timestamp: number;
    score: number;
    state: AttentionState;
  }>;
}

export interface YouTubePlayerStatus {
  isReady: boolean;
  playerState: number; // YT.PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
  stateName: string;
  userInitiatedPause: boolean;
  autoPaused: boolean;
  videoId: string | null;
  videoTitle: string;
}

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  duration?: number;
}
