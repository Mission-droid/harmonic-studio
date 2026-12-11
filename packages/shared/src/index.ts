export * from "./types/audio";

export interface User {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AudioAsset {
  id: string;
  projectId: string;
  filename: string;
  originalFilename: string;
  fileSize: number;
  durationSeconds?: number;
  format: string;
  sampleRate?: number;
  channels?: number;
  s3Key: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessingJob {
  id: string;
  projectId: string;
  assetId: string;
  pipelineType: string;
  status: string;
  progressPercentage: number;
  parameters: Record<string, unknown>;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobOutput {
  id: string;
  jobId: string;
  stemName: string;
  s3Key: string;
  fileSize: number;
  format: string;
  createdAt: string;
}
