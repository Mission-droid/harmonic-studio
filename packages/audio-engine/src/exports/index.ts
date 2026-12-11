import type { ExportSettings } from "@harmonic/shared";

export interface ExportRequest {
  audioFileId: string;
  settings: ExportSettings;
}

export interface ExportResult {
  id: string;
  status: "queued" | "processing" | "completed" | "failed";
  downloadUrl?: string;
}
