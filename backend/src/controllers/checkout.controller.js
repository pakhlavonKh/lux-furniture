// backend/src/controllers/checkout.controller.js
import prisma from "../config/prisma.js";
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
  resolveContact,
} from "../services/checkout.service.js";
import { createOrderClaimToken } from "../services/order_claim.service.js";
import payment_service from "../services/payment_service.js";
import telegramService from "../services/telegram_service.js";

/** "manual" = no online payment; a manager confirms the order and arranges payment. */
export const MANUAL_PAYMENT = "manual";

async function rememberContact(user, contact) {
  const updates = {};
  if (!user.phone && contact.phone) {
    const owners = await User.findByPhone(contact.phone);
    if (!owners.some((u) => String(u.id) !== String(user.id))) updates.phone = contact.phone;
  }
  if (contact.address && contact.address !== user.address) updates.address = contact.address;
  if (!String(user.name || "").trim() && contact.name) updates.name = contact.name;
  if (Object.keys(updates).length > 0) await User.findByIdAndUpdate(user.id, updates);
}

/**
 * POST /api/checkout
 * body: { items: [{ productId, variantSku, quantity }], contact: { name, phone, address? },
 *         paymentMethod, comment? }
 *
 * Works with and without an account ("buy in two clicks"): a guest gives a name and a phone,
 * a manager calls back to confirm. Signed-in customers get the form prefilled and the contact
 * they used is remembered in the profile. Online payment needs an account (the payment is
 * tied to its owner), so guests always order with manual confirmation.
 *
 * The storefront keeps the cart in localStorage, so the lines come with the request.
 * Older clients that did not send items fall back to the server-side cart.
 * Prices, discounts and stock are always taken from the database.
 */
export const checkout = async (req, res, next) => {
  try {
    const body = req.body || {};
    const user = req.user_id ? await User.findById(req.user_id) : null;
    if (req.user_id && !user) throw new HttpError(404, "User not found");

    const contact = resolveContact(user, body.contact);

    const paymentMethod = String(body.paymentMethod || MANUAL_PAYMENT);
    const isOnline = paymentMethod !== MANUAL_PAYMENT;
    if (isOnline && !user) {
      throw new HttpError(400, "Sign in to pay online", "LOGIN_REQUIRED_FOR_ONLINE");
    }
    if (isOnline && !payment_service.is_method_available(paymentMethod)) {
      throw new HttpError(400, "This payment method is not available", "METHOD_UNAVAILABLE");
    }

    const serverCart = user ? await Cart.findOne({ user: user._id }) : null;
    const requested = Array.isArray(body.items)
      ? body.items
      : (serverCart?.items || []).map((i) => ({
          productId: String(i.product),
          variantSku: i.variantSku,
          quantity: i.quantity,
        }));

    const items = normalizeRequestedItems(requested);

    const products = await Product.find({
      ids: items.map((i) => i.productId),
    });
    const productsById = new Map(products.map((p) => [String(p.id || p._id), p]));
    const discounts = await Discount.find(activeDiscountFilter());

    const priced = priceOrder(items, productsById, discounts, { requireIkpu: isOnline });

    const order = await prisma.$transaction(async (tx) => {
      // Lock product rows inside the transaction so concurrent buyers cannot oversell.
      for (const r of priced.stockReservations) {
        const rows = await tx.$queryRaw`
          SELECT id, variants FROM products WHERE id = ${r.productId} FOR UPDATE
        `;
        const row = rows[0];
        const variants = Array.isArray(row?.variants) ? [...row.variants] : [];
        const idx = variants.findIndex(
          (v) => v.sku === r.sku && v.isActive !== false && Number(v.stock || 0) >= r.quantity
        );
        if (idx === -1) {
          throw new HttpError(409, "Not enough stock", "OUT_OF_STOCK");
        }
        variants[idx] = { ...variants[idx], stock: Number(variants[idx].stock) - r.quantity };
        const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);

        await tx.product.update({
          where: { id: r.productId },
          data: { variants, totalStock },
        });
      }

      const createdOrder = await Order.create(
        {
          user: user ? user._id : null,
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
          deliveryAddress: buildDeliveryAddress(contact, body.comment),
        },
        tx
      );

      if (serverCart && serverCart.items.length > 0) {
        await tx.cart.update({
          where: { id: serverCart.id },
          data: { items: [] },
        });
      }

      return createdOrder;
    });

    try {
      await telegramService.notifyOrder(
        {
          orderId: order.orderNumber || order.id || order._id,
          customerName: contact.name,
          customerEmail: user?.email || null,
          customerPhone: contact.phone,
          isGuest: !user,
          amount: order.grandTotal,
          currency: order.currency,
          items: order.items.map((i) => ({
            ...i,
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

    // Remember what the customer typed, so the next order is prefilled.
    if (user) {
      await rememberContact(user, contact).catch((e) =>
        console.warn("Could not save checkout contact to profile:", e.message)
      );
    }

    return res.status(201).json({
      success: true,
      order,
      // Lets the guest turn this order into an account with one password field.
      ...(user ? {} : { claimToken: createOrderClaimToken(order.id || order._id) }),
    });
  } catch (error) {
    next(error);
  }
};
