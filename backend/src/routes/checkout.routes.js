// backend/src/routes/checkout.routes.js
import express from "express";
import { checkout, quote } from "../controllers/checkout.controller.js";
import { authenticate_token } from "../middleware/auth.js";

const router = express.Router();

router.post("/quote", quote);
// Placing an order requires a signed-in customer account.
router.post("/", authenticate_token, checkout);

export default router;
