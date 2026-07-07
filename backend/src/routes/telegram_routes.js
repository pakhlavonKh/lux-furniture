// backend/src/routes/telegram_routes.js
import express from "express";
import {
  getTelegramStatus,
  testTelegramConnection,
  sendTestMessage,
  submitContactForm,
  handleTelegramWebhook,
  setupTelegramWebhook,
  removeTelegramWebhook,
} from "../controllers/telegram_controller.js";

import {
  authenticate_token,
  authorize_admin,
} from "../middleware/auth.js";

const router = express.Router();

router.post("/webhook", handleTelegramWebhook);

router.post("/contact", submitContactForm);

router.post(
  "/webhook/setup",
  authenticate_token,
  authorize_admin,
  setupTelegramWebhook
);

router.delete(
  "/webhook",
  authenticate_token,
  authorize_admin,
  removeTelegramWebhook
);

router.get(
  "/status",
  authenticate_token,
  authorize_admin,
  getTelegramStatus
);

router.get(
  "/test-connection",
  authenticate_token,
  authorize_admin,
  testTelegramConnection
);

router.post(
  "/test-message",
  authenticate_token,
  authorize_admin,
  sendTestMessage
);

export default router;