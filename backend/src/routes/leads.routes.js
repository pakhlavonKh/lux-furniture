// backend/src/routes/leads.routes.js
import express from "express";
import { createLead, getLeads, updateLead } from "../controllers/leads.controller.js";
import { authenticate_token, authorize_admin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", createLead);
router.get("/", authenticate_token, authorize_admin, getLeads);
router.patch("/:id", authenticate_token, authorize_admin, updateLead);

export default router;
