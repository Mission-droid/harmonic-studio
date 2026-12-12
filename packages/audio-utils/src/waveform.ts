export interface WaveformPeakData {
  minPeaks: number[];
  maxPeaks: number[];
  duration: number;
  sampleRate: number;
  channels: number;
}

/**
 * Extracts multi-resolution peak envelope data from an AudioBuffer for waveform visualisation.
 * @param audioBuffer The decoded AudioBuffer from the Web Audio API.
 * @param samplesPerPixel The number of audio samples aggregated into a single pixel column (resolution).
 */
export function extractWaveformPeaks(
  audioBuffer: AudioBuffer,
  samplesPerPixel: number = 1000
): WaveformPeakData {
  if (!Number.isFinite(samplesPerPixel) || samplesPerPixel < 1) {
    throw new RangeError("samplesPerPixel must be a finite number of at least 1");
  }

  samplesPerPixel = Math.floor(samplesPerPixel);

  const numberOfChannels = audioBuffer.numberOfChannels;
  const length = audioBuffer.length;
  const sampleRate = audioBuffer.sampleRate;
  const duration = audioBuffer.duration;
  const numPeaks = Math.ceil(length / samplesPerPixel);
  const minPeaks = new Array<number>(numPeaks);
  const maxPeaks = new Array<number>(numPeaks);
  const channelData = Array.from({ length: numberOfChannels }, (_, channel) =>
    audioBuffer.getChannelData(channel)
  );

  for (let i = 0; i < numPeaks; i++) {
    const start = i * samplesPerPixel;
    const end = Math.min(start + samplesPerPixel, length);
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;

    for (const channel of channelData) {
      for (let j = start; j < end; j++) {
        const sample = channel[j];
        if (sample < min) min = sample;
        if (sample > max) max = sample;
      }
    }

    if (min === Number.POSITIVE_INFINITY) {
      min = 0;
      max = 0;
    }

    minPeaks[i] = min;
    maxPeaks[i] = max;
  }

  return {
    minPeaks,
    maxPeaks,
    duration,
    sampleRate,
    channels: numberOfChannels,
  };
}
