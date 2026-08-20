import { describe, it, expect } from 'vitest';
import { AttentionEngine } from '../attention/attentionEngine';
import type { EyeMetrics, HeadPoseMetrics, YawnMetrics } from '../types';

describe('Attention Engine & 5-Signal Scoring', () => {
  const engine = new AttentionEngine(0.3);

  const perfectEye: EyeMetrics = {
    leftEar: 0.28,
    rightEar: 0.28,
    avgEar: 0.28,
    state: 'OPEN',
    blinkCount: 0,
    isBlinking: false,
    closedDurationMs: 0,
    isSustainedClosed: false
  };

  const perfectHead: HeadPoseMetrics = {
    pitch: 0,
    yaw: 0,
    roll: 0,
    direction: 'CENTER',
    isLookingAway: false
  };

  const perfectYawn: YawnMetrics = {
    mar: 0.15,
    isYawning: false,
    yawnCount: 0,
    drowsinessLevel: 'NONE',
    facialActivityScore: 90
  };

  it('CRITICAL SAFETY RULE: returns 0 score & AWAY when landmarks are missing', () => {
    const scoreNoFace = engine.calculateRawScore(false, 0, 0, perfectEye, perfectHead, perfectYawn);
    expect(scoreNoFace).toBe(0);

    const stateNoFace = engine.classifyState(scoreNoFace, false);
    expect(stateNoFace).toBe('AWAY');
  });

  it('calculates high focus score for perfect face presence, open eyes, looking center', () => {
    const raw = engine.calculateRawScore(true, 1, 478, perfectEye, perfectHead, perfectYawn);
    expect(raw).toBeGreaterThanOrEqual(85);
  });

  it('substantially drops attention score when user is looking away', () => {
    const lookingAwayHead: HeadPoseMetrics = {
      pitch: 25,
      yaw: 35,
      roll: 0,
      direction: 'RIGHT',
      isLookingAway: true
    };

    const rawCenter = engine.calculateRawScore(true, 1, 478, perfectEye, perfectHead, perfectYawn);
    const rawAway = engine.calculateRawScore(true, 1, 478, perfectEye, lookingAwayHead, perfectYawn);

    expect(rawAway).toBeLessThan(rawCenter);
    expect(rawAway).toBeLessThan(65); // Drops into DISTRACTED range
  });

  it('substantially drops attention score when eyes are closed', () => {
    const closedEye: EyeMetrics = {
      ...perfectEye,
      state: 'CLOSED',
      isSustainedClosed: true,
      closedDurationMs: 1800
    };

    const rawOpen = engine.calculateRawScore(true, 1, 478, perfectEye, perfectHead, perfectYawn);
    const rawClosed = engine.calculateRawScore(true, 1, 478, closedEye, perfectHead, perfectYawn);

    expect(rawClosed).toBeLessThan(rawOpen);
    expect(rawClosed).toBeLessThan(70);
  });
});
