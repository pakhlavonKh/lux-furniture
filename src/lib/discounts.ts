// src/lib/discounts.ts — campaign dates as the admin panel shows them.
import type { Discount } from "@/lib/api";

/** Campaign days are days of the shop: Tashkent, wherever the browser is. */
const SHOP_TIME_ZONE = "Asia/Tashkent";

/** "2026-12-31" for a date field, from the timestamp the API returns. */
export function shopDate(timestamp?: string | null): string {
  const date = timestamp ? new Date(timestamp) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  // The Swedish locale writes dates as YYYY-MM-DD.
  return date.toLocaleDateString("sv-SE", { timeZone: SHOP_TIME_ZONE });
}

export type DiscountState = "active" | "scheduled" | "finished" | "off";

/** Whether customers get the discount right now: the switch and the dates, as checkout sees it. */
export function discountState(
  discount: Pick<Discount, "isActive" | "startDate" | "endDate">,
  now = new Date()
): DiscountState {
  if (!discount.isActive) return "off";
  if (discount.startDate && new Date(discount.startDate) > now) return "scheduled";
  if (discount.endDate && new Date(discount.endDate) < now) return "finished";
  return "active";
}
