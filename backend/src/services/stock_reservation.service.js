// backend/src/services/stock_reservation.service.js
import Product from "../models/product.model.js";

/**
 * Reserve stock
 */
export const reserveStock = async (cart) => {
  for (const item of cart.items) {
    const prodId =
      typeof item.product === "object" && item.product !== null
        ? item.product.id || item.product._id
        : item.product;

    const product = await Product.findById(prodId);

    if (!product || !product.isActive) {
      throw new Error("Product not available");
    }

    if (!item.variantSku) {
      throw new Error("Variant required for stock control");
    }

    const variants = Array.isArray(product.variants) ? [...product.variants] : [];
    const variantIndex = variants.findIndex(
      (v) => v.sku === item.variantSku && v.isActive
    );

    if (variantIndex === -1) {
      throw new Error("Variant not found");
    }

    if (variants[variantIndex].stock < item.quantity) {
      throw new Error("Insufficient stock");
    }

    variants[variantIndex].stock -= item.quantity;

    await Product.findByIdAndUpdate(prodId, { variants });
  }
};

/**
 * Release stock (cancel order)
 */
export const releaseStock = async (order) => {
  for (const item of order.items) {
    const prodId =
      typeof item.product === "object" && item.product !== null
        ? item.product.id || item.product._id
        : item.product;

    const product = await Product.findById(prodId);
    if (!product) continue;

    const sku = item.variantSnapshot?.sku || item.variantSku;
    if (!sku) continue;

    const variants = Array.isArray(product.variants) ? [...product.variants] : [];
    const variantIndex = variants.findIndex((v) => v.sku === sku);

    if (variantIndex !== -1) {
      variants[variantIndex].stock += item.quantity;
      await Product.findByIdAndUpdate(prodId, { variants });
    }
  }
};