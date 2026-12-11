import type { LoudnessMetrics, WaveformData } from "@harmonic/shared";

export interface WaveformAnalysisRequest {
  audioFileId: string;
}

export interface WaveformAnalysisResult {
  data: WaveformData;
}

export interface LoudnessAnalysisRequest {
  audioFileId: string;
}

export interface LoudnessAnalysisResult {
  metrics: LoudnessMetrics;
}
