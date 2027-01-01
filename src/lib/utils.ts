import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** The picture a page begins with. React 18 knows the attribute only in lower case. */
export const loadFirst = { fetchpriority: "high" } as object;

/** crypto.randomUUID exists only in secure contexts (not on http://192.168.x.x or a bare server IP). */
export function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
