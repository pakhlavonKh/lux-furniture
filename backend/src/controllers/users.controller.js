// backend/src/controllers/users.controller.js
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
