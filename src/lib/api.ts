const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type ApiSuccess<T> = {
  success: true;
  data: T;
  message?: string;
};

type ApiFailure = {
  success?: false;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
};

export type ApiResult<T> = {
  data: T;
  message?: string;
  meta?: unknown;
};

async function readPayload(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(options.headers);
  if (
    options.body !== undefined &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
      0,
    );
  }

  const payload = await readPayload(response);
  const failure = isRecord(payload) ? (payload as ApiFailure) : null;

  if (!response.ok || failure?.success === false) {
    const message =
      failure?.error?.message ||
      failure?.message ||
      `Request failed (${response.status}). Please try again.`;
    throw new ApiError(message, response.status, failure?.error?.code);
  }

  const success = payload as (ApiSuccess<T> & { meta?: unknown }) | null;
  return {
    data: success?.data as T,
    message: success?.message,
    meta: success?.meta,
  };
}

function parseFilenameFromDisposition(header: string | null): string | null {
  if (!header) return null;

  const utf8Match = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
  if (utf8Match) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      // Fall back to the ASCII filename below.
    }
  }

  const asciiMatch = header.match(/filename\s*=\s*"([^"]+)"/i);
  return asciiMatch ? asciiMatch[1] : null;
}

export async function apiRequestBlob(
  path: string,
  options: RequestInit = {},
): Promise<{ blob: Blob; filename: string | null }> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
      0,
    );
  }

  if (!response.ok) {
    const payload = await readPayload(response);
    const failure = isRecord(payload) ? (payload as ApiFailure) : null;
    throw new ApiError(
      failure?.error?.message ||
        failure?.message ||
        `Request failed (${response.status}). Please try again.`,
      response.status,
      failure?.error?.code,
    );
  }

  return {
    blob: await response.blob(),
    filename: parseFilenameFromDisposition(
      response.headers.get("Content-Disposition"),
    ),
  };
}
