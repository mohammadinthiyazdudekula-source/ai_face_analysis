/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from 'react';
import { Camera, Users, RefreshCw, Eye, AlertTriangle } from 'lucide-react';
import type { VisionAnalysis } from '../types';

interface WebcamPanelProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isCameraActive: boolean;
  isLoading: boolean;
  error: string | null;
  analysis: VisionAnalysis;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string;
  onSelectDevice: (id: string) => void;
  onStartCamera: () => void;
  onStopCamera: () => void;
}

export const WebcamPanel: React.FC<WebcamPanelProps> = ({
  videoRef,
  isCameraActive,
  isLoading,
  error,
  analysis,
  devices,
  selectedDeviceId,
  onSelectDevice,
  onStartCamera,
  onStopCamera
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showMeshOverlay, setShowMeshOverlay] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video || !isCameraActive || !analysis.faceDetected) {
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!showMeshOverlay) return;

    ctx.fillStyle = analysis.state === 'FOCUSED' ? '#10b981' : analysis.state === 'DISTRACTED' ? '#f59e0b' : '#ef4444';
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
    ctx.lineWidth = 1;

    if (video.videoWidth && video.videoHeight) {
      const minX = 0.2 * canvas.width;
      const maxX = 0.8 * canvas.width;
      const minY = 0.15 * canvas.height;
      const maxY = 0.85 * canvas.height;

      ctx.beginPath();
      ctx.roundRect(minX, minY, maxX - minX, maxY - minY, 12);
      ctx.stroke();
    }
  }, [analysis, isCameraActive, showMeshOverlay, videoRef]);

  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Camera className="h-4 w-4 text-indigo-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Your Camera</h3>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowMeshOverlay(!showMeshOverlay)}
            title="Toggle landmark visualizer"
            className={`rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
              showMeshOverlay
                ? 'bg-indigo-600/30 text-indigo-300 ring-1 ring-indigo-500/50'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Eye className="h-3.5 w-3.5 inline mr-1" />
            Mesh
          </button>

          {isCameraActive ? (
            <button
              onClick={onStopCamera}
              className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
            >
              Stop Stream
            </button>
          ) : (
            <button
              onClick={onStartCamera}
              className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Start Camera
            </button>
          )}
        </div>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-950 border border-slate-800/80">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover transform -scale-x-100 ${
            !isCameraActive ? 'hidden' : ''
          }`}
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full transform -scale-x-100"
        />

        {!isCameraActive && !isLoading && !error && (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
            <Camera className="h-10 w-10 text-slate-600" />
            <p className="mt-2 text-xs font-medium text-slate-400">Camera offline</p>
            <button
              onClick={onStartCamera}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
            >
              Enable Camera
            </button>
          </div>
        )}

        {isLoading && (
          <div className="flex h-full w-full items-center justify-center bg-slate-950/90">
            <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 p-4 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-500 mb-2" />
            <p className="text-xs font-semibold text-rose-300 max-w-xs">{error}</p>
            <button
              onClick={onStartCamera}
              className="mt-3 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Retry Camera Access
            </button>
          </div>
        )}

        {isCameraActive && (
          <div className="absolute top-2 left-2 flex flex-wrap gap-1.5 z-10">
            {analysis.faceCount === 0 && (
              <span className="rounded-md bg-rose-950/80 px-2 py-0.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-800 backdrop-blur-md">
                No face detected
              </span>
            )}
            {analysis.faceCount === 1 && (
              <span className="rounded-md bg-emerald-950/80 px-2 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-800 backdrop-blur-md flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Face detected
              </span>
            )}
            {analysis.faceCount > 1 && (
              <span className="rounded-md bg-amber-950/80 px-2 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-amber-800 backdrop-blur-md flex items-center gap-1">
                <Users className="h-3 w-3" />
                Multiple faces detected
              </span>
            )}
          </div>
        )}

        {isCameraActive && (
          <div className="absolute bottom-2 right-2 rounded-md bg-slate-950/80 px-2 py-0.5 text-[10px] font-mono text-slate-400 ring-1 ring-slate-800 backdrop-blur-md">
            {analysis.fps} FPS
          </div>
        )}
      </div>

      {devices.length > 1 && (
        <div className="mt-3">
          <select
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {devices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Camera ${d.deviceId.slice(0, 5)}...`}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
