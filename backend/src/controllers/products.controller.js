// backend/src/controllers/products.controller.js
import prisma, { withMongoId } from "../config/prisma.js";
import Product from "../models/product.model.js";

/* ===========================
   GET ALL PRODUCTS
=========================== */
export const getAllProducts = async (req, res) => {
  try {
    const { category, collection, active, featured, search } = req.query;
    const where = {};

    if (active === "true") where.isActive = true;
    if (active === "false") where.isActive = false;
    if (featured === "true") where.isFeatured = true;
    if (category) where.category = category;

    let products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // Filter by collection if requested
    if (collection) {
      products = products.filter((p) => {
        const colList = Array.isArray(p.collections) ? p.collections : [];
        return colList.includes(collection);
      });
    }

    // Filter by search query if requested
    if (search) {
      const q = search.toLowerCase();
      products = products.filter((p) => {
        const n = p.name || {};
        const d = p.description || {};
        const matchName =
          (n.en && n.en.toLowerCase().includes(q)) ||
          (n.ru && n.ru.toLowerCase().includes(q)) ||
          (n.uz && n.uz.toLowerCase().includes(q));
        const matchDesc =
          (d.en && d.en.toLowerCase().includes(q)) ||
          (d.ru && d.ru.toLowerCase().includes(q)) ||
          (d.uz && d.uz.toLowerCase().includes(q));
        return matchName || matchDesc;
      });
    }

    res.status(200).json({
      success: true,
      data: withMongoId(products),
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
    const product = await Product.findById(req.params.id);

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
    const product = await Product.findOne({ slug: req.params.slug });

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

    if (!slug || !category || basePrice === undefined || !images || !variants) {
      return res.status(400).json({
        success: false,
        message: "Slug, category, basePrice, images, and variants are required",
      });
    }

    if (!ikpu || !ikpu.trim()) {
      return res.status(400).json({
        success: false,
        message: "IKPU (Product Classification) is required",
      });
    }

    if (!packageNumber || !packageNumber.trim()) {
      return res.status(400).json({
        success: false,
        message: "Package Number is required",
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
      name, slug: slug.toLowerCase().trim(), description, shortDescription,
      category, subcategory, collections: collections || [],
      ikpu: ikpu.trim(), packageNumber: packageNumber.trim(),
      basePrice: Number(basePrice),
      vatPercent: vatPercent !== undefined ? Number(vatPercent) : 12,
      availability: availability || "in_stock",
      images: images || [],
      variants: variants || [],
      materials: materials || null,
      dimensions: dimensions || null,
      weight: weight ? Number(weight) : null,
      shippingClass: shippingClass || null,
      productionTimeDays: productionTimeDays ? Number(productionTimeDays) : null,
      warrantyMonths: warrantyMonths ? Number(warrantyMonths) : null,
      assemblyAvailable: Boolean(assemblyAvailable),
      assemblyPrice: assemblyPrice ? Number(assemblyPrice) : 0,
      assemblyTimeDays: assemblyTimeDays ? Number(assemblyTimeDays) : null,
      customizable: Boolean(customizable),
      seo: seo || null,
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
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
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    // If slug is being changed, check uniqueness
    if (updates.slug) {
      updates.slug = updates.slug.toLowerCase().trim();
      const existing = await Product.findOne({ slug: updates.slug });
      if (existing && existing.id !== id && existing._id !== id) {
        return res.status(409).json({
          success: false,
          message: "A product with this slug already exists",
        });
      }
    }

    if (updates.basePrice !== undefined) updates.basePrice = Number(updates.basePrice);
    if (updates.vatPercent !== undefined) updates.vatPercent = Number(updates.vatPercent);
    if (updates.weight !== undefined) updates.weight = Number(updates.weight);
    if (updates.productionTimeDays !== undefined) updates.productionTimeDays = Number(updates.productionTimeDays);
    if (updates.warrantyMonths !== undefined) updates.warrantyMonths = Number(updates.warrantyMonths);
    if (updates.assemblyPrice !== undefined) updates.assemblyPrice = Number(updates.assemblyPrice);
    if (updates.assemblyTimeDays !== undefined) updates.assemblyTimeDays = Number(updates.assemblyTimeDays);

    const product = await Product.findByIdAndUpdate(id, updates);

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

    const variants = Array.isArray(product.variants) ? [...product.variants] : [];
    const variantIndex = variants.findIndex((v) => v.sku === sku);
    if (variantIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Variant not found",
      });
    }

    variants[variantIndex].stock = Number(stock);
    const updated = await Product.findByIdAndUpdate(id, { variants });

    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating stock",
      error: error.message,
    });
  }
};
