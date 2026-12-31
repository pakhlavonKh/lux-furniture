// src/lib/phone.ts — Uzbek phone numbers. The +998 prefix is fixed in the UI, so forms keep
// only the 9 national digits; the API receives E.164 ("+998901234567").

export const UZ_PREFIX = "+998";
const NATIONAL_LENGTH = 9;

/**
 * Accepts Uzbek numbers in common spellings: +998 90 123-45-67, 998901234567, 90 123 45 67.
 * Operator and area codes never start with 0. Same rule as on the server (utils/phone.js).
 */
export function normalizeUzPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const national = digits.length === 12 && digits.startsWith("998") ? digits.slice(3) : digits;
  return /^[1-9]\d{8}$/.test(national) ? `${UZ_PREFIX}${national}` : null;
}

/** A number the shop can call back: an Uzbek one, or a foreign one typed with "+". */
export function normalizeContactPhone(input: string): string | null {
  const uz = normalizeUzPhone(input);
  if (uz) return uz;
  const digits = input.replace(/\D/g, "");
  const isForeign = /^\s*\+/.test(input) && !digits.startsWith("998");
  return isForeign && /^[1-9]\d{9,14}$/.test(digits) ? `+${digits}` : null;
}

/** The national digits (at most 9) from whatever was typed, pasted or autofilled. */
export function nationalDigits(raw: string | null | undefined): string {
  let digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.length > NATIONAL_LENGTH && digits.startsWith("998")) digits = digits.slice(3);
  return digits.slice(0, NATIONAL_LENGTH);
}

/** "901234567" → "90 123 45 67" (partial input is formatted as far as it goes). */
export function formatNational(digits: string): string {
  const d = nationalDigits(digits);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
}

export function isCompletePhone(digits: string): boolean {
  return /^[1-9]\d{8}$/.test(digits);
}

export function toE164(digits: string): string {
  return `${UZ_PREFIX}${nationalDigits(digits)}`;
}

/** Human form of a stored phone: "+998 90 123 45 67"; unknown formats are returned as is. */
export function displayPhone(phone: string | null | undefined): string {
  const digits = nationalDigits(phone);
  return isCompletePhone(digits) ? `${UZ_PREFIX} ${formatNational(digits)}` : String(phone ?? "");
}
