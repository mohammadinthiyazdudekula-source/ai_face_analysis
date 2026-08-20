import type { EyeMetrics, EyeState } from '../types';

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

function dist2D(p1: Point3D, p2: Point3D): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function calculateEAR(
  corner1: Point3D,
  corner2: Point3D,
  top1: Point3D,
  bottom1: Point3D,
  top2: Point3D,
  bottom2: Point3D
): number {
  const vertical1 = dist2D(top1, bottom1);
  const vertical2 = dist2D(top2, bottom2);
  const horizontal = dist2D(corner1, corner2);

  if (horizontal === 0) return 0;
  return (vertical1 + vertical2) / (2.0 * horizontal);
}

export class EyeAnalyzer {
  private blinkCount = 0;
  private isBlinking = false;
  private closedEyeStartTimestamp = 0;

  private leftEyeIndices = {
    corner1: 33,
    corner2: 133,
    top1: 160,
    bottom1: 144,
    top2: 158,
    bottom2: 153
  };

  private rightEyeIndices = {
    corner1: 362,
    corner2: 263,
    top1: 385,
    bottom1: 380,
    top2: 387,
    bottom2: 373
  };

  public analyze(
    landmarks: Point3D[],
    baselineAvgEar = 0.28,
    drowsyClosureMs = 1500
  ): EyeMetrics {
    if (!landmarks || landmarks.length < 468) {
      return {
        leftEar: 0,
        rightEar: 0,
        avgEar: 0,
        state: 'CLOSED',
        blinkCount: this.blinkCount,
        isBlinking: false,
        closedDurationMs: 0,
        isSustainedClosed: true
      };
    }

    const l = this.leftEyeIndices;
    const r = this.rightEyeIndices;

    const leftEar = calculateEAR(
      landmarks[l.corner1], landmarks[l.corner2],
      landmarks[l.top1], landmarks[l.bottom1],
      landmarks[l.top2], landmarks[l.bottom2]
    );

    const rightEar = calculateEAR(
      landmarks[r.corner1], landmarks[r.corner2],
      landmarks[r.top1], landmarks[r.bottom1],
      landmarks[r.top2], landmarks[r.bottom2]
    );

    const avgEar = (leftEar + rightEar) / 2.0;

    const closedThreshold = Math.max(0.14, baselineAvgEar * 0.65);
    const partialThreshold = Math.max(0.19, baselineAvgEar * 0.82);

    let state: EyeState = 'OPEN';
    if (avgEar < closedThreshold) {
      state = 'CLOSED';
    } else if (avgEar < partialThreshold) {
      state = 'PARTIALLY_CLOSED';
    }

    const now = performance.now();
    let closedDurationMs = 0;
    let isSustainedClosed = false;

    if (state === 'CLOSED') {
      if (this.closedEyeStartTimestamp === 0) {
        this.closedEyeStartTimestamp = now;
      }
      closedDurationMs = Math.round(now - this.closedEyeStartTimestamp);

      if (closedDurationMs > 150 && closedDurationMs < 500) {
        this.isBlinking = true;
      }

      if (closedDurationMs >= drowsyClosureMs) {
        isSustainedClosed = true;
      }
    } else {
      if (this.isBlinking && closedDurationMs < 600) {
        this.blinkCount++;
      }
      this.isBlinking = false;
      this.closedEyeStartTimestamp = 0;
    }

    return {
      leftEar: Math.round(leftEar * 1000) / 1000,
      rightEar: Math.round(rightEar * 1000) / 1000,
      avgEar: Math.round(avgEar * 1000) / 1000,
      state,
      blinkCount: this.blinkCount,
      isBlinking: this.isBlinking,
      closedDurationMs,
      isSustainedClosed
    };
  }

  public reset() {
    this.blinkCount = 0;
    this.isBlinking = false;
    this.closedEyeStartTimestamp = 0;
  }
}
