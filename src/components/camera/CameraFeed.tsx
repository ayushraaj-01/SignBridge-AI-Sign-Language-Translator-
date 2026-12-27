import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw, Maximize2, Eye, EyeOff } from 'lucide-react';
import { cameraService, CameraDevice } from '../../services/cameraService';
import { handDetectorService } from '../../services/handDetectorService';
import { gestureClassifier } from '../../services/gestureClassifier';
import { SkeletonOverlay } from './SkeletonOverlay';
import { Landmark, DetectedSign } from '../../types';

interface CameraFeedProps {
  onSignDetected?: (sign: DetectedSign) => void;
  onSignRecognized?: (sign: DetectedSign) => void;
  onStatusUpdate?: (status: { state: 'detecting' | 'holding' | 'recognized' | 'idle'; progress: number; currentSign?: string }) => void;
  language?: 'ISL' | 'ASL';
  isHighContrast?: boolean;
  defaultShowSkeleton?: boolean;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({
  onSignDetected,
  onSignRecognized,
  onStatusUpdate,
  language = 'ISL',
  isHighContrast = false,
  defaultShowSkeleton = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [landmarksList, setLandmarksList] = useState<Landmark[][]>([]);
  const [currentSign, setCurrentSign] = useState<DetectedSign | null>(null);
  const [fps, setFps] = useState(0);
  const [videoDimensions, setVideoDimensions] = useState({ width: 640, height: 480 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isModelReady, setIsModelReady] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(defaultShowSkeleton);

  const requestRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  const onSignDetectedRef = useRef(onSignDetected);
  const onSignRecognizedRef = useRef(onSignRecognized);
  const onStatusUpdateRef = useRef(onStatusUpdate);

  useEffect(() => {
    onSignDetectedRef.current = onSignDetected;
  }, [onSignDetected]);

  useEffect(() => {
    onSignRecognizedRef.current = onSignRecognized;
  }, [onSignRecognized]);

  useEffect(() => {
    onStatusUpdateRef.current = onStatusUpdate;
  }, [onStatusUpdate]);

  useEffect(() => {
    async function init() {
      const ready = await handDetectorService.initialize();
      setIsModelReady(ready);

      const devList = await cameraService.getDevices();
      setDevices(devList);
      if (devList.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(devList[0].deviceId);
      }
    }
    init();
  }, []);

  const handleStartCamera = async (devId?: string | null) => {
    setErrorMsg(null);
    if (!videoRef.current) return;

    try {
      await cameraService.startCamera(videoRef.current, devId || selectedDeviceId);
      setIsStreaming(true);
      if (videoRef.current) {
        setVideoDimensions({
          width: videoRef.current.videoWidth || 640,
          height: videoRef.current.videoHeight || 480,
        });
      }
      startDetectionLoop();
    } catch (err: any) {
      console.error('Camera access error:', err);
      setErrorMsg(
        'Unable to access camera. Check browser camera permissions and ensure no other application is using it.'
      );
      setIsStreaming(false);
    }
  };

  const handleStopCamera = () => {
    cameraService.stopCamera();
    setIsStreaming(false);
    setLandmarksList([]);
    setCurrentSign(null);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
    if (onStatusUpdateRef.current) {
      onStatusUpdateRef.current({ state: 'idle', progress: 0 });
    }
  };

  const handleSwitchCamera = () => {
    if (devices.length <= 1) return;
    const currentIndex = devices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    const nextDev = devices[nextIndex].deviceId;
    setSelectedDeviceId(nextDev);
    if (isStreaming) {
      handleStartCamera(nextDev);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error('Fullscreen request failed:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const startDetectionLoop = () => {
    const processFrame = () => {
      if (videoRef.current && videoRef.current.readyState >= 2 && cameraService.isStreaming()) {
        const now = performance.now();
        frameCountRef.current++;
        if (now - lastFrameTimeRef.current >= 1000) {
          setFps(frameCountRef.current);
          frameCountRef.current = 0;
          lastFrameTimeRef.current = now;
        }

        const results = handDetectorService.detectLandmarks(videoRef.current, now);
        setLandmarksList(results.landmarks);

        if (results.landmarks && results.landmarks.length > 0) {
          const detected = gestureClassifier.classifyGesture(results.landmarks[0], language);
          setCurrentSign(detected);

          if (detected && onSignDetectedRef.current) {
            onSignDetectedRef.current(detected);
          }

          gestureClassifier.processPredictionWithStabilization(
            detected,
            (stableSign) => {
              if (onSignRecognizedRef.current) {
                onSignRecognizedRef.current(stableSign);
              }
            },
            (status) => {
              if (onStatusUpdateRef.current) onStatusUpdateRef.current(status);
            }
          );
        } else {
          setCurrentSign(null);
          gestureClassifier.processPredictionWithStabilization(
            null,
            () => {},
            (status) => {
              if (onStatusUpdateRef.current) onStatusUpdateRef.current(status);
            }
          );
        }
      }

      requestRef.current = requestAnimationFrame(processFrame);
    };

    requestRef.current = requestAnimationFrame(processFrame);
  };

  useEffect(() => {
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      cameraService.stopCamera();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-sm"
    >
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[var(--surface)] border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isStreaming ? 'bg-[var(--success)]' : 'bg-[var(--text-muted)]'
              }`}
            />
            <span className="font-semibold text-xs text-[var(--text)]">
              {isStreaming ? 'Camera active' : 'Camera off'}
            </span>
          </div>

          {isStreaming && (
            <span className="text-xs font-mono tabular-nums px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-secondary)] border border-[var(--border)]">
              {fps} fps
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSkeleton((v) => !v)}
            title={showSkeleton ? 'Hide hand skeleton' : 'Show hand skeleton'}
            aria-label={showSkeleton ? 'Hide hand skeleton' : 'Show hand skeleton'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              showSkeleton
                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
                : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            {showSkeleton ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Skeleton</span>
          </button>

          {devices.length > 1 && (
            <button
              onClick={handleSwitchCamera}
              disabled={!isStreaming}
              title="Switch Camera"
              aria-label="Switch Camera"
              className="p-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] disabled:opacity-40 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            aria-label="Toggle Fullscreen"
            className="p-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {!isStreaming ? (
            <button
              onClick={() => handleStartCamera()}
              disabled={!isModelReady}
              className="btn-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white font-semibold text-xs transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isModelReady ? 'Start Camera' : 'Loading...'}</span>
            </button>
          ) : (
            <button
              onClick={handleStopCamera}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--danger)] hover:opacity-90 text-white font-semibold text-xs transition-opacity"
            >
              <CameraOff className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {/* Video Viewport */}
      <div className="relative aspect-video w-full bg-[var(--surface-2)] flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 ${
            !isStreaming ? 'hidden' : 'block'
          }`}
        />

        {isStreaming && showSkeleton && (
          <SkeletonOverlay
            landmarksList={landmarksList}
            width={videoDimensions.width}
            height={videoDimensions.height}
            isHighContrast={isHighContrast}
            mirrored={true}
          />
        )}

        {/* Inactive Camera Placeholder */}
        {!isStreaming && (
          <div className="flex flex-col items-center justify-center p-8 text-center max-w-sm">
            <div className="w-14 h-14 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center mb-4 text-[var(--accent-text)]">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[var(--text)] mb-1.5">
              Camera is off
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-5 leading-relaxed">
              Start your camera to detect {language} hand signs locally in your browser.
            </p>
            <button
              onClick={() => handleStartCamera()}
              disabled={!isModelReady}
              className="btn-primary px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50 text-white font-semibold text-xs transition-colors"
            >
              {isModelReady ? 'Enable Camera' : 'Loading Hand Model...'}
            </button>
          </div>
        )}

        {/* Error Display */}
        {errorMsg && (
          <div className="absolute inset-x-4 top-4 p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--danger-border)] text-[var(--danger)] text-xs shadow-md z-30">
            <p className="font-semibold mb-0.5">Camera Access Required</p>
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Live Detected Sign Readout */}
        {isStreaming && currentSign && (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between px-4 py-2.5 rounded-xl bg-[var(--surface)]/95 border border-[var(--border)] shadow-sm">
            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)] block">
                Detected sign
              </span>
              <span className="text-base font-bold text-[var(--text)]">
                {currentSign.name}
              </span>
            </div>
            <span className="text-xs font-medium text-[var(--accent-text)]">
              {currentSign.category}
            </span>
          </div>
        )}

        {/* Waiting for hand prompt */}
        {isStreaming && landmarksList.length === 0 && (
          <div className="absolute top-3 left-3 z-20 px-3 py-1.5 rounded-lg bg-[var(--surface)]/90 border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)]">
            Position hand in frame
          </div>
        )}
      </div>
    </div>
  );
};
