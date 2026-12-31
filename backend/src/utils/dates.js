// backend/src/utils/dates.js
// The admin panel picks calendar days ("2026-12-31"). They are days of the shop, not of UTC:
// Uzbekistan is UTC+5 all year round.
const SHOP_UTC_OFFSET = "+05:00";

const parse = (value, timeOfDay) => {
  if (!value) return null;
  const isDay = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(isDay ? `${value}T${timeOfDay}${SHOP_UTC_OFFSET}` : value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** A campaign "from 1 December" starts at midnight in Tashkent. */
export const startOfShopDay = (value) => parse(value, "00:00:00.000");

/** A campaign "until 31 December" includes the whole of 31 December. */
export const endOfShopDay = (value) => parse(value, "23:59:59.999");
