// backend/src/controllers/orders.controller.js
import mongoose from "mongoose";
import Order from "../models/order.model.js";

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("user", "email name")
      .populate("items.product")
      .lean();

    res.json({
      success: true,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "email name")
      .populate("items.product")
      .lean();

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const order = await Order.findById(id)
      .populate("user", "email name")
      .populate("items.product")
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // `user` is populated here, so compare its _id (String(populatedDoc) is never the id).
    const ownerId = order.user?._id ?? order.user;
    if (!req.user.is_admin && String(ownerId) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};