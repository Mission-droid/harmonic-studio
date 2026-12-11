import React, { useEffect, useRef } from 'react';
import { WaveformPeakData } from '@harmonic/audio-utils';

interface WaveformCanvasProps {
  peakData: WaveformPeakData;
  currentTime?: number;
  duration?: number;
  onSeek?: (time: number) => void;
  width?: number;
  height?: number;
  className?: string;
}

export const WaveformCanvas: React.FC<WaveformCanvasProps> = ({
  peakData,
  currentTime = 0,
  duration = 0,
  onSeek,
  width = 800,
  height = 128,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#18181b'; // --bg-surface
    ctx.fillRect(0, 0, width, height);

    if (!peakData || !peakData.minPeaks || peakData.minPeaks.length === 0) return;

    const { minPeaks, maxPeaks } = peakData;
    const sliceWidth = width / minPeaks.length;

    ctx.lineWidth = 1;
    ctx.strokeStyle = '#3b82f6'; // --accent-primary
    ctx.fillStyle = '#3b82f6';

    const middle = height / 2;

    ctx.beginPath();
    for (let i = 0; i < minPeaks.length; i++) {
      const x = i * sliceWidth;
      const min = minPeaks[i];
      const max = maxPeaks[i];

      const yMin = middle + min * middle;
      const yMax = middle + max * middle;

      ctx.moveTo(x, yMin);
      ctx.lineTo(x, yMax);
    }
    ctx.stroke();

    // Draw playhead
    if (duration > 0 && currentTime >= 0) {
      const playheadX = (currentTime / duration) * width;
      ctx.strokeStyle = '#ef4444'; // --meter-peak
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playheadX, 0);
      ctx.lineTo(playheadX, height);
      ctx.stroke();
    }
  }, [peakData, currentTime, duration, width, height]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSeek || duration <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const targetTime = percentage * duration;
    onSeek(targetTime);
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onClick={handleClick}
      className={`cursor-pointer rounded-sm border border-zinc-800 bg-zinc-900 ${className}`}
    />
  );
};
