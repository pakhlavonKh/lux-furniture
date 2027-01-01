// backend/src/controllers/leads.controller.js
import { isValidId } from "../config/prisma.js";
import { HttpError } from "../middleware/error_handler.js";
import { leadFilePath, storeLeadFiles } from "../middleware/lead_files.js";
import Lead, { LEAD_STATUSES } from "../models/lead.model.js";
import { normalizeLead, submitLead } from "../services/lead.service.js";
import telegramService from "../services/telegram_service.js";

/** POST /api/leads — a request from the site form. */
export const createLead = async (req, res, next) => {
  try {
    const files = req.leadFiles ?? [];
    const lead = normalizeLead(req.body, { hasFiles: files.length > 0 });
    await submitLead(
      lead,
      {
        save: Lead.create,
        markNotified: Lead.markNotified,
        storeFiles: storeLeadFiles,
        notify: (data, sent) =>
          telegramService.notifyContactForm(
            data,
            { reply_markup: telegramService.buildAdminKeyboard() },
            sent
          ),
      },
      files
    );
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

/** GET /api/leads/:id/files/:fileId — a file sent with the request, admin only. */
export const getLeadFile = async (req, res, next) => {
  try {
    const lead = isValidId(req.params.id) ? await Lead.findById(req.params.id) : null;
    const file = Array.isArray(lead?.files) && lead.files.find((f) => f.id === req.params.fileId);
    if (!file) throw new HttpError(404, "File not found");
    res.set("X-Content-Type-Options", "nosniff");
    return res.type("application/octet-stream").download(leadFilePath(file), file.name, (error) => {
      if (error && !res.headersSent) next(new HttpError(404, "File not found"));
    });
  } catch (error) {
    next(error);
  }
};
