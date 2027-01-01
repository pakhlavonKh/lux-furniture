// backend/src/routes/leads.routes.js
import express from "express";
import { createLead, getLeadFile, getLeads, updateLead } from "../controllers/leads.controller.js";
import { authenticate_token, authorize_admin } from "../middleware/auth.js";
import { receiveLeadFiles } from "../middleware/lead_files.js";

const router = express.Router();

router.post("/", receiveLeadFiles, createLead);
router.get("/", authenticate_token, authorize_admin, getLeads);
router.get("/:id/files/:fileId", authenticate_token, authorize_admin, getLeadFile);
router.patch("/:id", authenticate_token, authorize_admin, updateLead);

export default router;
