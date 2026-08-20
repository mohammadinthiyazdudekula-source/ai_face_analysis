import { useState, useEffect, useRef, useCallback } from 'react';

export interface CameraState {
  stream: MediaStream | null;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string;
}

export function useCamera(initialDeviceId = '') {
  const [state, setState] = useState<CameraState>({
    stream: null,
    isActive: false,
    isLoading: false,
    error: null,
    devices: [],
    selectedDeviceId: initialDeviceId
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const isStartingRef = useRef<boolean>(false);

  const getDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = allDevices.filter((d) => d.kind === 'videoinput');
      setState((prev) => ({ ...prev, devices: videoDevices }));
    } catch (err) {
      console.warn('Failed to enumerate video devices:', err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (activeStreamRef.current) {
      activeStreamRef.current.getTracks().forEach((track) => track.stop());
      activeStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    isStartingRef.current = false;
    setState((prev) => ({
      ...prev,
      stream: null,
      isActive: false,
      isLoading: false
    }));
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      // Prevent rapid duplicate concurrent start attempts
      if (isStartingRef.current) return;
      isStartingRef.current = true;

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        isStartingRef.current = false;
        setState((prev) => ({
          ...prev,
          stream: null,
          isActive: false,
          isLoading: false,
          error: 'Webcam access is not supported by this browser context.'
        }));
        return;
      }

      try {
        if (activeStreamRef.current) {
          activeStreamRef.current.getTracks().forEach((track) => track.stop());
          activeStreamRef.current = null;
        }

        const targetDeviceId = deviceId || state.selectedDeviceId;
        let newStream: MediaStream | null = null;

        try {
          const constraints: MediaStreamConstraints = {
            video: targetDeviceId
              ? { deviceId: { exact: targetDeviceId }, width: { ideal: 640 }, height: { ideal: 480 } }
              : { width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
          };
          newStream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch (strictErr) {
          console.warn('Strict constraints failed, falling back to basic { video: true }', strictErr);
          newStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        activeStreamRef.current = newStream;

        if (videoRef.current && newStream) {
          videoRef.current.srcObject = newStream;
          await videoRef.current.play().catch(() => {});
        }

        isStartingRef.current = false;
        setState((prev) => ({
          ...prev,
          stream: newStream,
          isActive: true,
          isLoading: false,
          error: null,
          selectedDeviceId: targetDeviceId
        }));

        await getDevices();
      } catch (err) {
        isStartingRef.current = false;
        const errorName = (err as Error).name || '';
        let errorMsg = 'Failed to access camera stream.';

        if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
          errorMsg = 'Camera permission denied. Click the camera icon in your browser URL bar to allow access.';
        } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
          errorMsg = 'No webcam hardware detected on your device.';
        } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
          errorMsg = 'Camera is currently in use by another application (e.g. Zoom, Teams, Skype) or blocked by OS settings.';
        } else if (errorName === 'OverconstrainedError') {
          errorMsg = 'Camera does not support requested resolution.';
        } else {
          errorMsg = (err as Error).message || errorMsg;
        }

        setState((prev) => ({
          ...prev,
          stream: null,
          isActive: false,
          isLoading: false,
          error: errorMsg
        }));
      }
    },
    [state.selectedDeviceId, getDevices]
  );

  useEffect(() => {
    return () => {
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
      }
    };
  }, []);

  return {
    ...state,
    videoRef,
    startCamera,
    stopCamera
  };
}
