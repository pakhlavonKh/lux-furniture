// backend/src/services/order_claim.service.js
// A guest who has just placed an order can turn it into an account in one step
// ("set a password and the order appears in your profile"). The checkout response
// carries a short-lived signed token that proves who placed the order; registering
// with it attaches that order to the new account.

import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import prisma from "../config/prisma.js";

const CLAIM_TYPE = "order-claim";
const CLAIM_TTL = "2d";

export function createOrderClaimToken(orderId) {
  return jwt.sign({ typ: CLAIM_TYPE, oid: String(orderId) }, config.JWT_SECRET, {
    expiresIn: CLAIM_TTL,
  });
}

/** Returns the order id the token was issued for, or null when it is invalid/expired. */
export function readOrderClaimToken(token) {
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return null;
  try {
    const payload = jwt.verify(token, config.JWT_SECRET);
    return payload?.typ === CLAIM_TYPE && typeof payload.oid === "string" ? payload.oid : null;
  } catch {
    return null;
  }
}

/** Attaches a guest order to the user. Orders that already belong to someone are left alone. */
export async function claimGuestOrder(token, userId) {
  const orderId = readOrderClaimToken(token);
  if (!orderId || !userId) return 0;
  const result = await prisma.order.updateMany({
    where: { id: orderId, userId: null },
    data: { userId: String(userId) },
  });
  return result.count;
}
