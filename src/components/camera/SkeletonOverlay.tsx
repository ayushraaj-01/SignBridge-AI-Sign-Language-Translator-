import React, { useEffect, useRef } from 'react';
import { Landmark } from '../../types';

interface SkeletonOverlayProps {
  landmarksList: Landmark[][];
  width: number;
  height: number;
  isHighContrast?: boolean;
  mirrored?: boolean;
}

// MediaPipe 21 Hand Landmark Connections
const HAND_CONNECTIONS = [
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
  // Palm cross connections
  [5, 9], [9, 13], [13, 17],
];

export const SkeletonOverlay: React.FC<SkeletonOverlayProps> = ({
  landmarksList,
  width,
  height,
  isHighContrast = false,
  mirrored = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Helper: map landmark x to canvas x, mirroring if needed
  const px = (lm: Landmark) => mirrored ? (1 - lm.x) * width : lm.x * width;
  const py = (lm: Landmark) => lm.y * height;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    if (!landmarksList || landmarksList.length === 0) return;

    landmarksList.forEach((landmarks, handIndex) => {
      const boneColor = isHighContrast
        ? '#ffff00'
        : handIndex === 0
        ? '#38bdf8' // Cyan-blue for 1st hand
        : '#e879f9'; // Fuchsia for 2nd hand

      const jointColor = isHighContrast
        ? '#ff0000'
        : handIndex === 0
        ? '#0284c7'
        : '#c026d3';

      const tipColor = '#10b981'; // Emerald for fingertips

      // Draw Connection Bones
      ctx.lineWidth = isHighContrast ? 5 : 3.5;
      ctx.strokeStyle = boneColor;
      ctx.shadowColor = isHighContrast ? '#000' : boneColor;
      ctx.shadowBlur = 8;

      HAND_CONNECTIONS.forEach(([startIdx, endIdx]) => {
        const start = landmarks[startIdx];
        const end = landmarks[endIdx];
        if (start && end) {
          ctx.beginPath();
          ctx.moveTo(px(start), py(start));
          ctx.lineTo(px(end), py(end));
          ctx.stroke();
        }
      });

      // Draw Joint Nodes
      landmarks.forEach((lm, idx) => {
        const x = px(lm);
        const y = py(lm);
        const isFingertip = [4, 8, 12, 16, 20].includes(idx);
        const radius = isFingertip ? 6.5 : 4.5;

        // Glow halo
        ctx.beginPath();
        ctx.arc(x, y, radius + 3, 0, 2 * Math.PI);
        ctx.fillStyle = isFingertip ? 'rgba(16,185,129,0.25)' : 'rgba(56,189,248,0.18)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = isFingertip ? tipColor : jointColor;
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      });
    });
  }, [landmarksList, width, height, isHighContrast]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
    />
  );
};
