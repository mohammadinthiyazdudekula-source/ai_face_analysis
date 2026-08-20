import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { FaceDetectionResult } from '../types';

export class FaceLandmarkerService {
  private static instance: FaceLandmarkerService | null = null;
  private landmarker: FaceLandmarker | null = null;
  private isInitializing = false;
  private initError: string | null = null;

  public static getInstance(): FaceLandmarkerService {
    if (!FaceLandmarkerService.instance) {
      FaceLandmarkerService.instance = new FaceLandmarkerService();
    }
    return FaceLandmarkerService.instance;
  }

  public async initialize(): Promise<boolean> {
    if (this.landmarker) return true;
    if (this.isInitializing) return false;

    this.isInitializing = true;
    this.initError = null;

    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
          delegate: 'GPU'
        },
        outputFaceBlendshapes: false,
        runningMode: 'VIDEO',
        numFaces: 2
      });

      this.isInitializing = false;
      return true;
    } catch (err) {
      console.warn('GPU landmarker init failed, retrying CPU fallback...', err);
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        this.landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: 'CPU'
          },
          outputFaceBlendshapes: false,
          runningMode: 'VIDEO',
          numFaces: 2
        });
        this.isInitializing = false;
        return true;
      } catch (fallbackErr) {
        this.initError = (fallbackErr as Error).message || 'Failed to initialize MediaPipe Face Landmarker';
        this.isInitializing = false;
        return false;
      }
    }
  }

  public detectForVideo(videoElement: HTMLVideoElement, timestamp: number): FaceDetectionResult {
    if (!this.landmarker || videoElement.readyState < 2) {
      return {
        faceDetected: false,
        faceCount: 0,
        landmarks: null,
        timestamp
      };
    }

    try {
      const results = this.landmarker.detectForVideo(videoElement, timestamp);
      const faceCount = results.faceLandmarks ? results.faceLandmarks.length : 0;
      const faceDetected = faceCount > 0;
      const landmarks = faceDetected && results.faceLandmarks[0] ? results.faceLandmarks[0] : null;

      return {
        faceDetected,
        faceCount,
        landmarks,
        timestamp
      };
    } catch {
      return {
        faceDetected: false,
        faceCount: 0,
        landmarks: null,
        timestamp
      };
    }
  }

  public getInitError(): string | null {
    return this.initError;
  }

  public isReady(): boolean {
    return this.landmarker !== null;
  }

  public close() {
    if (this.landmarker) {
      this.landmarker.close();
      this.landmarker = null;
    }
  }
}
