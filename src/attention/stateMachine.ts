import type { AttentionState } from '../types';

export interface StateMachineCallbacks {
  onWarningStart?: (secondsRemaining: number, reason: AttentionState) => void;
  onWarningTick?: (secondsRemaining: number) => void;
  onWarningCancel?: () => void;
  onAutoPause?: (reason: AttentionState) => void;
  onRecovery?: () => void;
}

export class AttentionStateMachine {
  private currentState: AttentionState = 'FOCUSED';
  private distractionStartTime: number | null = null;
  private drowsinessStartTime: number | null = null;
  private awayStartTime: number | null = null;
  private recoveryStartTime: number | null = null;

  private isWarningActive = false;
  private isAutoPaused = false;
  private warningCountdown = 5;

  private warningDurationMs: number;
  private autoPauseDurationMs: number;
  private recoveryDurationMs: number;

  private callbacks: StateMachineCallbacks;

  constructor(
    warningDurationSec = 5,
    autoPauseDurationSec = 10,
    recoveryDurationSec = 2,
    callbacks: StateMachineCallbacks = {}
  ) {
    this.warningDurationMs = warningDurationSec * 1000;
    this.autoPauseDurationMs = autoPauseDurationSec * 1000;
    this.recoveryDurationMs = recoveryDurationSec * 1000;
    this.callbacks = callbacks;
  }

  public updateConfig(warningSec: number, pauseSec: number, recoverySec = 2) {
    this.warningDurationMs = warningSec * 1000;
    this.autoPauseDurationMs = pauseSec * 1000;
    this.recoveryDurationMs = recoverySec * 1000;
  }

  public setCallbacks(callbacks: StateMachineCallbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  public tick(instantState: AttentionState): {
    state: AttentionState;
    distractionTimerMs: number;
    drowsinessTimerMs: number;
    isWarningActive: boolean;
    warningCountdown: number;
    isAutoPaused: boolean;
  } {
    const now = performance.now();
    const isDistracted = instantState === 'DISTRACTED';
    const isDrowsy = instantState === 'DROWSY';
    const isAway = instantState === 'AWAY';
    const isProblem = isDistracted || isDrowsy || isAway;

    // Track active problem timer
    if (isDistracted) {
      if (this.distractionStartTime === null) this.distractionStartTime = now;
    } else {
      this.distractionStartTime = null;
    }

    if (isDrowsy) {
      if (this.drowsinessStartTime === null) this.drowsinessStartTime = now;
    } else {
      this.drowsinessStartTime = null;
    }

    if (isAway) {
      if (this.awayStartTime === null) this.awayStartTime = now;
    } else {
      this.awayStartTime = null;
    }

    const problemStart = this.distractionStartTime ?? this.drowsinessStartTime ?? this.awayStartTime;
    const problemElapsedMs = problemStart !== null ? now - problemStart : 0;

    if (isProblem) {
      // Reset recovery timer
      this.recoveryStartTime = null;

      // 1. Check Auto-Pause Threshold (e.g. >= 10,000ms)
      if (problemElapsedMs >= this.autoPauseDurationMs && !this.isAutoPaused) {
        this.isAutoPaused = true;
        this.isWarningActive = false;
        this.callbacks.onAutoPause?.(instantState);
      }
      // 2. Check Warning Threshold (e.g. >= 5,000ms and < 10,000ms)
      else if (problemElapsedMs >= this.warningDurationMs && !this.isAutoPaused) {
        const remainingSec = Math.max(
          0,
          Math.ceil((this.autoPauseDurationMs - problemElapsedMs) / 1000)
        );
        this.warningCountdown = remainingSec;

        if (!this.isWarningActive) {
          this.isWarningActive = true;
          this.callbacks.onWarningStart?.(remainingSec, instantState);
        } else {
          this.callbacks.onWarningTick?.(remainingSec);
        }
      }
    } else {
      // User is FOCUSED -> Hysteresis Recovery Buffer
      if (this.isWarningActive) {
        this.isWarningActive = false;
        this.callbacks.onWarningCancel?.();
      }

      if (this.isAutoPaused || this.currentState !== 'FOCUSED') {
        if (this.recoveryStartTime === null) {
          this.recoveryStartTime = now;
        } else if (now - this.recoveryStartTime >= this.recoveryDurationMs) {
          // Sustained recovery achieved (2000ms)
          this.currentState = 'FOCUSED';
          this.recoveryStartTime = null;
          if (this.isAutoPaused) {
            this.isAutoPaused = false;
            this.callbacks.onRecovery?.();
          }
        }
      } else {
        this.currentState = 'FOCUSED';
      }
    }

    if (isProblem && !this.isAutoPaused && this.recoveryStartTime === null) {
      this.currentState = instantState;
    }

    return {
      state: this.currentState,
      distractionTimerMs: Math.round(this.distractionStartTime ? now - this.distractionStartTime : 0),
      drowsinessTimerMs: Math.round(this.drowsinessStartTime ? now - this.drowsinessStartTime : 0),
      isWarningActive: this.isWarningActive,
      warningCountdown: this.warningCountdown,
      isAutoPaused: this.isAutoPaused
    };
  }

  public manualResume() {
    this.isAutoPaused = false;
    this.isWarningActive = false;
    this.distractionStartTime = null;
    this.drowsinessStartTime = null;
    this.awayStartTime = null;
    this.recoveryStartTime = performance.now();
    this.callbacks.onRecovery?.();
  }

  public reset() {
    this.currentState = 'FOCUSED';
    this.distractionStartTime = null;
    this.drowsinessStartTime = null;
    this.awayStartTime = null;
    this.recoveryStartTime = null;
    this.isWarningActive = false;
    this.isAutoPaused = false;
    this.warningCountdown = 5;
  }
}
