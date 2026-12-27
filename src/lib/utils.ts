export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function formatPrice(amountMinor: number, currency = "BDT"): string {
  const amount = amountMinor / 100;
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      currencyDisplay: "code",
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "Unknown size";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const digits = value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unitIndex]}`;
}

export function fileTypeLabel(mimeType: string, originalName: string): string {
  const ext = originalName.includes(".")
    ? originalName.split(".").pop()?.toLowerCase()
    : undefined;
  if (ext) return ext.toUpperCase();
  const part = mimeType.split("/").pop();
  return (part || "File").toUpperCase();
}

