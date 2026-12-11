import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";

interface PresignedUrlRequest {
  projectId: string;
  filename: string;
  fileSize: number;
  format: string;
  userId: string;
}

interface PresignedUrlResponse {
  uploadUrl: string;
  assetId: string;
  s3Key: string;
}

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "mock_access_key",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "mock_secret_key",
  },
  ...(process.env.S3_ENDPOINT && {
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
  }),
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || "core-audio-platform-assets";
const MAX_FILE_SIZE = 2048 * 1024 * 1024; // 2GB limit supporting up to 2-hour audio files
const ALLOWED_FORMATS = ["wav", "flac", "mp3", "aiff", "aac"];

function getContentType(extension: string): string {
  switch (extension) {
    case "wav":
      return "audio/wav";
    case "mp3":
      return "audio/mpeg";
    case "aac":
      return "audio/aac";
    case "flac":
      return "audio/flac";
    case "aiff":
      return "audio/aiff";
    default:
      return "application/octet-stream";
  }
}

export async function generatePresignedUploadUrl(
  req: PresignedUrlRequest
): Promise<PresignedUrlResponse> {
  // Validate file size
  if (req.fileSize > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds maximum limit of 2GB.`);
  }

  // Validate format
  const fileExtension = req.filename.split(".").pop()?.toLowerCase();
  if (!fileExtension || !ALLOWED_FORMATS.includes(fileExtension)) {
    throw new Error(`Unsupported audio format. Allowed formats: ${ALLOWED_FORMATS.join(", ")}`);
  }

  const assetId = uuidv4();
  const s3Key = `projects/${req.projectId}/assets/${assetId}.${fileExtension}`;
  const contentType = getContentType(fileExtension);

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
    ContentType: contentType,
    Metadata: {
      userId: req.userId,
      projectId: req.projectId,
      originalFilename: req.filename,
    },
  });

  // Generate presigned URL valid for 30 minutes for large file uploads
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 1800 });

  return {
    uploadUrl,
    assetId,
    s3Key,
  };
}
