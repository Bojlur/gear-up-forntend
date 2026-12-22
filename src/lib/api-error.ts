export interface FieldIssue {
  path: string;
  message: string;
}

/** Every failed request, from the browser or the server, surfaces as this one type. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly issues: FieldIssue[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const NETWORK_MESSAGE = "We couldn't reach the GearUp server. Check your connection and try again.";

export function toApiError(status: number, body: unknown): ApiError {
  const payload = (body ?? {}) as { message?: unknown; errorDetails?: unknown };
  const issues = Array.isArray(payload.errorDetails)
    ? (payload.errorDetails as FieldIssue[]).map((issue) => ({
        path: String(issue.path ?? "").replace(/^body\.?/, ""),
        message: String(issue.message ?? ""),
      }))
    : [];

  let message = typeof payload.message === "string" ? payload.message : "";
  if (issues.length > 0) message = issues[0].message;
  // Never show raw 5xx text: it can be a stack trace or an ORM message.
  if (!message || status >= 500) {
    message = status === 502 || status === 504 ? NETWORK_MESSAGE : "Something went wrong on our side. Please try again.";
  }
  return new ApiError(message, status, issues);
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}
