// backend/src/controllers/orders.controller.js
import Order from "../models/order.model.js";
import prisma, { isValidId, withMongoId } from "../config/prisma.js";
import { updateOrderStatus as updateOrderStatusService } from "../services/order.service.js";

async function populateOrderProducts(order) {
  if (!order || !Array.isArray(order.items)) return order;

  const productIds = order.items
    .map((item) =>
      typeof item.product === "object" && item.product !== null
        ? item.product.id || item.product._id
        : item.product
    )
    .filter(Boolean);

  if (productIds.length > 0) {
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(products.map((p) => [p.id, withMongoId(p)]));

    order.items = order.items.map((item) => {
      const prodId =
        typeof item.product === "object" && item.product !== null
          ? item.product.id || item.product._id
          : item.product;

      return {
        ...item,
        product: productMap.get(prodId) || item.product,
      };
    });
  }

  return order;
}

export const getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;
    const orders = await Order.find({ userId });
    const populatedOrders = await Promise.all(
      orders.map((o) => populateOrderProducts(o))
    );

    res.json({
      success: true,
      orders: populatedOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({});
    const populatedOrders = await Promise.all(
      orders.map((o) => populateOrderProducts(o))
    );

    res.json({
      success: true,
      data: populatedOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    let order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // `user` can be a populated object or an ID string; compare its id consistently.
    const orderUserId = order.user?._id ?? order.user?.id ?? order.userId ?? order.user;
    const currentUserId = req.user.id || req.user._id;

    if (!req.user.is_admin && String(orderUserId) !== String(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      });
    }

    order = await populateOrderProducts(order);

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body || {};
    const updated = await updateOrderStatusService(id, { orderStatus, paymentStatus });
    const populated = await populateOrderProducts(updated);

    res.json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};
