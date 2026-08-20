/* eslint-disable @typescript-eslint/no-explicit-any */
import type { YouTubePlayerStatus } from '../types';

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

export class YouTubeController {
  private static instance: YouTubeController | null = null;
  private player: any = null;
  private isPlayerReady = false;
  private currentPlayerState = -1; // -1: unstarted
  private isUserInitiatedPause = false;
  private isAutoPaused = false;
  private currentVideoId: string | null = null;
  private currentVideoTitle = '';
  private stateChangeListeners: Array<(status: YouTubePlayerStatus) => void> = [];
  private apiInitPromise: Promise<void> | null = null;

  public static getInstance(): YouTubeController {
    if (!YouTubeController.instance) {
      YouTubeController.instance = new YouTubeController();
    }
    return YouTubeController.instance;
  }

  public loadApi(): Promise<void> {
    if (this.apiInitPromise) return this.apiInitPromise;

    this.apiInitPromise = new Promise<void>((resolve) => {
      if (window.YT && window.YT.Player) {
        resolve();
        return;
      }

      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (previousCallback) previousCallback();
        resolve();
      };

      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    });

    return this.apiInitPromise;
  }

  public async createPlayer(
    elementId: string,
    videoId: string,
    videoTitle = 'YouTube Video'
  ): Promise<any> {
    await this.loadApi();

    this.currentVideoId = videoId;
    this.currentVideoTitle = videoTitle;

    return new Promise((resolve, reject) => {
      try {
        if (this.player) {
          try {
            this.player.destroy();
          } catch {
            // Destroy previous instance
          }
          this.player = null;
          this.isPlayerReady = false;
        }

        this.player = new window.YT.Player(elementId, {
          height: '100%',
          width: '100%',
          videoId: videoId,
          playerVars: {
            autoplay: 1,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            origin: window.location.origin
          },
          events: {
            onReady: (event: any) => {
              this.isPlayerReady = true;
              this.currentPlayerState = event.target.getPlayerState();
              this.notifyListeners();
              resolve(event.target);
            },
            onStateChange: (event: any) => {
              const newState = event.data;
              this.currentPlayerState = newState;

              // YT.PlayerState.PAUSED = 2, PLAYING = 1
              if (newState === 2 && !this.isAutoPaused) {
                // User manually clicked pause on player controls
                this.isUserInitiatedPause = true;
              } else if (newState === 1) {
                // Video is playing -> reset manual pause flag
                this.isUserInitiatedPause = false;
              }

              this.notifyListeners();
            },
            onError: (err: any) => {
              console.warn('YouTube Player Error:', err);
              reject(err);
            }
          }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  public playVideo(): boolean {
    if (!this.isPlayerReady || !this.player) {
      console.warn('YouTube Controller: playVideo called before player is ready');
      return false;
    }
    try {
      this.isUserInitiatedPause = false;
      this.isAutoPaused = false;
      this.player.playVideo();
      this.notifyListeners();
      return true;
    } catch (err) {
      console.warn('Failed to play video:', err);
      return false;
    }
  }

  /**
   * Safe single-execution Auto Pause logic.
   * Only triggers if player is ready, video is currently PLAYING, and autoPause is not already active.
   */
  public triggerAutoPause(): boolean {
    if (!this.isPlayerReady || !this.player) {
      console.warn('YouTube player is not ready for auto-pause.');
      return false;
    }

    if (this.isAutoPaused) {
      // Already auto-paused; do not repeat command every frame
      return true;
    }

    if (this.isUserInitiatedPause) {
      // User manually paused video; do not force repeated auto-pause
      return false;
    }

    // Verify video is currently playing (1) or buffering (3)
    const currentState = this.getPlayerState();
    if (currentState !== 1 && currentState !== 3) {
      return false;
    }

    try {
      this.isAutoPaused = true;
      this.player.pauseVideo();

      // Pause Verification: verify after 300ms, retry once if needed
      setTimeout(() => {
        if (this.player && typeof this.player.getPlayerState === 'function') {
          const verifiedState = this.player.getPlayerState();
          if (verifiedState === 1) {
            console.warn('Auto-pause verification: video still playing, retrying pause once...');
            try {
              this.player.pauseVideo();
            } catch {
              // Safety catch
            }
          }
        }
      }, 300);

      this.notifyListeners();
      return true;
    } catch (err) {
      console.warn('Failed to auto-pause video:', err);
      return false;
    }
  }

  public manualResume(): boolean {
    this.isAutoPaused = false;
    this.isUserInitiatedPause = false;
    return this.playVideo();
  }

  public isReady(): boolean {
    return this.isPlayerReady;
  }

  public getPlayerState(): number {
    if (this.player && typeof this.player.getPlayerState === 'function') {
      return this.player.getPlayerState();
    }
    return this.currentPlayerState;
  }

  public getPlayerStatus(): YouTubePlayerStatus {
    const state = this.getPlayerState();
    const stateNames: Record<number, string> = {
      [-1]: 'UNSTARTED',
      [0]: 'ENDED',
      [1]: 'PLAYING',
      [2]: 'PAUSED',
      [3]: 'BUFFERING',
      [5]: 'CUED'
    };

    return {
      isReady: this.isPlayerReady,
      playerState: state,
      stateName: stateNames[state] || 'UNKNOWN',
      userInitiatedPause: this.isUserInitiatedPause,
      autoPaused: this.isAutoPaused,
      videoId: this.currentVideoId,
      videoTitle: this.currentVideoTitle
    };
  }

  public subscribe(listener: (status: YouTubePlayerStatus) => void): () => void {
    this.stateChangeListeners.push(listener);
    listener(this.getPlayerStatus());
    return () => {
      this.stateChangeListeners = this.stateChangeListeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    const status = this.getPlayerStatus();
    this.stateChangeListeners.forEach((l) => l(status));
  }

  public destroy() {
    if (this.player && typeof this.player.destroy === 'function') {
      try {
        this.player.destroy();
      } catch {
        // Destroy safety
      }
    }
    this.player = null;
    this.isPlayerReady = false;
    this.isAutoPaused = false;
    this.isUserInitiatedPause = false;
  }
}

export const youtubeController = YouTubeController.getInstance();
