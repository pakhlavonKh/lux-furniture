// backend/src/services/lead.service.js
import { HttpError } from "../middleware/error_handler.js";
import { isEmailLike, normalizeContactPhone } from "../utils/phone.js";

export const LEAD_SUBJECTS = ["product-inquiry", "design-consultation", "showroom-visit", "other"];

const MAX_ITEMS = 60;

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const line = (value, max) => text(value, max).replace(/\s+/g, " ");

/** Models the customer put into the calculation. Prices are not taken from the site: there are none. */
export function normalizeItems(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, MAX_ITEMS)
    .map((item) => {
      const src = item && typeof item === "object" ? item : {};
      const slug = line(src.slug, 160);
      return {
        name: line(src.name, 160),
        sku: line(src.sku, 80),
        size: line(src.size, 80),
        material: line(src.material, 80),
        color: line(src.color, 200),
        note: line(src.note, 300),
        quantity: Math.min(999, Math.max(1, Math.floor(Number(src.quantity)) || 1)),
        ...(/^[\w-]+$/.test(slug) ? { slug } : {}),
      };
    })
    .filter((item) => item.name);
}

/**
 * Validates a request from the site form. The phone is what the shop calls back on, so it must be
 * a real number. Besides the name there must be something to answer: a message, models or a file.
 */
export function normalizeLead(body, { hasFiles = false } = {}) {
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
  const items = normalizeItems(src.items);
  if (!message && items.length === 0 && !hasFiles) {
    throw new HttpError(400, "Message is required", "MESSAGE_REQUIRED");
  }

  return {
    name,
    phone,
    email: realEmail,
    subject: LEAD_SUBJECTS.includes(src.subject) ? src.subject : "other",
    message,
    ...(items.length > 0 ? { items } : {}),
  };
}

/**
 * Saves the request, then tells the shop. Resolves only when the request is safe: stored in the
 * database or, if the database is down, at least delivered to Telegram. Otherwise it throws, and
 * the customer is asked to call instead of being told "sent".
 *
 * @param {object} lead     normalised request
 * @param {object} deps     { save, markNotified, notify, storeFiles } — notify returns a falsy value
 *                          when Telegram is not configured or did not accept the message
 * @param {Array}  files    checked files of the request, see middleware/lead_files.js
 */
export async function submitLead(lead, { save, markNotified, notify, storeFiles }, files = []) {
  let record = lead;
  if (files.length > 0) {
    try {
      record = { ...lead, files: await storeFiles(files) };
    } catch (error) {
      console.error("Files of the request were not stored:", error.message);
      // The manager has to know that there was something to look at.
      const names = files.map((file) => file.name).join(", ");
      record = { ...lead, message: `${lead.message}\n\nФайлы не сохранились, попросите прислать ещё раз: ${names}`.trim() };
    }
  }

  let saved = null;
  try {
    saved = await save(record);
  } catch (error) {
    console.error("Lead was not saved:", error.message);
  }

  let delivered = false;
  try {
    delivered = Boolean(await notify(lead, files));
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
