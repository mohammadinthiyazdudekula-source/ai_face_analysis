import type { AttentionState, SessionMetrics } from '../types';

export class SessionManager {
  private metrics: SessionMetrics;
  private lastTickTime: number = Date.now();

  constructor() {
    this.metrics = this.createEmptyMetrics();
  }

  private createEmptyMetrics(): SessionMetrics {
    return {
      startTime: Date.now(),
      endTime: null,
      isActive: false,
      isPaused: false,
      totalSeconds: 0,
      focusedSeconds: 0,
      distractedSeconds: 0,
      drowsySeconds: 0,
      awaySeconds: 0,
      distractionCount: 0,
      drowsinessCount: 0,
      autoPauseCount: 0,
      timeline: []
    };
  }

  public startSession() {
    this.metrics = this.createEmptyMetrics();
    this.metrics.isActive = true;
    this.metrics.startTime = Date.now();
    this.lastTickTime = Date.now();
  }

  public pauseSession() {
    this.metrics.isPaused = true;
  }

  public resumeSession() {
    this.metrics.isPaused = false;
    this.lastTickTime = Date.now();
  }

  public endSession(): SessionMetrics {
    this.metrics.isActive = false;
    this.metrics.endTime = Date.now();
    return { ...this.metrics };
  }

  public resetSession() {
    this.metrics = this.createEmptyMetrics();
  }

  public recordTick(score: number, state: AttentionState) {
    if (!this.metrics.isActive || this.metrics.isPaused) return;

    const now = Date.now();
    const deltaSec = (now - this.lastTickTime) / 1000;
    this.lastTickTime = now;

    const validDelta = Math.min(2, Math.max(0, deltaSec));
    this.metrics.totalSeconds += validDelta;

    switch (state) {
      case 'FOCUSED':
        this.metrics.focusedSeconds += validDelta;
        break;
      case 'DISTRACTED':
        this.metrics.distractedSeconds += validDelta;
        break;
      case 'DROWSY':
        this.metrics.drowsySeconds += validDelta;
        break;
      case 'AWAY':
        this.metrics.awaySeconds += validDelta;
        break;
    }

    const lastSample = this.metrics.timeline[this.metrics.timeline.length - 1];
    if (!lastSample || now - lastSample.timestamp >= 2000) {
      this.metrics.timeline.push({
        timestamp: now,
        score,
        state
      });

      if (this.metrics.timeline.length > 300) {
        this.metrics.timeline.shift();
      }
    }
  }

  public incrementDistraction() {
    this.metrics.distractionCount++;
  }

  public incrementDrowsiness() {
    this.metrics.drowsinessCount++;
  }

  public incrementAutoPause() {
    this.metrics.autoPauseCount++;
  }

  public getMetrics(): SessionMetrics {
    return { ...this.metrics };
  }

  public getFocusPercentage(): number {
    if (this.metrics.totalSeconds === 0) return 100;
    return Math.round((this.metrics.focusedSeconds / this.metrics.totalSeconds) * 100);
  }
}
