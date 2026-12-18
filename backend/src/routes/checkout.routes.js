// backend/src/routes/checkout.routes.js
import express from "express";
import { checkout } from "../controllers/checkout.controller.js";
import { authenticate_token } from "../middleware/auth.js";

const router = express.Router();

// Placing an order requires a signed-in customer account.
router.post("/", authenticate_token, checkout);

export default router;
