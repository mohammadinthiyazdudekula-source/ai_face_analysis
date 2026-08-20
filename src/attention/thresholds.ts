import type { AttentionState } from '../types';

export const ATTENTION_WEIGHTS = {
  eye: 0.40,
  head: 0.30,
  presence: 0.20,
  drowsiness: 0.10
};

export const STATE_THRESHOLDS: Record<AttentionState, { min: number; max: number }> = {
  FOCUSED: { min: 70, max: 100 },
  DISTRACTED: { min: 40, max: 69 },
  DROWSY: { min: 20, max: 39 },
  AWAY: { min: 0, max: 19 }
};

export const DEFAULT_TEMPORAL_CONFIG = {
  warningDurationSec: 5,
  autoPauseDurationSec: 10,
  recoveryDurationSec: 3,
  smoothingFactor: 0.3
};
