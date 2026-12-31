// backend/src/routes/checkout.routes.js
import express from "express";
import { checkout, quote } from "../controllers/checkout.controller.js";
import { authenticate_token } from "../middleware/auth.js";

const router = express.Router();

// Guests may order without an account. A request that does carry a token must be valid
// (an expired session gets a 401 and signs in again instead of silently ordering as a guest).
const authIfPresent = (req, res, next) =>
  req.headers.authorization ? authenticate_token(req, res, next) : next();

router.post("/quote", quote);
router.post("/", authIfPresent, checkout);

export default router;
