// backend/src/services/lead.service.js
import { HttpError } from "../middleware/error_handler.js";
import { isEmailLike, normalizeContactPhone } from "../utils/phone.js";

export const LEAD_SUBJECTS = ["product-inquiry", "design-consultation", "showroom-visit", "other"];

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/**
 * Validates a request from the site form. The phone is what the shop calls back on, so it must be
 * a real number; everything else is optional except the name and the message.
 */
export function normalizeLead(body) {
  const src = body && typeof body === "object" ? body : {};

  const name = text(src.name, 100).replace(/\s+/g, " ");
  if (!name) throw new HttpError(400, "Name is required", "NAME_REQUIRED");

  const phone = normalizeContactPhone(src.phone);
  if (!phone) throw new HttpError(400, "Invalid phone number", "PHONE_INVALID");

  // Older versions of the site sent a made-up address when the field was empty.
  const email = text(src.email, 150).toLowerCase();
  const realEmail = email && email !== "no-email@manaku.uz" ? email : null;
  if (realEmail && !isEmailLike(realEmail)) {
    throw new HttpError(400, "Invalid email format", "EMAIL_INVALID");
  }

  const message = text(src.message, 2000);
  if (!message) throw new HttpError(400, "Message is required", "MESSAGE_REQUIRED");

  return {
    name,
    phone,
    email: realEmail,
    subject: LEAD_SUBJECTS.includes(src.subject) ? src.subject : "other",
    message,
  };
}

/**
 * Saves the request, then tells the shop. Resolves only when the request is safe: stored in the
 * database or, if the database is down, at least delivered to Telegram. Otherwise it throws, and
 * the customer is asked to call instead of being told "sent".
 *
 * @param {object} lead     normalised request
 * @param {object} deps     { save, markNotified, notify } — notify returns a falsy value when
 *                          Telegram is not configured or did not accept the message
 */
export async function submitLead(lead, { save, markNotified, notify }) {
  let saved = null;
  try {
    saved = await save(lead);
  } catch (error) {
    console.error("Lead was not saved:", error.message);
  }

  let delivered = false;
  try {
    delivered = Boolean(await notify(lead));
  } catch (error) {
    console.error("Lead notification failed:", error.message);
  }

  if (!saved && !delivered) {
    throw new HttpError(503, "The request could not be accepted, please call us", "LEAD_NOT_ACCEPTED");
  }
  if (saved && delivered) {
    await markNotified(saved.id).catch((e) => console.warn("Lead mark failed:", e.message));
  }
  return { id: saved?.id ?? null, delivered };
}
