import { generatePresignedUploadUrl } from "./upload";

// Mock AWS SDK
jest.mock("@aws-sdk/client-s3", () => {
  return {
    S3Client: jest.fn().mockImplementation(() => ({})),
    PutObjectCommand: jest.fn().mockImplementation((input) => input),
  };
});

jest.mock("@aws-sdk/s3-request-presigner", () => {
  return {
    getSignedUrl: jest.fn().mockResolvedValue("https://mock-s3-presigned-url.com/upload"),
  };
});

describe("generatePresignedUploadUrl", () => {
  const validRequest = {
    projectId: "project-123",
    filename: "test-audio.wav",
    fileSize: 1024 * 1024 * 10, // 10MB
    format: "wav",
    userId: "user-456",
  };

  it("should generate a presigned upload URL for a valid request", async () => {
    const result = await generatePresignedUploadUrl(validRequest);

    expect(result).toHaveProperty("uploadUrl");
    expect(result).toHaveProperty("assetId");
    expect(result).toHaveProperty("s3Key");
    expect(result.uploadUrl).toBe("https://mock-s3-presigned-url.com/upload");
    expect(result.s3Key).toContain("project-123/assets/");
  });

  it("should throw an error if file size exceeds 2GB", async () => {
    const oversizedRequest = {
      ...validRequest,
      fileSize: 2049 * 1024 * 1024, // 2049MB (> 2GB)
    };

    await expect(generatePresignedUploadUrl(oversizedRequest)).rejects.toThrow(
      "File size exceeds maximum limit of 2GB."
    );
  });

  it("should throw an error if audio format is unsupported", async () => {
    const invalidFormatRequest = {
      ...validRequest,
      filename: "document.pdf",
    };

    await expect(generatePresignedUploadUrl(invalidFormatRequest)).rejects.toThrow(
      "Unsupported audio format. Allowed formats: wav, flac, mp3, aiff, aac"
    );
  });
});
