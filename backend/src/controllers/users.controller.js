// backend/src/controllers/users.controller.js
import crypto from "crypto";
import prisma, { isValidId, withMongoId } from "../config/prisma.js";
import User, { stripPassword } from "../models/user_model.js";
import { isEmailLike, normalizeUzPhone } from "../utils/phone.js";

export const getMe = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const user = stripPassword(await User.findById(userId));

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { name, phone, address, email } = req.body || {};
    const fail = (status, message, code) => res.status(status).json({ success: false, message, code });

    const updates = {};

    if (typeof name === "string") {
      const cleanName = name.trim().replace(/\s+/g, " ");
      if (cleanName.length < 2 || cleanName.length > 100) {
        return fail(400, "Name is required", "NAME_REQUIRED");
      }
      updates.name = cleanName;
    }

    if (typeof phone === "string") {
      if (phone.trim() === "") {
        updates.phone = null;
      } else {
        const normalizedPhone = normalizeUzPhone(phone);
        if (!normalizedPhone) return fail(400, "Invalid phone number", "PHONE_INVALID");
        const owners = await User.findByPhone(normalizedPhone);
        if (owners.some((u) => String(u.id) !== String(userId))) {
          return fail(409, "This phone number is already registered", "PHONE_TAKEN");
        }
        updates.phone = normalizedPhone;
      }
    }

    if (typeof email === "string") {
      const cleanEmail = email.trim().toLowerCase();
      if (cleanEmail === "") {
        updates.email = null;
      } else {
        if (!isEmailLike(cleanEmail)) return fail(400, "Invalid email format", "EMAIL_INVALID");
        const owner = await User.findOne({ email: cleanEmail });
        if (owner && String(owner.id) !== String(userId)) {
          return fail(409, "Email already registered", "EMAIL_TAKEN");
        }
        updates.email = cleanEmail;
      }
    }

    // Phone or e-mail is the login: an account must keep at least one of them.
    const finalPhone = "phone" in updates ? updates.phone : req.user.phone;
    const finalEmail = "email" in updates ? updates.email : req.user.email;
    if (!finalPhone && !finalEmail) {
      return fail(400, "Phone number is required", "PHONE_REQUIRED");
    }

    if (typeof address === "string") {
      updates.address = address.trim().slice(0, 500);
    }

    const updatedUser = stripPassword(await User.findByIdAndUpdate(userId, updates));

    return res.status(200).json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        role: true,
        is_admin: true,
        last_login_at: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });

    return res.status(200).json({
      success: true,
      data: users.map((u) => ({
        ...withMongoId(u),
        ordersCount: u._count?.orders ?? 0,
        _count: undefined,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// No 0/O, 1/l/I: the manager dictates the password over the phone.
const PASSWORD_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const temporaryPassword = () =>
  Array.from({ length: 8 }, () => PASSWORD_ALPHABET[crypto.randomInt(PASSWORD_ALPHABET.length)]).join("");

/**
 * POST /api/users/:id/reset-password — admin only.
 * The customer forgot the password and called the shop (the sign-in page tells them to). Sets a new
 * one, returns it once for the manager to dictate, and signs the account out everywhere else.
 */
export const resetUserPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = isValidId(id) ? await User.findById(id) : null;
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.is_admin && String(user.id) !== String(req.user?.id)) {
      return res.status(403).json({
        success: false,
        message: "The password of another admin cannot be reset here",
      });
    }

    const password = temporaryPassword();
    await User.findByIdAndUpdate(id, { password });
    return res.status(200).json({ success: true, data: { password } });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_admin } = req.body || {};

    if (!isValidId(id)) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const currentUserId = req.user?._id || req.user?.id;
    if (String(id) === String(currentUserId) && is_admin === false) {
      return res.status(400).json({
        success: false,
        message: "You cannot remove your own admin access",
      });
    }

    if (!(await User.findById(id))) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const nextIsAdmin = Boolean(is_admin);
    const updated = await prisma.user.update({
      where: { id },
      data: {
        is_admin: nextIsAdmin,
        role: nextIsAdmin ? "admin" : "user",
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        role: true,
        is_admin: true,
        last_login_at: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: withMongoId(updated),
    });
  } catch (error) {
    next(error);
  }
};
