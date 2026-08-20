import type { HeadDirection, HeadPoseMetrics, SensitivityLevel } from '../types';
import type { Point3D } from './eyeAnalyzer';

export class HeadPoseAnalyzer {
  private noseTipIdx = 1;
  private chinIdx = 152;
  private leftEyeIdx = 33;
  private rightEyeIdx = 263;
  private topHeadIdx = 10;

  public analyze(
    landmarks: Point3D[],
    baselinePitch = 0,
    baselineYaw = 0,
    sensitivity: SensitivityLevel = 'medium'
  ): HeadPoseMetrics {
    if (!landmarks || landmarks.length < 468) {
      return {
        pitch: 0,
        yaw: 0,
        roll: 0,
        direction: 'CENTER',
        isLookingAway: false
      };
    }

    const nose = landmarks[this.noseTipIdx];
    const chin = landmarks[this.chinIdx];
    const leftEye = landmarks[this.leftEyeIdx];
    const rightEye = landmarks[this.rightEyeIdx];
    const topHead = landmarks[this.topHeadIdx];

    const faceWidth = Math.sqrt(
      Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2)
    );
    const faceHeight = Math.sqrt(
      Math.pow(chin.x - topHead.x, 2) + Math.pow(chin.y - topHead.y, 2)
    );

    if (faceWidth === 0 || faceHeight === 0) {
      return { pitch: 0, yaw: 0, roll: 0, direction: 'CENTER', isLookingAway: false };
    }

    const eyeMidX = (leftEye.x + rightEye.x) / 2;
    const eyeMidY = (leftEye.y + rightEye.y) / 2;

    const rawYaw = ((nose.x - eyeMidX) / faceWidth) * 90;
    const eyeToChinY = chin.y - eyeMidY;
    const expectedNoseY = eyeMidY + eyeToChinY * 0.38;
    const rawPitch = ((nose.y - expectedNoseY) / faceHeight) * 100;

    const deltaX = rightEye.x - leftEye.x;
    const deltaY = rightEye.y - leftEye.y;
    const roll = Math.atan2(deltaY, deltaX) * (180 / Math.PI);

    // Relative to baseline posture
    const yaw = rawYaw - baselineYaw;
    const pitch = rawPitch - baselinePitch;

    // Sensitivity threshold tolerances
    let maxYaw = 20;
    let maxPitch = 16;
    if (sensitivity === 'low') {
      maxYaw = 28;
      maxPitch = 24;
    } else if (sensitivity === 'high') {
      maxYaw = 14;
      maxPitch = 11;
    }

    let direction: HeadDirection = 'CENTER';
    let isLookingAway = false;

    if (Math.abs(yaw) > maxYaw) {
      direction = yaw > 0 ? 'RIGHT' : 'LEFT';
      isLookingAway = true;
    } else if (Math.abs(pitch) > maxPitch) {
      direction = pitch > 0 ? 'DOWN' : 'UP';
      isLookingAway = true;
    }

    return {
      pitch: Math.round(pitch * 10) / 10,
      yaw: Math.round(yaw * 10) / 10,
      roll: Math.round(roll * 10) / 10,
      direction,
      isLookingAway
    };
  }
}
