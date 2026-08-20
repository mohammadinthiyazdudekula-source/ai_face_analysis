import type { CalibrationData } from '../types';
import type { Point3D } from './eyeAnalyzer';
import { calculateEAR } from './eyeAnalyzer';

export class CalibrationManager {
  private static instance: CalibrationManager | null = null;

  private calibrationData: CalibrationData = {
    baselineLeftEar: 0.28,
    baselineRightEar: 0.28,
    baselineAvgEar: 0.28,
    baselinePitch: 0,
    baselineYaw: 0,
    baselineMar: 0.15,
    isCalibrated: false,
    timestamp: 0
  };

  private samples: Array<{
    leftEar: number;
    rightEar: number;
    avgEar: number;
    pitch: number;
    yaw: number;
    mar: number;
  }> = [];

  private isCalibrating = false;
  private calibrationStartTimestamp = 0;
  private readonly CALIBRATION_DURATION_MS = 3000;

  public static getInstance(): CalibrationManager {
    if (!CalibrationManager.instance) {
      CalibrationManager.instance = new CalibrationManager();
    }
    return CalibrationManager.instance;
  }

  constructor() {
    this.loadBaseline();
  }

  public startCalibration() {
    this.samples = [];
    this.isCalibrating = true;
    this.calibrationStartTimestamp = Date.now();
  }

  public recordSample(landmarks: Point3D[]): number {
    if (!this.isCalibrating || !landmarks || landmarks.length < 468) {
      return this.getCalibrationProgress();
    }

    // Extract raw EAR, Head Yaw/Pitch, MAR
    const lIndices = { c1: 33, c2: 133, t1: 160, b1: 144, t2: 158, b2: 153 };
    const rIndices = { c1: 362, c2: 263, t1: 385, b1: 380, t2: 387, b2: 373 };

    const leftEar = calculateEAR(
      landmarks[lIndices.c1], landmarks[lIndices.c2],
      landmarks[lIndices.t1], landmarks[lIndices.b1],
      landmarks[lIndices.t2], landmarks[lIndices.b2]
    );

    const rightEar = calculateEAR(
      landmarks[rIndices.c1], landmarks[rIndices.c2],
      landmarks[rIndices.t1], landmarks[rIndices.b1],
      landmarks[rIndices.t2], landmarks[rIndices.b2]
    );

    const avgEar = (leftEar + rightEar) / 2;

    // Head orientation estimation
    const nose = landmarks[1];
    const chin = landmarks[152];
    const leftEye = landmarks[33];
    const rightEye = landmarks[263];
    const topHead = landmarks[10];

    const faceWidth = Math.sqrt(Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2));
    const faceHeight = Math.sqrt(Math.pow(chin.x - topHead.x, 2) + Math.pow(chin.y - topHead.y, 2));

    const eyeMidX = (leftEye.x + rightEye.x) / 2;
    const eyeMidY = (leftEye.y + rightEye.y) / 2;

    const yaw = faceWidth > 0 ? ((nose.x - eyeMidX) / faceWidth) * 90 : 0;
    const pitch = faceHeight > 0 ? ((nose.y - (eyeMidY + (chin.y - eyeMidY) * 0.38)) / faceHeight) * 100 : 0;

    // Mouth Aspect Ratio
    const upper = landmarks[13];
    const lower = landmarks[14];
    const leftCorner = landmarks[61];
    const rightCorner = landmarks[291];

    const vDist = Math.sqrt(Math.pow(upper.x - lower.x, 2) + Math.pow(upper.y - lower.y, 2));
    const hDist = Math.sqrt(Math.pow(leftCorner.x - rightCorner.x, 2) + Math.pow(leftCorner.y - rightCorner.y, 2));
    const mar = hDist > 0 ? vDist / hDist : 0.15;

    this.samples.push({ leftEar, rightEar, avgEar, pitch, yaw, mar });

    const progress = this.getCalibrationProgress();
    if (progress >= 100) {
      this.finishCalibration();
    }

    return progress;
  }

  public finishCalibration(): CalibrationData {
    if (this.samples.length === 0) {
      this.isCalibrating = false;
      return this.calibrationData;
    }

    const sum = this.samples.reduce(
      (acc, s) => ({
        leftEar: acc.leftEar + s.leftEar,
        rightEar: acc.rightEar + s.rightEar,
        avgEar: acc.avgEar + s.avgEar,
        pitch: acc.pitch + s.pitch,
        yaw: acc.yaw + s.yaw,
        mar: acc.mar + s.mar
      }),
      { leftEar: 0, rightEar: 0, avgEar: 0, pitch: 0, yaw: 0, mar: 0 }
    );

    const count = this.samples.length;
    this.calibrationData = {
      baselineLeftEar: Math.round((sum.leftEar / count) * 1000) / 1000,
      baselineRightEar: Math.round((sum.rightEar / count) * 1000) / 1000,
      baselineAvgEar: Math.round((sum.avgEar / count) * 1000) / 1000,
      baselinePitch: Math.round((sum.pitch / count) * 10) / 10,
      baselineYaw: Math.round((sum.yaw / count) * 10) / 10,
      baselineMar: Math.round((sum.mar / count) * 1000) / 1000,
      isCalibrated: true,
      timestamp: Date.now()
    };

    this.isCalibrating = false;
    this.saveBaseline();
    return this.calibrationData;
  }

  public getCalibrationProgress(): number {
    if (!this.isCalibrating) return this.calibrationData.isCalibrated ? 100 : 0;
    const elapsed = Date.now() - this.calibrationStartTimestamp;
    return Math.min(100, Math.round((elapsed / this.CALIBRATION_DURATION_MS) * 100));
  }

  public isCurrentlyCalibrating(): boolean {
    return this.isCalibrating;
  }

  public getBaseline(): CalibrationData {
    return { ...this.calibrationData };
  }

  private saveBaseline() {
    try {
      localStorage.setItem('focusguard_calibration', JSON.stringify(this.calibrationData));
    } catch {
      // Storage fallback
    }
  }

  private loadBaseline() {
    try {
      const saved = localStorage.getItem('focusguard_calibration');
      if (saved) {
        this.calibrationData = JSON.parse(saved);
      }
    } catch {
      // Storage fallback
    }
  }
}

export const calibrationManager = CalibrationManager.getInstance();
