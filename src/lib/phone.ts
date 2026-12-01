// src/lib/phone.ts

/** Accepts Uzbek numbers in common spellings: +998 90 123-45-67, 998901234567, 90 123 45 67. */
export function normalizeUzPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("998")) return `+${digits}`;
  if (digits.length === 9) return `+998${digits}`;
  return null;
}
