/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * YouTube IFrame Player API Wrapper
 */

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

export class YouTubeService {
  private player: any = null;
  private apiInitPromise: Promise<void> | null = null;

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
    onStateChange?: (state: number) => void,
    onReady?: () => void
  ): Promise<any> {
    await this.loadApi();

    return new Promise((resolve, reject) => {
      try {
        if (this.player) {
          try {
            this.player.destroy();
          } catch {
            // Cleanup previous instance
          }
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
              if (onReady) onReady();
              resolve(event.target);
            },
            onStateChange: (event: any) => {
              if (onStateChange) onStateChange(event.data);
            },
            onError: (err: any) => {
              reject(err);
            }
          }
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  public play() {
    if (this.player && typeof this.player.playVideo === 'function') {
      this.player.playVideo();
    }
  }

  public pause() {
    if (this.player && typeof this.player.pauseVideo === 'function') {
      this.player.pauseVideo();
    }
  }

  public isPlaying(): boolean {
    if (this.player && typeof this.player.getPlayerState === 'function') {
      return this.player.getPlayerState() === window.YT.PlayerState.PLAYING;
    }
    return false;
  }

  public destroy() {
    if (this.player && typeof this.player.destroy === 'function') {
      try {
        this.player.destroy();
      } catch {
        // Destroy safety
      }
      this.player = null;
    }
  }
}
