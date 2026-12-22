import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Only allow same-origin paths as post-login destinations. */
export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || /^\/[\\/]/.test(value) || /[\u0000-\u001f]/.test(value)) return null;
  return value;
}
