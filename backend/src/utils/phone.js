// backend/src/utils/phone.js
// Phone numbers are the login of the storefront. Customers type them in any shape
// ("90 123 45 67", "+998 (90) 123-45-67", "998901234567"), so everything is reduced to
// digits and stored as E.164: "+998901234567".

const UZ_COUNTRY = "998";
const UZ_NATIONAL_LENGTH = 9;

/** Digits only. */
export const phoneDigits = (value) => String(value ?? "").replace(/\D/g, "");

/**
 * Returns "+998XXXXXXXXX" for a valid Uzbek mobile/landline number, otherwise null.
 * Accepts the 9-digit national form and the 12-digit form with the country code.
 */
export function normalizeUzPhone(value) {
  let digits = phoneDigits(value);
  if (digits.length === UZ_COUNTRY.length + UZ_NATIONAL_LENGTH && digits.startsWith(UZ_COUNTRY)) {
    digits = digits.slice(UZ_COUNTRY.length);
  }
  if (digits.length !== UZ_NATIONAL_LENGTH) return null;
  // Operator / area codes never start with 0.
  if (digits.startsWith("0")) return null;
  return `+${UZ_COUNTRY}${digits}`;
}

/**
 * A number the shop can call back: an Uzbek one in any spelling, or a foreign one typed with "+"
 * (corporate customers write from abroad). Returns E.164 or null.
 */
export function normalizeContactPhone(value) {
  const uz = normalizeUzPhone(value);
  if (uz) return uz;
  const digits = phoneDigits(value);
  const isForeign = /^\s*\+/.test(String(value ?? "")) && !digits.startsWith(UZ_COUNTRY);
  return isForeign && /^[1-9]\d{9,14}$/.test(digits) ? `+${digits}` : null;
}

/**
 * Forms a stored phone may have been saved in before normalisation existed:
 * with and without the country code. Used to find legacy profiles by phone.
 */
export function phoneLookupKeys(normalized) {
  const digits = phoneDigits(normalized);
  if (!digits) return [];
  const national = digits.startsWith(UZ_COUNTRY) ? digits.slice(UZ_COUNTRY.length) : digits;
  return [...new Set([digits, national])];
}

export const isEmailLike = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? "").trim());
