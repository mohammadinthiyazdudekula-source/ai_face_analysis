import type { EyeMetrics, HeadPoseMetrics, YawnMetrics, AttentionState } from '../types';
import { ScoreSmoother } from './smoothing';
import { STATE_THRESHOLDS } from './thresholds';

export class AttentionEngine {
  private smoother: ScoreSmoother;

  constructor(alpha = 0.25) {
    this.smoother = new ScoreSmoother(alpha);
  }

  public calculateRawScore(
    faceDetected: boolean,
    faceCount: number,
    landmarkCount: number,
    eye: EyeMetrics,
    head: HeadPoseMetrics,
    yawn: YawnMetrics
  ): number {
    // CRITICAL SAFETY RULE: Never report focused when face or landmarks are missing
    if (!faceDetected || faceCount === 0 || landmarkCount === 0) {
      return 0;
    }

    // 1. Face Presence Score (15%)
    let presenceScore = 100;
    if (faceCount > 1) {
      presenceScore = 40; // Multi-face penalty
    }

    // 2. Eye Engagement Score (35%)
    let eyeScore = 100;
    if (eye.state === 'CLOSED' || eye.isSustainedClosed) {
      eyeScore = 0; // Substantial penalty for eye closure
    } else if (eye.state === 'PARTIALLY_CLOSED') {
      eyeScore = 45;
    } else {
      eyeScore = Math.min(100, Math.max(65, (eye.avgEar / 0.28) * 100));
    }

    // 3. Head Orientation Score (30%)
    let headScore = 100;
    if (head.isLookingAway) {
      const maxAngle = Math.max(Math.abs(head.yaw), Math.abs(head.pitch));
      headScore = Math.max(0, 100 - (maxAngle - 10) * 5);
      // Looking away also reduces effective eye engagement
      eyeScore = eyeScore * 0.75;
    }

    // 4. Drowsiness / Fatigue Penalty (15%)
    let drowsinessScore = 100;
    if (yawn.drowsinessLevel === 'HIGH') {
      drowsinessScore = 0;
    } else if (yawn.drowsinessLevel === 'MEDIUM') {
      drowsinessScore = 30;
    } else if (yawn.drowsinessLevel === 'LOW') {
      drowsinessScore = 65;
    }

    // 5. Facial Micro-Activity Score (5%)
    const activityScore = Math.min(100, Math.max(20, yawn.facialActivityScore));

    // 5-Signal Weighted Sum
    const totalScore =
      eyeScore * 0.35 +
      headScore * 0.30 +
      presenceScore * 0.15 +
      drowsinessScore * 0.15 +
      activityScore * 0.05;

    return Math.round(Math.min(100, Math.max(0, totalScore)));
  }

  public process(
    faceDetected: boolean,
    faceCount: number,
    landmarkCount: number,
    eye: EyeMetrics,
    head: HeadPoseMetrics,
    yawn: YawnMetrics
  ): { rawScore: number; smoothedScore: number; state: AttentionState } {
    const rawScore = this.calculateRawScore(faceDetected, faceCount, landmarkCount, eye, head, yawn);
    const smoothedScore = this.smoother.smooth(rawScore);
    const state = this.classifyState(smoothedScore, faceDetected && landmarkCount > 0);

    return {
      rawScore,
      smoothedScore,
      state
    };
  }

  public classifyState(score: number, isVisionValid = true): AttentionState {
    if (!isVisionValid || score < STATE_THRESHOLDS.DROWSY.min) return 'AWAY';
    if (score >= STATE_THRESHOLDS.FOCUSED.min) return 'FOCUSED';
    if (score >= STATE_THRESHOLDS.DISTRACTED.min) return 'DISTRACTED';
    return 'DROWSY';
  }

  public reset() {
    this.smoother.reset();
  }
}
