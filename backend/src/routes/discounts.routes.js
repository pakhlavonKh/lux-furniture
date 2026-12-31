// backend/src/routes/discounts.routes.js
import express from "express";
import {
  getAllDiscounts,
  getDiscountById,
  getDiscountForProduct,
  validatePromoCode,
  createDiscount,
  updateDiscount,
  deleteDiscount,
} from "../controllers/discount_controller.js";
import { authenticate_token, authorize_admin, optional_auth } from "../middleware/auth.js";

const router = express.Router();

// Public routes (admins additionally see promo codes, drafts and finished campaigns)
router.get("/", optional_auth, getAllDiscounts);
router.post("/validate", validatePromoCode);
router.get("/product/:productId", getDiscountForProduct);
router.get("/:id", optional_auth, getDiscountById);

// Protected routes (admin only)
router.post("/", authenticate_token, authorize_admin, createDiscount);
router.put("/:id", authenticate_token, authorize_admin, updateDiscount);
router.delete("/:id", authenticate_token, authorize_admin, deleteDiscount);

export default router;
