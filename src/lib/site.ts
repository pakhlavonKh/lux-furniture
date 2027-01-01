// src/lib/site.ts — public site settings.

/** Public origin of the site, used for canonical/OG URLs. Override with VITE_SITE_URL. */
export const SITE_URL = String(
  import.meta.env.VITE_SITE_URL || "https://manaku.uz"
).replace(/\/+$/, "");

export const BRAND_NAME = "Manaku";
export const SITE_DOMAIN = "manaku.uz";

export const SHOP_PHONE = "+998955215050";
export const SHOP_PHONE_LABEL = "+998 95 521 50 50";
export const SHOP_EMAIL = "info@manaku.uz";

/** Other numbers of the shop, as they are given on its pages and in the catalogue. */
export const MORE_PHONES = [
  { phone: "+998783335050", label: "+998 78 333 50 50" },
  { phone: "+998772845252", label: "+998 77 284 52 52" },
];
export const TELEGRAM_MANAGER = "https://t.me/Manakumenejer";
export const TELEGRAM_CHANNEL = "https://t.me/manakuz";
export const INSTAGRAM = "https://www.instagram.com/manaku.uz/";
