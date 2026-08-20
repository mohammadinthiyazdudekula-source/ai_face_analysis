import type { DrowsinessLevel, YawnMetrics } from '../types';
import type { Point3D } from './eyeAnalyzer';

export class YawnDetector {
  private upperLipIdx = 13;
  private lowerLipIdx = 14;
  private leftMouthCornerIdx = 61;
  private rightMouthCornerIdx = 291;

  private yawnStartTimestamp = 0;
  private yawnCount = 0;
  private isYawning = false;
  private prevNosePos: Point3D | null = null;
  private activityHistory: number[] = [];

  public analyze(
    landmarks: Point3D[],
    closedEyeDurationMs: number,
    pitch: number,
    baselineMar = 0.15
  ): YawnMetrics {
    if (!landmarks || landmarks.length < 468) {
      return {
        mar: 0,
        isYawning: false,
        yawnCount: this.yawnCount,
        drowsinessLevel: 'NONE',
        facialActivityScore: 0
      };
    }

    const upper = landmarks[this.upperLipIdx];
    const lower = landmarks[this.lowerLipIdx];
    const leftCorner = landmarks[this.leftMouthCornerIdx];
    const rightCorner = landmarks[this.rightMouthCornerIdx];

    const verticalDist = Math.sqrt(
      Math.pow(upper.x - lower.x, 2) + Math.pow(upper.y - lower.y, 2)
    );
    const horizontalDist = Math.sqrt(
      Math.pow(leftCorner.x - rightCorner.x, 2) + Math.pow(leftCorner.y - rightCorner.y, 2)
    );

    const rawMar = horizontalDist > 0 ? verticalDist / horizontalDist : 0.15;
    const mar = Math.round(rawMar * 1000) / 1000;
    const now = performance.now();

    // Yawn threshold: relative to baseline MAR
    const yawnThreshold = Math.max(0.50, baselineMar * 3.5);

    if (mar > yawnThreshold) {
      if (this.yawnStartTimestamp === 0) {
        this.yawnStartTimestamp = now;
      } else if (now - this.yawnStartTimestamp > 1200 && !this.isYawning) {
        this.isYawning = true;
        this.yawnCount++;
      }
    } else {
      this.yawnStartTimestamp = 0;
      this.isYawning = false;
    }

    // Facial Micro-Activity calculation
    const nose = landmarks[1];
    let movement = 0;
    if (this.prevNosePos) {
      movement = Math.sqrt(
        Math.pow(nose.x - this.prevNosePos.x, 2) + Math.pow(nose.y - this.prevNosePos.y, 2)
      );
    }
    this.prevNosePos = { ...nose };

    this.activityHistory.push(movement);
    if (this.activityHistory.length > 30) this.activityHistory.shift();
    const avgMovement = this.activityHistory.reduce((a, b) => a + b, 0) / this.activityHistory.length;
    // Map movement to 0-100 activity score
    const facialActivityScore = Math.min(100, Math.round(avgMovement * 8000));

    // Multi-signal Drowsiness Level calculation
    let drowsinessLevel: DrowsinessLevel = 'NONE';
    const isHeadDrooping = pitch > 18; // Downward pitch

    if (
      closedEyeDurationMs > 2500 ||
      (closedEyeDurationMs >= 1500 && (this.isYawning || isHeadDrooping)) ||
      (this.yawnCount >= 3 && closedEyeDurationMs > 1000)
    ) {
      drowsinessLevel = 'HIGH';
    } else if (
      closedEyeDurationMs >= 1500 ||
      this.isYawning ||
      (this.yawnCount >= 2 && closedEyeDurationMs > 500) ||
      (isHeadDrooping && closedEyeDurationMs > 800)
    ) {
      drowsinessLevel = 'MEDIUM';
    } else if (closedEyeDurationMs > 700 || this.yawnCount >= 1 || isHeadDrooping) {
      drowsinessLevel = 'LOW';
    }

    return {
      mar,
      isYawning: this.isYawning,
      yawnCount: this.yawnCount,
      drowsinessLevel,
      facialActivityScore
    };
  }

  public reset() {
    this.yawnStartTimestamp = 0;
    this.yawnCount = 0;
    this.isYawning = false;
    this.prevNosePos = null;
    this.activityHistory = [];
  }
}
