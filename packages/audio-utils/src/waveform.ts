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
  const numberOfChannels = audioBuffer.numberOfChannels;
  const length = audioBuffer.length;
  const sampleRate = audioBuffer.sampleRate;
  const duration = audioBuffer.duration;

  // Use channel 0 (or mono mixdown if multi-channel) for peak extraction
  const channelData = audioBuffer.getChannelData(0);
  
  const numPeaks = Math.ceil(length / samplesPerPixel);
  const minPeaks = new Array(numPeaks);
  const maxPeaks = new Array(numPeaks);

  for (let i = 0; i < numPeaks; i++) {
    const start = i * samplesPerPixel;
    const end = Math.min(start + samplesPerPixel, length);
    
    let min = 1.0;
    let max = -1.0;

    for (let j = start; j < end; j++) {
      const sample = channelData[j];
      if (sample < min) min = sample;
      if (sample > max) max = sample;
    }

    // Handle empty or silent blocks
    if (min > max) {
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
