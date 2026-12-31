// backend/src/controllers/leads.controller.js
import { isValidId } from "../config/prisma.js";
import { HttpError } from "../middleware/error_handler.js";
import Lead, { LEAD_STATUSES } from "../models/lead.model.js";
import { normalizeLead, submitLead } from "../services/lead.service.js";
import telegramService from "../services/telegram_service.js";

/** POST /api/leads — a request from the site form. */
export const createLead = async (req, res, next) => {
  try {
    const lead = normalizeLead(req.body);
    await submitLead(lead, {
      save: Lead.create,
      markNotified: Lead.markNotified,
      notify: (data) =>
        telegramService.notifyContactForm(data, {
          reply_markup: telegramService.buildAdminKeyboard(),
        }),
    });
    return res.status(201).json({ success: true, message: "Request received" });
  } catch (error) {
    next(error);
  }
};

/** GET /api/leads — newest first, admin only. */
export const getLeads = async (req, res, next) => {
  try {
    return res.json({ success: true, data: await Lead.find() });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/leads/:id — { status }, admin only. */
export const updateLead = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!LEAD_STATUSES.includes(status)) {
      throw new HttpError(400, `Invalid status. Allowed: ${LEAD_STATUSES.join(", ")}`);
    }
    const lead = isValidId(req.params.id) ? await Lead.setStatus(req.params.id, status) : null;
    if (!lead) throw new HttpError(404, "Request not found");
    return res.json({ success: true, data: lead });
  } catch (error) {
    next(error);
  }
};
