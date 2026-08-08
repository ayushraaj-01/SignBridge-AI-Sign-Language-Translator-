import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw, Maximize2, ShieldCheck, Zap, Activity, Eye, EyeOff } from 'lucide-react';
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

  // Initialize MediaPipe and enumerate camera devices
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
        'Unable to access camera. Please check camera permissions in your browser and make sure no other app is using it.'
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

  // Main high-performance landmark detection loop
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

        // Run hand landmark detector
        const results = handDetectorService.detectLandmarks(videoRef.current, now);
        setLandmarksList(results.landmarks);

        if (results.landmarks && results.landmarks.length > 0) {
          // Classify sign using 1st detected hand
          const detected = gestureClassifier.classifyGesture(results.landmarks[0], language);
          setCurrentSign(detected);

          if (detected && onSignDetectedRef.current) {
            onSignDetectedRef.current(detected);
          }

          // Run temporal stabilization & hold duration filtering for status update and sign recognition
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
      className={`relative w-full rounded-2xl overflow-hidden border transition-all duration-300 ${isHighContrast
          ? 'bg-black border-yellow-400 text-white'
          : 'bg-slate-900/90 border-slate-700/60 shadow-2xl backdrop-blur-xl'
        }`}
    >
      {/* Top Header Controls Bar */}
      <div className="flex items-center justify-between p-4 bg-slate-950/60 border-b border-slate-800/80 z-20 relative">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${isStreaming ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'
                }`}
            />
            <span
              className={`w-3 h-3 rounded-full absolute ${isStreaming ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
            />
            <span className="font-semibold text-xs text-slate-200 ml-2 uppercase tracking-wider">
              {isStreaming ? 'Camera Active' : 'Camera Off'}
            </span>
          </div>

          {isStreaming && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
              {fps} FPS
            </span>
          )}

          <span className="hidden sm:inline-flex text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            Model: {language}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSkeleton((v) => !v)}
            title={showSkeleton ? 'Hide Skeleton' : 'Show Skeleton'}
            className={`p-2 rounded-lg transition-colors text-slate-200 ${showSkeleton ? 'bg-brand-600/80 hover:bg-brand-700' : 'bg-slate-800/80 hover:bg-slate-700'
              }`}
          >
            {showSkeleton ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          {devices.length > 1 && (
            <button
              onClick={handleSwitchCamera}
              disabled={!isStreaming}
              title="Switch Camera"
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {!isStreaming ? (
            <button
              onClick={() => handleStartCamera()}
              disabled={!isModelReady}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-accent-600 hover:from-brand-600 hover:to-accent-700 text-white font-medium text-xs shadow-lg shadow-brand-500/25 transition-all transform active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Start Camera</span>
            </button>
          ) : (
            <button
              onClick={handleStopCamera}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-lg shadow-rose-600/25 transition-all transform active:scale-95"
            >
              <CameraOff className="w-4 h-4" />
              <span>Stop Camera</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Video Screen with Canvas Overlay */}
      <div className="relative aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 ${!isStreaming ? 'hidden' : 'block'
            }`}
        />

        {/* Skeleton Canvas Overlay */}
        {isStreaming && showSkeleton && (
          <SkeletonOverlay
            landmarksList={landmarksList}
            width={videoDimensions.width}
            height={videoDimensions.height}
            isHighContrast={isHighContrast}
            mirrored={true}
          />
        )}

        {/* Inactive Camera Overlay Placeholder */}
        {!isStreaming && (
          <div className="flex flex-col items-center justify-center p-8 text-center max-w-md">
            <div className="w-20 h-20 rounded-full bg-slate-800/90 border border-slate-700/80 flex items-center justify-center mb-4 text-brand-400 shadow-inner">
              <Camera className="w-10 h-10 animate-pulse" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Camera Feed Stopped</h3>
            <p className="text-xs text-slate-400 mb-6">
              Click &quot;Start Camera&quot; to begin capturing sign language gestures in real time using MediaPipe AI.
            </p>
            <button
              onClick={() => handleStartCamera()}
              disabled={!isModelReady}
              className="px-6 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm shadow-xl shadow-brand-500/30 transition-all transform hover:scale-105"
            >
              {isModelReady ? 'Enable Camera' : 'Loading AI Model...'}
            </button>
          </div>
        )}

        {/* Error Warning Display */}
        {errorMsg && (
          <div className="absolute inset-x-4 top-4 p-4 rounded-xl bg-rose-950/90 border border-rose-600 text-rose-200 text-xs shadow-2xl backdrop-blur-md z-30">
            <p className="font-semibold mb-1">Camera Notice:</p>
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Live Detected Sign Banner */}
        {isStreaming && currentSign && (
          <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between p-3.5 rounded-xl bg-slate-900/85 backdrop-blur-xl border border-brand-500/40 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-brand-500/20 text-brand-400 border border-brand-500/30">
                <Zap className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                  Detected Sign
                </span>
                <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-brand-200 to-accent-300">
                  {currentSign.name}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Hand Landmark Status Badge */}
        {isStreaming && landmarksList.length === 0 && (
          <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-lg bg-slate-900/80 backdrop-blur-md border border-slate-700/80 flex items-center gap-2 text-xs text-slate-300">
            <Activity className="w-4 h-4 text-amber-400 animate-spin" />
            <span>Position hand clearly in frame...</span>
          </div>
        )}
      </div>

      {/* Bottom Privacy Assurance Footer */}
      <div className="p-2.5 bg-slate-950/80 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 px-4">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Local Browser Processing (Privacy Guaranteed)</span>
        </div>
        <span className="hidden sm:inline">21 Hand Landmarks Tracked</span>
      </div>
    </div>
  );
};
