export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
export const MAX_PREVIEW_IMAGES = 8;
export const MAX_PRODUCT_FILES = 10;

const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const DOWNLOAD_EXTENSIONS = new Set([
  ".zip", ".pdf", ".png", ".jpg", ".jpeg", ".webp", ".psd", ".ai", ".fig",
  ".tar", ".gz", ".tgz", ".rar", ".7z", ".txt", ".md", ".json", ".csv",
  ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".mp3", ".wav",
  ".mp4", ".mov", ".svg", ".epub",
]);

export function toMinorUnits(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const minor = Math.round(Number(trimmed) * 100);
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null;
}

export function fromMinorUnits(amount: number): string {
  return (amount / 100).toFixed(amount % 100 === 0 ? 0 : 2);
}

function getExtension(filename: string): string {
  const dotIndex = filename.lastIndexOf(".");
  return dotIndex === -1 ? "" : filename.slice(dotIndex).toLowerCase();
}

export function validateImageFile(file: File, label: string): string | null {
  if (!IMAGE_MIME_TYPES.has(file.type)) {
    return `${label} must be a JPEG, PNG, or WEBP image.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `${label} must be 5MB or smaller.`;
  }
  return null;
}

export function validateProductFiles(options: {
  thumbnail: File | null;
  previewImages: File[];
  files: File[];
  requireThumbnail: boolean;
  requireFiles: boolean;
}): string | null {
  const { thumbnail, previewImages, files, requireThumbnail, requireFiles } = options;

  if (requireThumbnail && !thumbnail) {
    return "A thumbnail image is required.";
  }
  if (thumbnail) {
    const error = validateImageFile(thumbnail, "Thumbnail image");
    if (error) return error;
  }

  if (previewImages.length > MAX_PREVIEW_IMAGES) {
    return `You can upload at most ${MAX_PREVIEW_IMAGES} preview images.`;
  }
  for (const image of previewImages) {
    const error = validateImageFile(image, "Each preview image");
    if (error) return error;
  }

  if (requireFiles && files.length === 0) {
    return "At least one downloadable product file is required.";
  }
  if (files.length > MAX_PRODUCT_FILES) {
    return `You can upload at most ${MAX_PRODUCT_FILES} downloadable files.`;
  }
  for (const file of files) {
    if (!DOWNLOAD_EXTENSIONS.has(getExtension(file.name))) {
      return `Unsupported downloadable file type: ${file.name}.`;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return `Each downloadable file must be 100MB or smaller (${file.name}).`;
    }
  }

  return null;
}
