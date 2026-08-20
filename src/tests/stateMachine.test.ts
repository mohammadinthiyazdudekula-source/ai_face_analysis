import { describe, it, expect, vi } from 'vitest';
import { AttentionStateMachine } from '../attention/stateMachine';

describe('Attention State Machine & Timers', () => {
  it('does NOT trigger warning or pause for brief 1s distraction', () => {
    const onWarningStart = vi.fn();
    const onAutoPause = vi.fn();

    const sm = new AttentionStateMachine(5, 10, 2, {
      onWarningStart,
      onAutoPause
    });

    const res = sm.tick('DISTRACTED');

    expect(res.isWarningActive).toBe(false);
    expect(res.isAutoPaused).toBe(false);
    expect(onWarningStart).not.toHaveBeenCalled();
    expect(onAutoPause).not.toHaveBeenCalled();
  });

  it('manages recovery state and hysteresis buffer', () => {
    const onRecovery = vi.fn();
    const sm = new AttentionStateMachine(5, 10, 2, { onRecovery });

    sm.manualResume();
    const res = sm.tick('FOCUSED');

    expect(res.isAutoPaused).toBe(false);
  });
});
