// backend/src/controllers/products.controller.js
import prisma, { isValidId, withMongoId } from "../config/prisma.js";
import Product, { stripInternalProductFields } from "../models/product.model.js";

/* ===========================
   GET ALL PRODUCTS
=========================== */
export const getAllProducts = async (req, res) => {
  try {
    const { category, collection, active, featured, search } = req.query;
    const isAdmin = Boolean(req.user?.is_admin);
    const where = {};

    // Shoppers only ever see active products; admins can list everything.
    if (!isAdmin || active === "true") where.isActive = true;
    if (isAdmin && active === "false") where.isActive = false;
    if (featured === "true") where.isFeatured = true;
    if (typeof category === "string" && category) where.category = category;

    let products = await prisma.product.findMany({
      where,
      // Stable catalog order: as listed in the catalog source, newest admin additions last.
      orderBy: [{ catalogOrder: "asc" }, { createdAt: "asc" }],
    });

    if (typeof collection === "string" && collection) {
      products = products.filter((p) => {
        const colList = Array.isArray(p.collections) ? p.collections : [];
        return colList.includes(collection);
      });
    }

    if (typeof search === "string" && search.trim()) {
      const q = search.trim().slice(0, 100).toLowerCase();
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

    const mapped = withMongoId(products);
    res.status(200).json({
      success: true,
      data: isAdmin ? mapped : mapped.map(stripInternalProductFields),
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
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const isAdmin = Boolean(req.user?.is_admin);
    const product = await Product.findOne({
      id: req.params.id,
      ...(isAdmin ? {} : { isActive: true }),
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: isAdmin ? product : stripInternalProductFields(product),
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
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: isAdmin ? product : stripInternalProductFields(product),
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

    const normalizedSlug = String(slug).toLowerCase().trim();
    const existing = await Product.findOne({ slug: normalizedSlug });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A product with this slug already exists",
      });
    }

    const product = await Product.create({
      name,
      slug: normalizedSlug,
      description,
      shortDescription,
      category,
      subcategory,
      collections: collections || [],
      ikpu: String(ikpu || "").trim(),
      packageNumber: String(packageNumber || "").trim(),
      images: Array.isArray(images) ? images : [],
      basePrice: Number(basePrice),
      vatPercent: vatPercent !== undefined ? Number(vatPercent) : 12,
      availability: availability || "in_stock",
      variants,
      materials,
      dimensions,
      weight: weight ? Number(weight) : null,
      shippingClass,
      productionTimeDays: productionTimeDays ? Number(productionTimeDays) : null,
      warrantyMonths: warrantyMonths ? Number(warrantyMonths) : null,
      assemblyAvailable: Boolean(assemblyAvailable),
      assemblyPrice: assemblyPrice ? Number(assemblyPrice) : 0,
      assemblyTimeDays: assemblyTimeDays ? Number(assemblyTimeDays) : null,
      customizable: Boolean(customizable),
      seo,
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
    if (!isValidId(id)) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const updates = pickProductFields(req.body);
    if (Array.isArray(updates.variants)) {
      updates.totalStock = updates.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    }

    if (updates.slug) {
      updates.slug = String(updates.slug).toLowerCase().trim();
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
    if (updates.weight !== undefined) updates.weight = updates.weight === null || updates.weight === "" ? null : Number(updates.weight);
    if (updates.productionTimeDays !== undefined) updates.productionTimeDays = updates.productionTimeDays === null || updates.productionTimeDays === "" ? null : Number(updates.productionTimeDays);
    if (updates.warrantyMonths !== undefined) updates.warrantyMonths = updates.warrantyMonths === null || updates.warrantyMonths === "" ? null : Number(updates.warrantyMonths);
    if (updates.assemblyPrice !== undefined) updates.assemblyPrice = Number(updates.assemblyPrice);
    if (updates.assemblyTimeDays !== undefined) updates.assemblyTimeDays = updates.assemblyTimeDays === null || updates.assemblyTimeDays === "" ? null : Number(updates.assemblyTimeDays);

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
    if (!isValidId(req.params.id)) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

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
    if (!isValidId(id)) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const { stock } = req.body;

    if (stock === undefined || Number(stock) < 0 || Number.isNaN(Number(stock))) {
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
