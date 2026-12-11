export interface AudioFile {
  id: string;
  name: string;
  filename: string;
  format: string;
  fileSize: number;
  durationSeconds: number;
  sampleRate: number;
  channels: number;
  bitDepth?: number;
  s3Key?: string;
  url?: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AudioProject {
  id: string;
  name: string;
  description?: string;
  organizationId?: string;
  ownerId: string;
  audioFiles: AudioFile[];
  exportSettings?: ExportSettings;
  createdAt: string;
  updatedAt: string;
}

export interface WaveformData {
  audioFileId: string;
  sampleRate: number;
  samplesPerPixel: number;
  durationSeconds: number;
  peaks: number[];
  rms: number[];
  min?: number[];
  max?: number[];
}

export interface LoudnessMetrics {
  audioFileId: string;
  integratedLoudness: number;
  loudnessRange: number;
  truePeak: number;
  momentaryLoudness?: number;
  shortTermLoudness?: number;
  unit: "LUFS";
}

export interface ExportSettings {
  format: "wav" | "flac" | "mp3" | "aac" | "aiff";
  bitDepth?: 16 | 24 | 32;
  sampleRate: number;
  channels: 1 | 2 | number;
  bitrate?: number;
  normalize: boolean;
  embedMetadata: boolean;
  metadata?: {
    title?: string;
    artist?: string;
    album?: string;
    processingProfile?: string;
  };
  bundleStems?: boolean;
}
