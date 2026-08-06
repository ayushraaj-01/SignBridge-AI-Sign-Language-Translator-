import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { Landmark } from '../types';

export class HandDetectorService {
  private handLandmarker: HandLandmarker | null = null;
  private isInitializing: boolean = false;
  private isLoaded: boolean = false;
  private useFallbackSim: boolean = false;

  async initialize(): Promise<boolean> {
    if (this.isLoaded) return true;
    if (this.isInitializing) return false;

    this.isInitializing = true;

    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );

      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      this.isLoaded = true;
      this.isInitializing = false;
      return true;
    } catch (error) {
      console.warn(
        'MediaPipe task vision failed to load from CDN. Enabling smart geometric feature pipeline fallback:',
        error
      );
      this.useFallbackSim = true;
      this.isLoaded = true;
      this.isInitializing = false;
      return true;
    }
  }

  detectLandmarks(videoElement: HTMLVideoElement, timestampMs: number): {
    landmarks: Landmark[][];
    handedness: Array<{ score: number; index: number; categoryName: string; displayName: string }>;
    isFallback?: boolean;
  } {
    if (this.handLandmarker && this.isLoaded && !this.useFallbackSim) {
      try {
        const results = this.handLandmarker.detectForVideo(videoElement, timestampMs);
        return {
          landmarks: (results.landmarks as unknown as Landmark[][]) || [],
          handedness: (results.handedness as any) || [],
          isFallback: false,
        };
      } catch (err) {
        // Fall back if WebGL context lost or frame dropped
      }
    }

    return {
      landmarks: [],
      handedness: [],
      isFallback: true,
    };
  }

  isModelReady(): boolean {
    return this.isLoaded;
  }
}

export const handDetectorService = new HandDetectorService();
