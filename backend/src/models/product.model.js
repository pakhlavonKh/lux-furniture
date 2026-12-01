// backend/src/models/product.model.js
import prisma, { withMongoId } from "../config/prisma.js";

function calcTotalStock(variants) {
  if (Array.isArray(variants)) {
    return variants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
  }
  return 0;
}

function normalizeWhere(filter = {}) {
  const where = {};
  if (filter._id !== undefined) where.id = filter._id;
  if (filter.id !== undefined) where.id = filter.id;
  if (filter.slug !== undefined) where.slug = filter.slug;
  if (filter.isActive !== undefined) where.isActive = filter.isActive;
  if (filter.isFeatured !== undefined) where.isFeatured = filter.isFeatured;
  if (filter.category !== undefined) where.category = filter.category;
  if (filter.subcategory !== undefined) where.subcategory = filter.subcategory;
  if (Array.isArray(filter.ids)) where.id = { in: filter.ids };
  return where;
}

/** Strips internal fields that the public storefront does not need. */
export function stripInternalProductFields(product) {
  if (!product) return product;
  const publicData = { ...product };
  delete publicData.ikpu;
  delete publicData.packageNumber;
  delete publicData.viewsCount;
  delete publicData.salesCount;
  return publicData;
}

const Product = {
  find: async (query = {}, options = {}) => {
    const where = normalizeWhere(query);
    const products = await prisma.product.findMany({
      where,
      orderBy: options.orderBy || [{ catalogOrder: "asc" }, { createdAt: "asc" }],
    });
    const mapped = withMongoId(products);
    return options.includeInternal === false
      ? mapped.map(stripInternalProductFields)
      : mapped;
  },

  findById: async (id) => {
    if (!id) return null;
    const product = await prisma.product.findUnique({ where: { id } });
    return withMongoId(product);
  },

  findOne: async (where) => {
    const product = await prisma.product.findFirst({ where: normalizeWhere(where) });
    return withMongoId(product);
  },

  create: async (data) => {
    const totalStock =
      data.totalStock !== undefined
        ? Number(data.totalStock)
        : calcTotalStock(data.variants);

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: String(data.slug).toLowerCase().trim(),
        description: data.description || null,
        shortDescription: data.shortDescription || null,
        category: data.category,
        subcategory: data.subcategory || null,
        collections: Array.isArray(data.collections) ? data.collections : [],
        ikpu: String(data.ikpu || "").trim(),
        packageNumber: String(data.packageNumber || "").trim(),
        catalogOrder: data.catalogOrder !== undefined ? Number(data.catalogOrder) : 100000,
        basePrice: Number(data.basePrice ?? 0),
        vatPercent: data.vatPercent !== undefined ? Number(data.vatPercent) : 12,
        totalStock,
        availability: data.availability || "in_stock",
        images: Array.isArray(data.images) ? data.images : [],
        variants: Array.isArray(data.variants) ? data.variants : [],
        materials: data.materials || null,
        dimensions: data.dimensions || null,
        weight: data.weight !== undefined && data.weight !== null ? Number(data.weight) : null,
        shippingClass: data.shippingClass || null,
        productionTimeDays:
          data.productionTimeDays !== undefined && data.productionTimeDays !== null
            ? Number(data.productionTimeDays)
            : null,
        warrantyMonths:
          data.warrantyMonths !== undefined && data.warrantyMonths !== null
            ? Number(data.warrantyMonths)
            : null,
        assemblyAvailable: Boolean(data.assemblyAvailable),
        assemblyPrice: data.assemblyPrice ? Number(data.assemblyPrice) : 0,
        assemblyTimeDays:
          data.assemblyTimeDays !== undefined && data.assemblyTimeDays !== null
            ? Number(data.assemblyTimeDays)
            : null,
        customizable: Boolean(data.customizable),
        seo: data.seo || null,
        isFeatured: Boolean(data.isFeatured),
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      },
    });
    return withMongoId(product);
  },

  findByIdAndUpdate: async (id, updates) => {
    const data = { ...updates };
    if (Array.isArray(data.variants)) {
      data.totalStock = calcTotalStock(data.variants);
    }
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return null;

    const product = await prisma.product.update({
      where: { id },
      data,
    });
    return withMongoId(product);
  },

  findByIdAndDelete: async (id) => {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return null;

    const product = await prisma.product.delete({
      where: { id },
    });
    return withMongoId(product);
  },

  count: async (where = {}) => {
    return prisma.product.count({ where: normalizeWhere(where) });
  },

  countDocuments: async (where = {}) => {
    return prisma.product.count({ where: normalizeWhere(where) });
  },

  deleteMany: async (where = {}) => {
    return prisma.product.deleteMany({ where: normalizeWhere(where) });
  },
};

export default Product;
