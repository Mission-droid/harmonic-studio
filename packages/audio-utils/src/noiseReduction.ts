/**
 * Spectral noise reduction and gating utilities for real-time audio cleaning.
 */

export interface NoiseReductionOptions {
  threshold: number; // dB threshold for gate/reduction
  reductionAmount: number; // attenuation factor (0.0 to 1.0)
}

/**
 * Applies a simple spectral gate / noise reduction pass to a Float32Array audio buffer block.
 * @param buffer Audio channel sample buffer in place.
 * @param options Configuration for threshold and reduction intensity.
 */
export function applyNoiseReduction(buffer: Float32Array, options: NoiseReductionOptions): void {
  const thresholdLinear = Math.pow(10, options.threshold / 20);
  const attenuation = Math.max(0, Math.min(1, 1 - options.reductionAmount));

  for (let i = 0; i < buffer.length; i++) {
    const sample = buffer[i];
    const absSample = Math.abs(sample);

    // If signal is below noise threshold, attenuate
    if (absSample < thresholdLinear) {
      buffer[i] = sample * attenuation;
    }
  }
}
