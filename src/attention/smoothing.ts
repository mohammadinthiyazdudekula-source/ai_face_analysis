/**
 * Exponential Moving Average (EMA) and Window-based Score Smoother
 * Prevents jittery UI jumps and false-positive state spikes.
 */

export class ScoreSmoother {
  private currentSmoothed: number | null = null;
  private alpha: number;
  private window: number[] = [];
  private windowSize: number;

  constructor(alpha = 0.3, windowSize = 5) {
    this.alpha = alpha;
    this.windowSize = windowSize;
  }

  public smooth(rawScore: number): number {
    // Add to sliding window
    this.window.push(rawScore);
    if (this.window.length > this.windowSize) {
      this.window.shift();
    }

    // Window average
    const windowAvg = this.window.reduce((acc, v) => acc + v, 0) / this.window.length;

    // EMA calculation
    if (this.currentSmoothed === null) {
      this.currentSmoothed = windowAvg;
    } else {
      this.currentSmoothed = this.alpha * windowAvg + (1 - this.alpha) * this.currentSmoothed;
    }

    return Math.round(this.currentSmoothed);
  }

  public reset(initialValue?: number) {
    this.currentSmoothed = initialValue ?? null;
    this.window = [];
  }
}
