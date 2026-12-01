// backend/src/controllers/products.controller.js
import mongoose from "mongoose";
import Product from "../models/product.model.js";

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Internal fields that the public storefront does not need.
const PUBLIC_PROJECTION = "-ikpu -packageNumber -viewsCount -salesCount";

/* ===========================
   GET ALL PRODUCTS
=========================== */
export const getAllProducts = async (req, res) => {
  try {
    const { category, collection, active, featured, search } = req.query;
    const isAdmin = Boolean(req.user?.is_admin);
    const filter = {};

    // Shoppers only ever see active products; admins can list everything.
    if (!isAdmin || active === "true") filter.isActive = true;
    if (isAdmin && active === "false") filter.isActive = false;
    if (featured === "true") filter.isFeatured = true;
    if (typeof category === "string" && category) filter.category = category;
    if (typeof collection === "string" && collection) filter.collections = collection;
    if (typeof search === "string" && search.trim()) {
      const pattern = { $regex: escapeRegex(search.trim().slice(0, 100)), $options: "i" };
      filter.$or = [
        { "name.en": pattern },
        { "name.ru": pattern },
        { "name.uz": pattern },
        { "description.en": pattern },
        { "description.ru": pattern },
        { "description.uz": pattern },
      ];
    }

    const products = await Product.find(filter)
      .select(isAdmin ? "" : PUBLIC_PROJECTION)
      // Stable catalog order: as listed in the catalog source, newest admin additions last.
      .sort({ catalogOrder: 1, createdAt: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching products",
      error: error.message,
    });
  }
};

/* ===========================
   GET SINGLE PRODUCT
=========================== */
export const getProductById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const isAdmin = Boolean(req.user?.is_admin);
    const product = await Product.findOne({
      _id: req.params.id,
      ...(isAdmin ? {} : { isActive: true }),
    }).select(isAdmin ? "" : PUBLIC_PROJECTION);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching product",
      error: error.message,
    });
  }
};

/* ===========================
   GET PRODUCT BY SLUG
=========================== */
export const getProductBySlug = async (req, res) => {
  try {
    const isAdmin = Boolean(req.user?.is_admin);
    const product = await Product.findOne({
      slug: String(req.params.slug).toLowerCase(),
      ...(isAdmin ? {} : { isActive: true }),
    }).select(isAdmin ? "" : PUBLIC_PROJECTION);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching product",
      error: error.message,
    });
  }
};

/* ===========================
   CREATE PRODUCT
=========================== */
export const createProduct = async (req, res) => {
  try {
    const {
      name, slug, description, shortDescription,
      category, subcategory, collections,
      ikpu, packageNumber,
      basePrice, vatPercent,
      availability,
      images, variants,
      materials, dimensions, weight, shippingClass,
      productionTimeDays, warrantyMonths,
      assemblyAvailable, assemblyPrice, assemblyTimeDays,
      customizable,
      seo,
      isFeatured, isActive,
    } = req.body;

    if (!name?.en || !name?.ru || !name?.uz) {
      return res.status(400).json({
        success: false,
        message: "Name is required in all 3 languages (en, ru, uz)",
      });
    }

    if (!slug || !category || basePrice === undefined || !Array.isArray(variants) || variants.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Slug, category, basePrice and at least one variant are required",
      });
    }

    const existing = await Product.findOne({ slug });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A product with this slug already exists",
      });
    }

    const product = await Product.create({
      name, slug, description, shortDescription,
      category, subcategory, collections: collections || [],
      ikpu: String(ikpu || "").trim(), packageNumber: String(packageNumber || "").trim(),
      images: Array.isArray(images) ? images : [],
      basePrice, vatPercent,
      availability,
      variants,
      materials, dimensions, weight, shippingClass,
      productionTimeDays, warrantyMonths,
      assemblyAvailable, assemblyPrice, assemblyTimeDays,
      customizable,
      seo,
      isFeatured, isActive,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: "Error creating product",
      error: error.message,
    });
  }
};

/* ===========================
   UPDATE PRODUCT
=========================== */
const EDITABLE_FIELDS = [
  "name", "slug", "description", "shortDescription",
  "category", "subcategory", "collections",
  "ikpu", "packageNumber",
  "basePrice", "vatPercent", "availability",
  "images", "variants",
  "materials", "dimensions", "weight", "shippingClass",
  "productionTimeDays", "warrantyMonths",
  "assemblyAvailable", "assemblyPrice", "assemblyTimeDays",
  "customizable", "seo", "isFeatured", "isActive",
];

const pickProductFields = (body) =>
  Object.fromEntries(
    Object.entries(body || {}).filter(([key]) => EDITABLE_FIELDS.includes(key))
  );

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const updates = pickProductFields(req.body);
    if (Array.isArray(updates.variants)) {
      updates.totalStock = updates.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    }

    // If slug is being changed, check uniqueness
    if (updates.slug) {
      const existing = await Product.findOne({
        slug: updates.slug,
        _id: { $ne: id },
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "A product with this slug already exists",
        });
      }
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      message: "Error updating product",
      error: error.message,
    });
  }
};

/* ===========================
   DELETE PRODUCT
=========================== */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting product",
      error: error.message,
    });
  }
};

/* ===========================
   UPDATE VARIANT STOCK
=========================== */
export const updateVariantStock = async (req, res) => {
  try {
    const { id, sku } = req.params;
    const { stock } = req.body;

    if (stock === undefined || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid stock value is required",
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const variant = product.variants.find((v) => v.sku === sku);
    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Variant not found",
      });
    }

    variant.stock = stock;
    await product.save();

    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating stock",
      error: error.message,
    });
  }
};
