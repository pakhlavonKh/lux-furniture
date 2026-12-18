// backend/src/routes/orders.routes.js

import express from "express";
import { authenticate_token, authorize_admin } from "../middleware/auth.js";
import {
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orders.controller.js";

const router = express.Router();

router.get("/my", authenticate_token, getMyOrders);
router.get("/", authenticate_token, authorize_admin, getAllOrders);
router.get("/:id", authenticate_token, getOrderById);
router.patch("/:id/status", authenticate_token, authorize_admin, updateOrderStatus);

export default router;