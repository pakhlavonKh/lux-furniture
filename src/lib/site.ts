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
