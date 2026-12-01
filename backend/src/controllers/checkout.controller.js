// backend/src/controllers/checkout.controller.js
import mongoose from "mongoose";
import Cart from "../models/cart.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Discount from "../models/discount.model.js";
import User from "../models/user_model.js";
import { HttpError } from "../middleware/error_handler.js";
import { activeDiscountFilter } from "../services/discount.service.js";
import {
  buildDeliveryAddress,
  normalizeRequestedItems,
  priceOrder,
} from "../services/checkout.service.js";
import payment_service from "../services/payment_service.js";
import telegramService from "../services/telegram_service.js";

/** "manual" = no online payment; a manager confirms the order and arranges payment. */
export const MANUAL_PAYMENT = "manual";

/**
 * POST /api/checkout
 * body: { items: [{ productId, variantSku, quantity }], paymentMethod, comment? }
 *
 * The storefront keeps the cart in localStorage, so the lines come with the request.
 * Older clients that did not send items fall back to the server-side cart.
 * Prices, discounts and stock are always taken from the database.
 */
export const checkout = async (req, res, next) => {
  try {
    const user = await User.findById(req.user_id);
    if (!user) throw new HttpError(404, "User not found");

    if (!user.phone) {
      throw new HttpError(400, "Phone number is required to proceed with checkout", "MISSING_PHONE");
    }
    if (!user.address) {
      throw new HttpError(400, "Delivery address is required to proceed with checkout", "MISSING_ADDRESS");
    }

    const paymentMethod = String(req.body.paymentMethod || MANUAL_PAYMENT);
    const isOnline = paymentMethod !== MANUAL_PAYMENT;
    if (isOnline && !payment_service.is_method_available(paymentMethod)) {
      throw new HttpError(400, "This payment method is not available", "METHOD_UNAVAILABLE");
    }

    const serverCart = await Cart.findOne({ user: user._id });
    const requested = Array.isArray(req.body.items)
      ? req.body.items
      : (serverCart?.items || []).map((i) => ({
          productId: String(i.product),
          variantSku: i.variantSku,
          quantity: i.quantity,
        }));

    const items = normalizeRequestedItems(requested);

    const products = await Product.find({
      _id: { $in: items.map((i) => i.productId) },
    }).lean();
    const productsById = new Map(products.map((p) => [String(p._id), p]));
    const discounts = await Discount.find(activeDiscountFilter()).lean();

    const priced = priceOrder(items, productsById, discounts, { requireIkpu: isOnline });

    let order;
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        // Atomic, conditional decrement: two buyers cannot take the last unit.
        for (const r of priced.stockReservations) {
          const result = await Product.updateOne(
            {
              _id: r.productId,
              variants: { $elemMatch: { sku: r.sku, stock: { $gte: r.quantity } } },
            },
            { $inc: { "variants.$.stock": -r.quantity, totalStock: -r.quantity } },
            { session }
          );
          if (result.modifiedCount !== 1) {
            throw new HttpError(409, "Not enough stock", "OUT_OF_STOCK");
          }
        }

        [order] = await Order.create(
          [
            {
              user: user._id,
              items: priced.orderItems,
              subtotal: priced.subtotal,
              vatAmount: priced.vatAmount,
              assemblyTotal: 0,
              discountAmount: priced.discountAmount,
              deliveryPrice: 0,
              grandTotal: priced.grandTotal,
              currency: "UZS",
              paymentMethod,
              paymentStatus: "pending",
              orderStatus: "created",
              deliveryAddress: buildDeliveryAddress(user, req.body.comment),
            },
          ],
          { session }
        );

        if (serverCart && serverCart.items.length > 0) {
          await Cart.updateOne({ _id: serverCart._id }, { $set: { items: [] } }, { session });
        }
      });
    } finally {
      await session.endSession();
    }

    try {
      await telegramService.notifyOrder(
        {
          orderId: order.orderNumber || order._id,
          customerName: user.name,
          customerEmail: user.email,
          customerPhone: user.phone,
          amount: order.grandTotal,
          currency: order.currency,
          items: order.items.map((i) => ({
            ...i.toObject(),
            nameSnapshot: [i.nameSnapshot, i.variantSnapshot?.size].filter(Boolean).join(" — "),
          })),
          paymentMethod: order.paymentMethod,
          deliveryAddress: order.deliveryAddress,
          orderStatus: order.orderStatus,
        },
        { reply_markup: telegramService.buildAdminKeyboard() }
      );
    } catch (tgError) {
      console.warn("Telegram order notify failed:", tgError.message);
    }

    return res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};
