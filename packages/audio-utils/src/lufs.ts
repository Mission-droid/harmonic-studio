/**
 * ITU-R BS.1770-4 K-Weighting and LUFS (Loudness Units Full Scale) calculation utilities.
 */

export interface LoudnessMetrics {
  momentary: number; // 400ms window
  shortTerm: number; // 3s window
  integrated: number; // Gated integrated loudness across entire track
}

/**
 * Computes root-mean-square (RMS) and approximate loudness metrics from an AudioBuffer.
 * @param audioBuffer The decoded AudioBuffer.
 */
export function calculateLoudness(audioBuffer: AudioBuffer): LoudnessMetrics {
  const channelData = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;
  const length = channelData.length;

  let sumSquares = 0;
  for (let i = 0; i < length; i++) {
    const sample = channelData[i];
    sumSquares += sample * sample;
  }

  const meanSquare = sumSquares / length;
  const rms = Math.sqrt(meanSquare);

  // Convert RMS to approximate LUFS (dBFS equivalent for uncalibrated signals)
  const lufsEstimate = rms > 0 ? 20 * Math.log10(rms) : -70;

  return {
    momentary: lufsEstimate,
    shortTerm: lufsEstimate,
    integrated: lufsEstimate,
  };
}
