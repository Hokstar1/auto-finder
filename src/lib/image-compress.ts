export interface CompressedImageResult {
  blob: Blob;
  fileName: string;
  contentType: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

const MAX_DIMENSION = 1600;
const QUALITY = 0.82;

/**
 * Resizes and compresses a browser image File to lightweight WebP (or JPEG fallback)
 * for fast mobile uploads and page loads in The Gambia.
 */
export async function compressCarImage(file: File): Promise<CompressedImageResult> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`"${file.name}" is not a supported image file.`);
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds the 20 MB maximum input limit.`);
  }

  const bitmap = await loadImageElement(file);
  const { width, height } = calculateTargetDimensions(bitmap.width, bitmap.height);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize canvas for image compression.");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);

  // Try WebP first; fall back to JPEG if browser cannot encode WebP
  let contentType = "image/webp";
  let blob = await canvasToBlob(canvas, contentType, QUALITY);
  if (!blob || blob.type !== "image/webp") {
    contentType = "image/jpeg";
    blob = await canvasToBlob(canvas, contentType, QUALITY);
  }

  if (!blob) {
    throw new Error(`Failed to compress "${file.name}".`);
  }

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "-") || "car";
  const ext = contentType === "image/webp" ? "webp" : "jpg";

  return {
    blob,
    fileName: `${baseName}-${Date.now()}.${ext}`,
    contentType,
    originalBytes: file.size,
    compressedBytes: blob.size,
    width,
    height,
  };
}

function calculateTargetDimensions(
  srcWidth: number,
  srcHeight: number
): { width: number; height: number } {
  if (srcWidth <= MAX_DIMENSION && srcHeight <= MAX_DIMENSION) {
    return { width: srcWidth, height: srcHeight };
  }

  const ratio = Math.min(MAX_DIMENSION / srcWidth, MAX_DIMENSION / srcHeight);
  return {
    width: Math.max(1, Math.round(srcWidth * ratio)),
    height: Math.max(1, Math.round(srcHeight * ratio)),
  };
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not decode image "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}
