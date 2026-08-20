import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, AlertTriangle, Link as LinkIcon } from 'lucide-react';
import { youtubeController } from '../youtube/youtubeController';
import { extractYouTubeVideoId, DEFAULT_YOUTUBE_VIDEOS } from '../utils/youtube';
import type { AttentionState, YouTubePlayerStatus } from '../types';

interface YouTubePlayerContainerProps {
  attentionState: AttentionState;
  isWarningActive: boolean;
  warningCountdown: number;
  isAutoPaused: boolean;
  onManualResume: () => void;
}

export const YouTubePlayerContainer: React.FC<YouTubePlayerContainerProps> = ({
  attentionState,
  isWarningActive,
  warningCountdown,
  isAutoPaused,
  onManualResume
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [currentVideoId, setCurrentVideoId] = useState('rfscVS0vtbw');
  const [videoTitle, setVideoTitle] = useState('Python for Beginners - Full Course');
  const [ytStatus, setYtStatus] = useState<YouTubePlayerStatus>(youtubeController.getPlayerStatus());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  // Initialize YouTube Player via dedicated youtubeController
  useEffect(() => {
    let isMounted = true;

    youtubeController
      .createPlayer('fg-yt-player-element', currentVideoId, videoTitle)
      .then(() => {
        if (isMounted) setErrorMsg(null);
      })
      .catch(() => {
        if (isMounted) setErrorMsg('YouTube Player is initializing or blocked by browser policy.');
      });

    const unsubscribe = youtubeController.subscribe((status) => {
      if (isMounted) setYtStatus(status);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [currentVideoId, videoTitle]);

  const handleLoadUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;

    const videoId = extractYouTubeVideoId(urlInput);
    if (!videoId) {
      setErrorMsg('Please enter a valid YouTube video URL or 11-character video ID.');
      return;
    }

    setErrorMsg(null);
    const newTitle = `YouTube Video (${videoId})`;
    setCurrentVideoId(videoId);
    setVideoTitle(newTitle);
    setUrlInput('');
  };

  const handleSelectPreset = (video: typeof DEFAULT_YOUTUBE_VIDEOS[0]) => {
    setErrorMsg(null);
    setCurrentVideoId(video.id);
    setVideoTitle(video.title);
  };

  const handleResumeClick = () => {
    onManualResume();
    youtubeController.manualResume();
  };

  const isVideoPlaying = ytStatus.playerState === 1;

  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl backdrop-blur-md">
      <form onSubmit={handleLoadUrl} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste YouTube URL (e.g. https://www.youtube.com/watch?v=...)"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-9 pr-4 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 transition-all active:scale-95"
        >
          Load Video
        </button>
      </form>

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-slate-400">Quick Test Videos:</span>
        {DEFAULT_YOUTUBE_VIDEOS.map((v) => (
          <button
            key={v.id}
            onClick={() => handleSelectPreset(v)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
              currentVideoId === v.id
                ? 'bg-indigo-600/30 text-indigo-300 ring-1 ring-indigo-500/50'
                : 'bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {v.title}
          </button>
        ))}
      </div>

      <div
        ref={containerRef}
        className="relative aspect-video w-full overflow-hidden rounded-xl bg-black border border-slate-800 shadow-inner"
      >
        <div id="fg-yt-player-element" className="h-full w-full" />

        {errorMsg && (
          <div className="absolute inset-x-4 top-4 z-20 rounded-xl bg-rose-950/90 p-3 text-xs font-semibold text-rose-200 ring-1 ring-rose-800 backdrop-blur-md">
            {errorMsg}
          </div>
        )}

        {/* WARNING COUNTDOWN OVERLAY */}
        {isWarningActive && !isAutoPaused && (
          <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between bg-gradient-to-r from-amber-600/95 via-amber-500/95 to-amber-600/95 px-4 py-3 text-white backdrop-blur-md animate-pulse shadow-lg">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-6 w-6 text-yellow-200 shrink-0" />
              <div>
                <h4 className="text-sm font-extrabold tracking-wide">⚠️ STAY FOCUSED</h4>
                <p className="text-xs text-yellow-100">
                  Your attention appears to be drifting. Look back at the screen!
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 rounded-xl bg-black/40 px-3.5 py-1.5 font-mono text-sm font-black ring-1 ring-white/20">
              <span>Auto-pausing in</span>
              <span className="text-amber-300 text-lg">{warningCountdown}s</span>
            </div>
          </div>
        )}

        {/* AUTO-PAUSE OVERLAY */}
        {isAutoPaused && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center backdrop-blur-md animate-fadeIn">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/30">
              <Pause className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-2xl font-black text-white">⏸ VIDEO PAUSED</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-300 leading-relaxed">
              FocusGuard AI detected sustained distraction or drowsiness. Take a moment and get back on track.
            </p>
            <button
              onClick={handleResumeClick}
              className="mt-6 flex items-center space-x-2 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-purple-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:scale-105 transition-all active:scale-95"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume Video</span>
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-800/80 pt-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Currently Watching</span>
          <h3 className="text-sm font-bold text-slate-100 truncate max-w-md">{videoTitle}</h3>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 text-xs font-semibold">
            {isVideoPlaying ? (
              <span className="flex items-center space-x-1 text-emerald-400">
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{ytStatus.stateName}</span>
              </span>
            ) : (
              <span className="flex items-center space-x-1 text-slate-400">
                <Pause className="h-3.5 w-3.5" />
                <span>{ytStatus.stateName}</span>
              </span>
            )}
          </div>

          <div className="flex items-center space-x-1.5 rounded-lg bg-slate-950 px-3 py-1.5 border border-slate-800 text-xs font-bold">
            <span className="text-slate-400">Status:</span>
            {attentionState === 'FOCUSED' && <span className="text-emerald-400">🟢 Focused</span>}
            {attentionState === 'DISTRACTED' && <span className="text-amber-400">🟡 Distracted</span>}
            {attentionState === 'DROWSY' && <span className="text-orange-400">🟠 Drowsy</span>}
            {attentionState === 'AWAY' && <span className="text-rose-400">🔴 Away</span>}
          </div>
        </div>
      </div>
    </div>
  );
};
