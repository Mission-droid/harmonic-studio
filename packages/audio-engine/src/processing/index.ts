export interface ProcessingParameters {
  [key: string]: string | number | boolean | null;
}

export interface ProcessingRequest {
  audioFileId: string;
  pipelineType: string;
  parameters: ProcessingParameters;
}

export interface ProcessingStatus {
  status: "queued" | "processing" | "completed" | "failed";
  progressPercentage: number;
  errorMessage?: string;
}
