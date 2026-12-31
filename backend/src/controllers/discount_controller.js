// backend/src/controllers/discount_controller.js
import Discount from "../models/discount.model.js";
import { activeDiscountFilter, findPromoDiscount } from "../services/discount.service.js";

const isAdmin = (req) => Boolean(req.user?.is_admin);
const hasCode = (discount) => Boolean(String(discount?.code || "").trim());

const normalizePromoCode = (code) => {
  const trimmed = typeof code === "string" ? code.trim().toUpperCase() : "";
  return trimmed || null;
};

/* ===========================
   GET ALL DISCOUNTS
=========================== */
export const getAllDiscounts = async (req, res) => {
  try {
    // "active" means "applies right now" (flag + date window), the same rule checkout uses,
    // so the storefront never shows a discount that the order will not get.
    // Drafts, finished campaigns and promo codes are for the admin panel only, whatever
    // the query says: a public list of codes is a public list of free discounts.
    const activeOnly = !isAdmin(req) || req.query.active === "true";
    let discounts = await Discount.find(activeOnly ? activeDiscountFilter() : {});
    if (activeOnly) discounts = discounts.filter((d) => !hasCode(d));

    res.status(200).json({
      success: true,
      data: discounts,
    });
  } catch (error) {
    console.error("❌ GET DISCOUNTS ERROR:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching discounts",
      error: error.message,
    });
  }
};

/* ===========================
   GET SINGLE DISCOUNT
=========================== */
export const getDiscountById = async (req, res) => {
  try {
    const { id } = req.params;
    let discount = await Discount.findById(id);
    if (!isAdmin(req) && (!discount?.isActive || hasCode(discount))) discount = null;

    if (!discount) {
      return res.status(404).json({
        success: false,
        message: "Discount not found",
      });
    }

    res.status(200).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching discount",
      error: error.message,
    });
  }
};

/* ===========================
   CREATE DISCOUNT
=========================== */
export const createDiscount = async (req, res) => {
  try {
    const { title, description, code, percentage, productIds, image, isActive, startDate, endDate, order } = req.body;
    const normalizedCode = normalizePromoCode(code);

    if (percentage === undefined || percentage === null) {
      return res.status(400).json({
        success: false,
        message: "Discount percentage is required",
      });
    }

    const percentageNum = Number(percentage);
    if (isNaN(percentageNum) || percentageNum <= 0 || percentageNum > 100) {
      return res.status(400).json({
        success: false,
        message: "Discount percentage must be between 1 and 100",
      });
    }

    const ids = Array.isArray(productIds) ? productIds : [];
    if (!normalizedCode && ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one product ID or a promo code is required",
      });
    }

    const discount = await Discount.create({
      title: title || { en: "", ru: "", uz: "" },
      description: description || { en: "", ru: "", uz: "" },
      code: normalizedCode,
      percentage: percentageNum,
      productIds: ids,
      image,
      isActive: isActive !== false,
      startDate,
      endDate,
      order,
    });

    res.status(201).json({
      success: true,
      message: "Discount created successfully",
      data: discount,
    });
  } catch (error) {
    console.error("❌ CREATE DISCOUNT ERROR:", error.message);
    res.status(500).json({
      success: false,
      message: "Error creating discount",
      error: error.message,
    });
  }
};

/* ===========================
   UPDATE DISCOUNT
=========================== */
export const updateDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    if ("code" in updates) {
      updates.code = normalizePromoCode(updates.code);
    }

    const discount = await Discount.findByIdAndUpdate(id, updates);

    if (!discount) {
      return res.status(404).json({
        success: false,
        message: "Discount not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Discount updated successfully",
      data: discount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating discount",
      error: error.message,
    });
  }
};

/* ===========================
   GET DISCOUNT FOR PRODUCT
=========================== */
export const getDiscountForProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const now = new Date();
    const discount = await Discount.findForProduct(productId, now);

    res.status(200).json({
      success: true,
      data: discount || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching discount for product",
      error: error.message,
    });
  }
};

export const validatePromoCode = async (req, res) => {
  try {
    const code = normalizePromoCode(req.body?.code ?? req.params?.code);
    if (!code) {
      return res.status(400).json({ success: false, message: "Promo code is required" });
    }

    const discounts = await Discount.find(activeDiscountFilter());
    const match = findPromoDiscount(discounts, code);
    if (!match) {
      return res.status(404).json({ success: false, message: "Invalid or expired promo code" });
    }

    return res.status(200).json({
      success: true,
      data: {
        code: match.code,
        percentage: match.percentage,
        productIds: Array.isArray(match.productIds) ? match.productIds : [],
        title: match.title,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error validating promo code",
      error: error.message,
    });
  }
};

/* ===========================
   DELETE DISCOUNT
=========================== */
export const deleteDiscount = async (req, res) => {
  try {
    const { id } = req.params;

    const discount = await Discount.findByIdAndDelete(id);

    if (!discount) {
      return res.status(404).json({
        success: false,
        message: "Discount not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Discount deleted successfully",
      data: discount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting discount",
      error: error.message,
    });
  }
};
