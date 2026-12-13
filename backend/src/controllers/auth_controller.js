// src/controllers/auth_controller.js

import crypto from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import User from "../models/user_model.js";
import telegramService from "../services/telegram_service.js";
import { claimGuestOrder } from "../services/order_claim.service.js";
import { isEmailLike, normalizeUzPhone } from "../utils/phone.js";

/* ===========================
   JWT GENERATION (PRODUCTION SAFE)
   Используем стандартное поле "sub"
=========================== */

const generateToken = (userId) => {
  return jwt.sign(
    { sub: userId.toString() }, // ← стандарт JWT
    config.JWT_SECRET,
    {
      expiresIn: config.JWT_EXPIRES_IN,
    }
  );
};

const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";

// Constant-time comparison so the key cannot be guessed byte by byte from timings.
const safeEqual = (a, b) => {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

/* ===========================
   HELPERS
=========================== */

const fail = (res, status, message, code) =>
  res.status(status).json({ success: false, message, ...(code ? { code } : {}) });

export const publicUser = (user) => ({
  id: user._id || user.id,
  email: user.email || null,
  name: user.name,
  phone: user.phone || null,
  address: user.address || null,
  is_admin: Boolean(user.is_admin || user.role === "admin"),
});

const MAX_NAME_LENGTH = 100;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;

/* ===========================
   LOGIN
   body: { phone, password } — customers
         { email, password } — staff and accounts created before phone login
         { login, password } — either, detected by "@"
   claimToken (optional) — from a guest checkout: attaches that order to the account
=========================== */

export const login = async (req, res) => {
  try {
    const { phone, email, login: loginId, password, claimToken } = req.body || {};
    const identifier = [phone, email, loginId].find(isNonEmptyString);

    if (!identifier || !isNonEmptyString(password)) {
      return fail(res, 400, "Phone and password are required", "CREDENTIALS_REQUIRED");
    }

    let candidates = [];
    if (isEmailLike(identifier)) {
      const byEmail = await User.findOne({ email: identifier.toLowerCase().trim() });
      if (byEmail) candidates = [byEmail];
    } else {
      const normalizedPhone = normalizeUzPhone(identifier);
      if (normalizedPhone) candidates = await User.findByPhone(normalizedPhone);
    }

    // Legacy data may hold more than one profile with the same number; the password decides.
    let user = null;
    for (const candidate of candidates) {
      if (await candidate.comparePassword(password)) {
        user = candidate;
        break;
      }
    }

    if (!user) {
      return fail(res, 401, "Invalid phone or password", "INVALID_CREDENTIALS");
    }

    user.last_login_at = new Date();
    // Ensure is_admin is synced with role field
    if (user.role === "admin") {
      user.is_admin = true;
    }
    await user.save();

    // An existing customer who ordered without signing in can add that order to the account.
    let claimedOrders = 0;
    if (claimToken) {
      try {
        claimedOrders = await claimGuestOrder(claimToken, user._id);
      } catch (claimError) {
        console.warn("Order claim failed:", claimError.message);
      }
    }

    return res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: publicUser(user),
      claimedOrders,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
      error:
        config.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};

/* ===========================
   REGISTER
   body: { name, phone, password, claimToken? } — customers: one name field, a phone, a password.
   E-mail is optional (it can be added in the profile); the admin panel still signs up
   staff with { name, email, password, admin_key }.
=========================== */

export const register = async (req, res) => {
  try {
    const { name, phone, email, password, admin_key, claimToken } = req.body || {};

    const cleanName = typeof name === "string" ? name.trim().replace(/\s+/g, " ") : "";
    if (cleanName.length < 2 || cleanName.length > MAX_NAME_LENGTH) {
      return fail(res, 400, "Name is required", "NAME_REQUIRED");
    }

    if (!isNonEmptyString(password) || password.length < MIN_PASSWORD_LENGTH) {
      return fail(res, 400, "Password must be at least 6 characters", "PASSWORD_SHORT");
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
      return fail(res, 400, "Password is too long", "PASSWORD_LONG");
    }

    let normalizedPhone = null;
    if (isNonEmptyString(phone)) {
      normalizedPhone = normalizeUzPhone(phone);
      if (!normalizedPhone) {
        return fail(res, 400, "Invalid phone number", "PHONE_INVALID");
      }
    }

    let normalizedEmail = null;
    if (isNonEmptyString(email)) {
      if (!isEmailLike(email)) {
        return fail(res, 400, "Invalid email format", "EMAIL_INVALID");
      }
      normalizedEmail = email.toLowerCase().trim();
    }

    if (!normalizedPhone && !normalizedEmail) {
      return fail(res, 400, "Phone number is required", "PHONE_REQUIRED");
    }

    if (normalizedPhone && (await User.findByPhone(normalizedPhone)).length > 0) {
      return fail(res, 409, "This phone number is already registered", "PHONE_TAKEN");
    }

    if (normalizedEmail && (await User.findOne({ email: normalizedEmail }))) {
      return fail(res, 409, "Email already registered", "EMAIL_TAKEN");
    }

    // Check if trying to register as admin
    let isAdmin = false;
    if (admin_key) {
      // Admin self-registration works only when the server has a key configured.
      if (config.ADMIN_REGISTRATION_KEY && safeEqual(admin_key, config.ADMIN_REGISTRATION_KEY)) {
        isAdmin = true;
      } else {
        return fail(res, 403, "Invalid admin registration key");
      }
    }

    const user = await User.create({
      email: normalizedEmail,
      phone: normalizedPhone,
      password,
      name: cleanName,
      is_admin: isAdmin,
      role: isAdmin ? "admin" : "user",
    });

    // A guest who just ordered: move that order into the new account.
    let claimedOrders = 0;
    if (claimToken) {
      try {
        claimedOrders = await claimGuestOrder(claimToken, user._id);
      } catch (claimError) {
        console.warn("Order claim failed:", claimError.message);
      }
    }

    /* ===== Telegram Notification ===== */

    try {
      await telegramService.notifyUserRegistration({
        email: user.email,
        phone: user.phone,
        name: user.name,
        isAdmin: user.is_admin,
      }, {
        reply_markup: telegramService.buildAdminKeyboard(),
      });
    } catch (tgError) {
      console.warn("Telegram notify failed:", tgError.message);
    }

    return res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: publicUser(user),
      claimedOrders,
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error:
        config.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};

/* ===========================
   LOGOUT
=========================== */

export const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};