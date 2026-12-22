import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError, errorMessage } from "./api-error";

/**
 * Puts a failed request's messages on the form: field issues go under their
 * inputs, anything else becomes the form-level `root` error.
 */
export function applyServerError<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, fields: Path<T>[]) {
  const issues = error instanceof ApiError ? error.issues : [];
  const known = issues.filter((issue) => fields.includes(issue.path as Path<T>));
  for (const issue of known) setError(issue.path as Path<T>, { message: issue.message });
  if (known.length === 0) setError("root", { message: errorMessage(error) });
}
