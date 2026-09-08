// backend/src/controllers/checkout.controller.js
import Cart from "../models/cart.model.js";
import Order from "../models/order.model.js";
import Discount from "../models/discount.model.js";
import User from "../models/user_model.js";
import { Payment } from "../models/payment_model.js";
import { reserveStock } from "../services/stock_reservation.service.js";
import telegramService from "../services/telegram_service.js";

export const checkout = async (req, res, next) => {
  try {
    /* ===========================
       AUTH CHECK
    ============================ */

    if (!req.user_id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required for checkout",
      });
    }

    /* ===========================
       VALIDATE USER DATA
    ============================ */

    const user = await User.findById(req.user_id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!user.phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required to proceed with checkout",
        code: "MISSING_PHONE",
      });
    }

    if (!user.address) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required to proceed with checkout",
        code: "MISSING_ADDRESS",
      });
    }

    /* ===========================
       VALIDATE PAYMENT METHOD
    ============================ */

    const paymentMethod = req.body.paymentMethod;

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Payment method is required",
      });
    }

    /* ===========================
       1. LOAD CART
    ============================ */

    const cart = await Cart.findOne({ user: req.user_id });

    if (!cart || cart.items.length === 0) {
      throw new Error("Cart is empty");
    }

    await cart.populate("items.product");

    /* ===========================
       2. LOAD ACTIVE DISCOUNTS
    ============================ */

    const now = new Date();
    const allDiscounts = await Discount.find({ isActive: true });
    const activeDiscounts = allDiscounts.filter((d) => {
      const startOk = !d.startDate || new Date(d.startDate) <= now;
      const endOk = !d.endDate || new Date(d.endDate) >= now;
      return startOk && endOk;
    });

    /* ===========================
       3. CALCULATE ORDER
    ============================ */

    let subtotal = 0;
    let vatAmount = 0;
    let assemblyTotal = 0;
    let discountAmount = 0;

    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;

      if (!product || !product.isActive) {
        throw new Error("Product unavailable");
      }

      const variants = Array.isArray(product.variants) ? product.variants : [];
      const variant = variants.find(
        (v) => v.sku === item.variantSku && v.isActive
      );

      if (!variant) {
        throw new Error("Variant not found");
      }

      /* ===========================
         STOCK CHECK
      ============================ */

      if (variant.stock < item.quantity) {
        throw new Error("Insufficient stock");
      }

      const price = Number(variant.price);

      /* ===========================
         APPLY PRODUCT DISCOUNT
      ============================ */

      const productId = (product.id || product._id).toString();
      const applicableDiscount = activeDiscounts
        .filter((d) => Array.isArray(d.productIds) && d.productIds.includes(productId))
        .sort((a, b) => b.percentage - a.percentage)[0];

      let discountedPrice = price;
      if (applicableDiscount) {
        discountedPrice = Math.round(
          price * (1 - applicableDiscount.percentage / 100)
        );
        discountAmount += (price - discountedPrice) * item.quantity;
      }

      const itemSubtotal = discountedPrice * item.quantity;

      let assemblyPrice = 0;
      if (item.assemblySelected && product.assemblyAvailable) {
        assemblyPrice = Number(product.assemblyPrice) || 0;
        assemblyTotal += assemblyPrice * item.quantity;
      }

      subtotal += itemSubtotal;

      orderItems.push({
        product: product.id || product._id,
        nameSnapshot: typeof product.name === "object" ? product.name.ru || product.name.en || JSON.stringify(product.name) : product.name,
        priceSnapshot: discountedPrice,
        variantSnapshot: {
          sku: variant.sku,
          color: variant.color,
          size: variant.size,
          material: variant.material,
        },
        quantity: item.quantity,
        assemblySelected: !!item.assemblySelected,
        assemblyPriceSnapshot: assemblyPrice,
        totalItemPrice: itemSubtotal + assemblyPrice * item.quantity,
      });
    }

    /* ===========================
       VAT CALCULATION
    ============================ */

    // Product prices already include VAT (12%).
    // So we compute only the VAT portion for display, but we do NOT add VAT again.
    vatAmount = Math.round(subtotal * (0.12 / 1.12));

    const grandTotal = subtotal + assemblyTotal;

    /* ===========================
       4. RESERVE STOCK
    ============================ */

    await reserveStock(cart);

    /* ===========================
       5. CREATE ORDER
    ============================ */

    const order = await Order.create({
      user: req.user_id,
      items: orderItems,
      subtotal,
      vatAmount,
      assemblyTotal,
      discountAmount,
      deliveryPrice: 0,
      grandTotal,
      currency: "UZS",
      paymentMethod,
      paymentStatus: "pending",
      orderStatus: "created",
      deliveryAddress: req.body.deliveryAddress || {
        fullName: user.name,
        phone: user.phone || "",
        address: user.address || "",
        city: "Tashkent",
      },
    });

    /* ===========================
       6. CREATE PAYMENT
    ============================ */

    const payment = await Payment.create({
      user: req.user_id,
      order: order.id || order._id,
      amount: grandTotal,
      currency: "UZS",
      method: paymentMethod,
      status: "pending",
    });

    /* ===========================
       7. LINK PAYMENT
    ============================ */

    order.payment = payment.id || payment._id;
    order.paymentId = payment.id || payment._id;
    await order.save();

    /* ===========================
       8. CLEAR CART
    ============================ */

    cart.items = [];
    await cart.save();

    try {
      await telegramService.notifyOrder(
        {
          orderId: order.orderNumber || order.id || order._id,
          customerName: user.name,
          customerEmail: user.email,
          customerPhone: user.phone || order.deliveryAddress?.phone,
          amount: order.grandTotal,
          currency: order.currency,
          items: order.items,
          paymentMethod: order.paymentMethod,
          deliveryAddress: order.deliveryAddress,
          orderStatus: order.orderStatus,
        },
        {
          reply_markup: telegramService.buildAdminKeyboard(),
        }
      );
    } catch (tgError) {
      console.warn("Telegram order notify failed:", tgError.message);
    }

    return res.status(201).json({
      success: true,
      order,
      payment,
    });
  } catch (error) {
    next(error);
  }
};