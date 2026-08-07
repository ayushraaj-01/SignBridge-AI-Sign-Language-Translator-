import React, { useEffect, useRef, useState } from 'react';
import type { Landmark } from '../../types';

// --- Real human hand photo imports ---
import aslHello from '../../assets/asl_hello.png';
import aslThankYou from '../../assets/asl_thank_you.png';
import aslYes from '../../assets/asl_yes.png';
import aslNo from '../../assets/asl_no.png';
import aslHelp from '../../assets/asl_help.png';
import aslWater from '../../assets/asl_water.png';
import aslFood from '../../assets/asl_food.png';
import aslILoveYou from '../../assets/asl_iloveyou.png';
import aslDoctor from '../../assets/asl_doctor.png';
import aslWhere from '../../assets/asl_where.png';
import aslPeace from '../../assets/asl_peace.png';
import aslOk from '../../assets/asl_ok.png';
import aslStop from '../../assets/asl_stop.png';
import aslPlease from '../../assets/asl_please.png';

const SIGN_PHOTOS: Record<string, string> = {
  'HELLO': aslHello,
  'THANK YOU': aslThankYou,
  'YES': aslYes,
  'NO': aslNo,
  'HELP': aslHelp,
  'WATER': aslWater,
  'FOOD': aslFood,
  'EAT': aslFood,
  'I LOVE YOU': aslILoveYou,
  'DOCTOR': aslDoctor,
  'WHERE': aslWhere,
  'NUMBER 1': aslWhere,
  'PEACE': aslPeace,
  'PEACE / VICTORY': aslPeace,
  'VICTORY': aslPeace,
  'OK': aslOk,
  'STOP': aslStop,
  'PLEASE': aslPlease,
};

interface SignVisualizerProps {
  signName: string;
  width?: number;
  height?: number;
}

// MediaPipe 21 Hand Landmark Connections
const CONNECTIONS = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Ring
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm Base
  [5, 9], [9, 13], [13, 17],
];

const FINGER_CHAINS = [
  [1, 2, 3, 4],   // Thumb
  [5, 6, 7, 8],   // Index
  [9, 10, 11, 12], // Middle
  [13, 14, 15, 16],// Ring
  [17, 18, 19, 20] // Pinky
];

function getLandmarksForSign(signName: string): Landmark[] {
  const normalized = signName.toUpperCase().trim();

  const buildPose = (
    fingerStates: [boolean, boolean, boolean, boolean, boolean],
    customTips?: { [jointIndex: number]: { x: number; y: number } },
    spreadFactor: number = 0.08
  ): Landmark[] => {
    const wrist = { x: 0.5, y: 0.85, z: 0 };
    const landmarks: Landmark[] = [wrist];

    const mcps = [
      { x: 0.38, y: 0.7 },
      { x: 0.4, y: 0.5 },
      { x: 0.5, y: 0.48 },
      { x: 0.6, y: 0.5 },
      { x: 0.68, y: 0.54 },
    ];

    const isThumbExt = fingerStates[0];
    landmarks.push({ x: 0.34, y: 0.65, z: 0 });
    landmarks.push({ x: 0.28, y: 0.55, z: 0 });
    landmarks.push({ x: isThumbExt ? 0.22 : 0.42, y: isThumbExt ? 0.46 : 0.52, z: 0 });
    landmarks.push(customTips?.[4] || { x: isThumbExt ? 0.16 : 0.45, y: isThumbExt ? 0.38 : 0.54, z: 0 });

    const isIndexExt = fingerStates[1];
    landmarks.push(mcps[1]);
    landmarks.push({ x: 0.39 - spreadFactor, y: isIndexExt ? 0.36 : 0.56, z: 0 });
    landmarks.push({ x: 0.38 - spreadFactor * 1.3, y: isIndexExt ? 0.24 : 0.62, z: 0 });
    landmarks.push(customTips?.[8] || { x: 0.37 - spreadFactor * 1.5, y: isIndexExt ? 0.12 : 0.65, z: 0 });

    const isMiddleExt = fingerStates[2];
    landmarks.push(mcps[2]);
    landmarks.push({ x: 0.5, y: isMiddleExt ? 0.34 : 0.55, z: 0 });
    landmarks.push({ x: 0.5, y: isMiddleExt ? 0.22 : 0.62, z: 0 });
    landmarks.push(customTips?.[12] || { x: 0.5, y: isMiddleExt ? 0.1 : 0.66, z: 0 });

    const isRingExt = fingerStates[3];
    landmarks.push(mcps[3]);
    landmarks.push({ x: 0.61 + spreadFactor, y: isRingExt ? 0.36 : 0.56, z: 0 });
    landmarks.push({ x: 0.62 + spreadFactor * 1.3, y: isRingExt ? 0.24 : 0.62, z: 0 });
    landmarks.push(customTips?.[16] || { x: 0.63 + spreadFactor * 1.5, y: isRingExt ? 0.13 : 0.65, z: 0 });

    const isPinkyExt = fingerStates[4];
    landmarks.push(mcps[4]);
    landmarks.push({ x: 0.72 + spreadFactor * 1.5, y: isPinkyExt ? 0.42 : 0.6, z: 0 });
    landmarks.push({ x: 0.75 + spreadFactor * 1.8, y: isPinkyExt ? 0.32 : 0.66, z: 0 });
    landmarks.push(customTips?.[20] || { x: 0.78 + spreadFactor * 2.0, y: isPinkyExt ? 0.22 : 0.7, z: 0 });

    return landmarks;
  };

  switch (normalized) {
    case 'HELLO':
      return buildPose([true, true, true, true, true], undefined, 0.08);
    case 'THANK YOU':
      return buildPose([true, true, true, true, true], undefined, 0.01);
    case 'YES':
      return buildPose([true, false, false, false, false], { 4: { x: 0.32, y: 0.18 } }, 0.02);
    case 'NO':
      return buildPose([false, false, false, false, false], {
        4: { x: 0.44, y: 0.48 },
        8: { x: 0.42, y: 0.47 },
        12: { x: 0.45, y: 0.47 },
      }, 0.02);
    case 'I LOVE YOU':
      return buildPose([true, true, false, false, true], undefined, 0.09);
    case 'PEACE':
    case 'PEACE / VICTORY':
    case 'VICTORY':
      return buildPose([false, true, true, false, false], undefined, 0.12);
    case 'OK':
      return buildPose([false, false, true, true, true], {
        4: { x: 0.4, y: 0.38 },
        8: { x: 0.4, y: 0.36 },
      }, 0.06);
    case 'STOP':
      return buildPose([true, true, true, true, true], undefined, 0.005);
    case 'HELP':
      return buildPose([true, false, false, false, false], { 4: { x: 0.5, y: 0.22 } });
    case 'WATER':
      return buildPose([false, true, true, true, false], undefined, 0.07);
    case 'FOOD':
    case 'EAT':
      return buildPose([false, false, false, false, false], {
        4: { x: 0.5, y: 0.42 },
        8: { x: 0.48, y: 0.4 },
        12: { x: 0.5, y: 0.39 },
        16: { x: 0.52, y: 0.4 },
        20: { x: 0.53, y: 0.42 },
      });
    case 'DOCTOR':
      return buildPose([false, true, true, false, false], {
        8: { x: 0.42, y: 0.32 },
        12: { x: 0.52, y: 0.32 },
      }, 0.05);
    case 'WHERE':
    case 'NUMBER 1':
      return buildPose([false, true, false, false, false], undefined, 0.02);
    case 'PLEASE':
      return buildPose([true, true, true, true, true], undefined, 0.02);
    default:
      return buildPose([true, true, true, true, true]);
  }
}

/** Draw only the AI skeleton onto a canvas (no background/silhouette — for photo mode overlay) */
function drawSkeletonOverlay(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number
) {
  // Bone connections
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 8;

  CONNECTIONS.forEach(([s, e]) => {
    const p1 = landmarks[s];
    const p2 = landmarks[e];
    if (p1 && p2) {
      ctx.beginPath();
      ctx.moveTo(p1.x * width, p1.y * height);
      ctx.lineTo(p2.x * width, p2.y * height);
      ctx.stroke();
    }
  });

  ctx.shadowBlur = 0;

  // Joint nodes
  landmarks.forEach((lm, idx) => {
    const isFingertip = [4, 8, 12, 16, 20].includes(idx);
    const isWrist = idx === 0;

    const radius = isFingertip ? 6 : isWrist ? 5 : 3.5;
    const fillColor = isFingertip ? '#10b981' : isWrist ? '#f59e0b' : '#0284c7';

    // Glow ring
    ctx.beginPath();
    ctx.arc(lm.x * width, lm.y * height, radius + 3, 0, 2 * Math.PI);
    ctx.fillStyle = isFingertip ? 'rgba(16,185,129,0.2)' : 'rgba(56,189,248,0.15)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(lm.x * width, lm.y * height, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  });
}

/** Draw full canvas-mode hand (for signs without a photo) */
function drawCanvasHand(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number,
  showSkeleton: boolean
) {
  ctx.clearRect(0, 0, width, height);

  const wrist = landmarks[0];
  const thumbCmc = landmarks[1];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];

  const handGrad = ctx.createLinearGradient(0, 0, width, height);
  handGrad.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
  handGrad.addColorStop(0.5, 'rgba(217, 119, 6, 0.28)');
  handGrad.addColorStop(1, 'rgba(180, 83, 9, 0.35)');

  ctx.beginPath();
  ctx.moveTo(wrist.x * width, wrist.y * height);
  ctx.quadraticCurveTo(thumbCmc.x * width * 0.9, thumbCmc.y * height, thumbCmc.x * width, thumbCmc.y * height);
  ctx.lineTo(indexMcp.x * width, indexMcp.y * height);
  ctx.lineTo(landmarks[9].x * width, landmarks[9].y * height);
  ctx.lineTo(landmarks[13].x * width, landmarks[13].y * height);
  ctx.lineTo(pinkyMcp.x * width, pinkyMcp.y * height);
  ctx.quadraticCurveTo(pinkyMcp.x * width * 1.1, wrist.y * height * 0.9, wrist.x * width, wrist.y * height);
  ctx.closePath();
  ctx.fillStyle = handGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.stroke();

  FINGER_CHAINS.forEach((chain, fIdx) => {
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const baseWidth = fIdx === 0 ? 24 : fIdx === 4 ? 18 : 22;
    ctx.lineWidth = baseWidth;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
    const startJoint = landmarks[chain[0]];
    ctx.moveTo(startJoint.x * width, startJoint.y * height);
    for (let i = 1; i < chain.length; i++) {
      const joint = landmarks[chain[i]];
      ctx.lineTo(joint.x * width, joint.y * height);
    }
    ctx.stroke();
    ctx.lineWidth = baseWidth + 3;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.stroke();
  });

  if (showSkeleton) {
    drawSkeletonOverlay(ctx, landmarks, width, height);
  }
}

interface SignVisualizerProps {
  signName: string;
  width?: number;
  height?: number;
  showSkeletonByDefault?: boolean;
  showToggle?: boolean;
}

export const SignVisualizer: React.FC<SignVisualizerProps> = ({
  signName,
  width = 240,
  height = 200,
  showSkeletonByDefault = false,
  showToggle = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(showSkeletonByDefault);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const normalized = signName.toUpperCase().trim();
  const photoSrc = SIGN_PHOTOS[normalized] ?? null;

  // Pre-load the image
  useEffect(() => {
    setImgLoaded(false);
    if (!photoSrc) return;

    const img = new Image();
    img.src = photoSrc;
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.onerror = () => {
      imgRef.current = null;
      setImgLoaded(false);
    };
  }, [photoSrc]);

  // Draw onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const landmarks = getLandmarksForSign(signName);

    if (photoSrc && imgRef.current && imgLoaded) {
      // --- PHOTO MODE: draw real hand image, then overlay skeleton ---
      const img = imgRef.current;

      // Fit image with contain-style scaling
      const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (width - drawW) / 2;
      const offsetY = (height - drawH) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      if (showSkeleton) {
        drawSkeletonOverlay(ctx, landmarks, width, height);
      }
    } else if (!photoSrc) {
      // --- CANVAS MODE fallback for signs without a photo ---
      drawCanvasHand(ctx, landmarks, width, height, showSkeleton);
    }
    // If photo is loading, canvas is blank — handled by CSS spinner
  }, [signName, width, height, showSkeleton, imgLoaded, photoSrc]);

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-slate-700/60 flex flex-col items-center justify-center shadow-2xl backdrop-blur-xl group"
      style={{ background: photoSrc ? '#0f172a' : '#020617', width, height }}
    >
      {/* Real hand photo background (rendered via canvas above, but show a placeholder while loading) */}
      {photoSrc && !imgLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="animate-spin w-6 h-6 border-2 border-brand-400 border-t-transparent rounded-full" />
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block"
        style={{ opacity: photoSrc && !imgLoaded ? 0 : 1, transition: 'opacity 0.3s' }}
      />

      {/* Control Toggle — only in Learn mode */}
      {showToggle && (
        <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-slate-900/90 border border-slate-700/80 rounded-lg px-2 py-1 text-[10px] text-slate-300">
          <label className="flex items-center gap-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showSkeleton}
              onChange={(e) => setShowSkeleton(e.target.checked)}
              className="rounded bg-slate-800 border-slate-600 text-brand-500 focus:ring-brand-500 w-3 h-3"
            />
            <span>Show AI Nodes</span>
          </label>
        </div>
      )}

      {/* Label — only in Learn mode */}
      {showToggle && (
        <span className="absolute bottom-2 left-3 text-[10px] font-mono font-bold tracking-wider"
          style={{ color: photoSrc ? '#34d399' : '#fbbf24' }}
        >
          {photoSrc ? '📸' : '🖐️'} {photoSrc ? 'Real Hand Demo' : 'Skeleton Model'} ({signName})
        </span>
      )}
    </div>
  );
};
