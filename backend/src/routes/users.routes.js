// src/routes/users.routes.js

import express from "express";
import { authenticate_token, authorize_admin } from "../middleware/auth.js";
import {
  getMe,
  updateMe,
  getAllUsers,
  resetUserPassword,
  updateUserRole,
} from "../controllers/users.controller.js";

const router = express.Router();

// Preflight safe
router.options("*", (req, res) => res.sendStatus(200));

router.get("/me", authenticate_token, getMe);
router.put("/me", authenticate_token, updateMe);
router.get("/", authenticate_token, authorize_admin, getAllUsers);
router.patch("/:id/role", authenticate_token, authorize_admin, updateUserRole);
router.post("/:id/reset-password", authenticate_token, authorize_admin, resetUserPassword);

export default router;