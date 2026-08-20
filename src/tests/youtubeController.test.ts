import { describe, it, expect } from 'vitest';
import { YouTubeController } from '../youtube/youtubeController';

describe('YouTube Controller Module', () => {
  const controller = YouTubeController.getInstance();

  it('starts with unready state by default', () => {
    expect(controller.isReady()).toBe(false);
    const status = controller.getPlayerStatus();
    expect(status.isReady).toBe(false);
    expect(status.autoPaused).toBe(false);
    expect(status.userInitiatedPause).toBe(false);
  });

  it('safely rejects auto-pause when player is not ready', () => {
    const res = controller.triggerAutoPause();
    expect(res).toBe(false);
  });
});
