// src/lib/apiErrors.ts — one place that turns API failures into text for people.
import { ApiError } from "@/lib/api";

type Translate = (key: string, vars?: Record<string, string | number>) => string;

/** Error code sent by the API, if any (e.g. "PHONE_TAKEN"). */
export function apiErrorCode(error: unknown): string | undefined {
  return error instanceof ApiError ? error.code : undefined;
}

export function apiErrorText(error: unknown, t: Translate): string {
  if (error instanceof ApiError) {
    if (error.code) {
      const key = `errors.codes.${error.code}`;
      const text = t(key);
      if (text !== key) return text;
    }
    if (error.status === 0) return t("errors.network");
    if (error.status < 500 && error.message) return error.message;
  }
  return t("errors.generic");
}
