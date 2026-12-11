import React from 'react';

interface PeakMeterProps {
  value: number; // dB value, e.g., -60 to 0+
  minDb?: number;
  maxDb?: number;
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

export const PeakMeter: React.FC<PeakMeterProps> = ({
  value,
  minDb = -60,
  maxDb = 0,
  orientation = 'vertical',
  className = '',
}) => {
  // Normalize value to percentage 0 - 100
  const clampedValue = Math.max(minDb, Math.min(maxDb, value));
  const percentage = ((clampedValue - minDb) / (maxDb - minDb)) * 100;

  return (
    <div
      className={`relative bg-zinc-950 border border-zinc-800 overflow-hidden rounded-sm ${
        orientation === 'vertical' ? 'w-3 h-32' : 'w-32 h-3'
      } ${className}`}
    >
      <div
        className={`absolute bottom-0 left-0 transition-all duration-75 ease-out ${
          orientation === 'vertical' ? 'w-full' : 'h-full'
        }`}
        style={{
          [orientation === 'vertical' ? 'height' : 'width']: `${percentage}%`,
          background: 'linear-gradient(to top, #10b981 0%, #10b981 70%, #f59e0b 85%, #ef4444 100%)',
        }}
      />
    </div>
  );
};
