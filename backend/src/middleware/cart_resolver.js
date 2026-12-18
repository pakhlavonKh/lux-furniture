// backend/src/middleware/cart_resolver.js

import Cart from "../models/cart.model.js";

/* ===========================
   CART RESOLVER
=========================== */

export const cartResolver = async (req, res, next) => {
  try {
    const rawGuestId = req.headers["x-guest-id"];
    const guestId = typeof rawGuestId === "string" ? rawGuestId.trim() : "";
    const userId = req.user?._id;

    if (!userId && !guestId) {
      return res.status(400).json({
        success: false,
        message: "No user or guest identifier provided",
      });
    }

    if (!userId && !/^[a-zA-Z0-9_-]{8,128}$/.test(guestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid guest identifier",
      });
    }

    let cart;

    /* ===========================
       USER CART
    ============================ */

    if (userId) {
      cart = await Cart.findOne({ user: userId });

      if (!cart) {
        cart = await Cart.create({
          user: userId,
          items: [],
        });
      }
    }

    /* ===========================
       GUEST CART
    ============================ */

    else {
      cart = await Cart.findOne({ guestId });

      if (!cart) {
        cart = await Cart.create({
          guestId,
          items: [],
        });
      }
    }

    req.cart = cart;

    next();

  } catch (error) {
    next(error);
  }
};