import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { PlaybackController } from '@harmonic/audio-engine';
import type { WaveformPeakData } from '@harmonic/audio-utils';

interface WaveformCanvasProps {
  peakData: WaveformPeakData;
  currentTime?: number;
  duration?: number;
  onSeek?: (time: number) => void;
  playbackController?: PlaybackController;
  width?: number;
  height?: number;
  className?: string;
}

export const WaveformCanvas: React.FC<WaveformCanvasProps> = ({
  peakData,
  currentTime,
  duration,
  onSeek,
  playbackController,
  width = 800,
  height = 128,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{
    id: number;
    clientX: number;
    viewStart: number;
    moved: boolean;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [viewStart, setViewStart] = useState(0);
  const [controllerTime, setControllerTime] = useState(0);
  const totalDuration = duration ?? playbackController?.state.duration ?? peakData.duration;
  const visibleDuration = totalDuration > 0 ? totalDuration / zoom : 0;
  const maxViewStart = Math.max(0, totalDuration - visibleDuration);
  const visibleStart = Math.min(maxViewStart, Math.max(0, viewStart));
  const visibleEnd = visibleStart + visibleDuration;
  const playheadTime = currentTime ?? controllerTime;
  const canSeek = Boolean(onSeek || playbackController);

  useEffect(() => {
    if (!playbackController) return;

    let frame = 0;
    const updateTime = () => {
      setControllerTime(playbackController.state.currentTime);
      frame = requestAnimationFrame(updateTime);
    };

    updateTime();
    return () => cancelAnimationFrame(frame);
  }, [playbackController]);

  const seekTo = useCallback(
    (time: number) => {
      if (totalDuration <= 0) return;
      const target = Math.min(totalDuration, Math.max(0, time));
      playbackController?.seek(target);
      onSeek?.(target);
      setControllerTime(target);
    },
    [onSeek, playbackController, totalDuration]
  );

  const zoomTo = useCallback(
    (nextZoom: number, anchor = 0.5) => {
      if (totalDuration <= 0) return;
      const clampedZoom = Math.min(64, Math.max(1, nextZoom));
      const anchorTime = visibleStart + anchor * visibleDuration;
      const nextVisibleDuration = totalDuration / clampedZoom;
      const nextStart = anchorTime - anchor * nextVisibleDuration;

      setZoom(clampedZoom);
      setViewStart(
        Math.min(
          totalDuration - nextVisibleDuration,
          Math.max(0, nextStart)
        )
      );
    },
    [totalDuration, visibleDuration, visibleStart]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#18181b'; // --bg-surface
    ctx.fillRect(0, 0, width, height);

    if (
      !peakData?.minPeaks?.length ||
      !peakData.maxPeaks?.length ||
      totalDuration <= 0 ||
      visibleDuration <= 0
    ) {
      return;
    }

    const { minPeaks, maxPeaks } = peakData;
    const peakCount = Math.min(minPeaks.length, maxPeaks.length);
    const sliceWidth = width / peakCount;
    const firstPeak = Math.max(
      0,
      Math.floor((visibleStart / totalDuration) * peakCount)
    );
    const lastPeak = Math.min(
      peakCount,
      Math.ceil((visibleEnd / totalDuration) * peakCount)
    );

    ctx.lineWidth = 1;
    ctx.strokeStyle = '#3b82f6'; // --accent-primary
    ctx.fillStyle = '#3b82f6';

    const middle = height / 2;

    ctx.beginPath();
    for (let i = firstPeak; i < lastPeak; i++) {
      const time = (i / peakCount) * totalDuration;
      const x = ((time - visibleStart) / visibleDuration) * width;
      const min = minPeaks[i];
      const max = maxPeaks[i];

      const yMin = middle + min * middle;
      const yMax = middle + max * middle;

      ctx.moveTo(x, yMin);
      ctx.lineTo(x + sliceWidth * zoom, yMax);
    }
    ctx.stroke();

    // Draw playhead
    if (playheadTime >= visibleStart && playheadTime <= visibleEnd) {
      const playheadX =
        ((playheadTime - visibleStart) / visibleDuration) * width;
      ctx.strokeStyle = '#ef4444'; // --meter-peak
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playheadX, 0);
      ctx.lineTo(playheadX, height);
      ctx.stroke();
    }
  }, [
    peakData,
    playheadTime,
    totalDuration,
    visibleDuration,
    visibleEnd,
    visibleStart,
    zoom,
    width,
    height,
  ]);

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0 || !totalDuration) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = {
      id: event.pointerId,
      clientX: event.clientX,
      viewStart: visibleStart,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId || zoom <= 1) return;

    const deltaX = event.clientX - pointer.clientX;
    if (Math.abs(deltaX) > 3) pointer.moved = true;
    if (!pointer.moved) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nextStart =
      pointer.viewStart - (deltaX / rect.width) * visibleDuration;
    setViewStart(Math.min(maxViewStart, Math.max(0, nextStart)));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    pointerRef.current = null;
    event.currentTarget.releasePointerCapture(event.pointerId);

    if (pointer.moved || !canSeek || totalDuration <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const x = Math.min(rect.width, Math.max(0, event.clientX - rect.left));
    seekTo(visibleStart + (x / rect.width) * visibleDuration);
  };

  const handlePointerCancel = () => {
    pointerRef.current = null;
  };

  const handleWheel = (event: React.WheelEvent<HTMLCanvasElement>) => {
    if (totalDuration <= 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const anchor = rect.width > 0
      ? Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      : 0.5;

    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      zoomTo(zoom * Math.exp(-event.deltaY * 0.002), anchor);
      return;
    }

    const delta = event.deltaX || (event.shiftKey ? event.deltaY : 0);
    if (delta === 0 || zoom <= 1) return;
    event.preventDefault();
    setViewStart(
      Math.min(
        maxViewStart,
        Math.max(0, visibleStart + (delta / Math.max(1, rect.width)) * visibleDuration)
      )
    );
  };

  return (
    <div className="inline-flex flex-col gap-1">
      <div aria-label="Waveform zoom controls" className="flex items-center gap-1" role="toolbar">
        <button
          aria-label="Zoom out"
          className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 disabled:opacity-40"
          disabled={zoom <= 1}
          onClick={() => zoomTo(zoom / 1.5)}
          type="button"
        >
          −
        </button>
        <span aria-live="polite" className="min-w-12 text-center text-xs text-zinc-400">
          {zoom.toFixed(1)}×
        </span>
        <button
          aria-label="Zoom in"
          className="rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 disabled:opacity-40"
          disabled={zoom >= 64}
          onClick={() => zoomTo(zoom * 1.5)}
          type="button"
        >
          +
        </button>
        <button
          aria-label="Reset waveform zoom and pan"
          className="ml-1 rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300"
          disabled={zoom === 1 && visibleStart === 0}
          onClick={() => {
            setZoom(1);
            setViewStart(0);
          }}
          type="button"
        >
          Fit
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onWheel={handleWheel}
        aria-label="Audio waveform. Click to seek; drag to pan when zoomed."
        role="img"
        className={`rounded-sm border border-zinc-800 bg-zinc-900 ${canSeek ? 'cursor-pointer' : ''} ${className}`}
        style={{ touchAction: 'none' }}
      />
    </div>
  );
};
