// backend/src/models/product.model.js
import prisma, { withMongoId } from "../config/prisma.js";

function calcTotalStock(variants) {
  if (Array.isArray(variants)) {
    return variants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
  }
  return 0;
}

const Product = {
  find: async (query = {}) => {
    // query could contain isActive, isFeatured, category, collections, etc.
    const where = {};

    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.isFeatured !== undefined) where.isFeatured = query.isFeatured;
    if (query.category) where.category = query.category;
    if (query.subcategory) where.subcategory = query.subcategory;

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return withMongoId(products);
  },

  findById: async (id) => {
    if (!id) return null;
    const product = await prisma.product.findUnique({ where: { id } });
    return withMongoId(product);
  },

  findOne: async (where) => {
    const product = await prisma.product.findFirst({ where });
    return withMongoId(product);
  },

  create: async (data) => {
    const totalStock =
      data.totalStock !== undefined
        ? data.totalStock
        : calcTotalStock(data.variants);

    const product = await prisma.product.create({
      data: {
        ...data,
        totalStock,
      },
    });
    return withMongoId(product);
  },

  findByIdAndUpdate: async (id, updates) => {
    if (updates.variants) {
      updates.totalStock = calcTotalStock(updates.variants);
    }
    const product = await prisma.product.update({
      where: { id },
      data: updates,
    });
    return withMongoId(product);
  },

  findByIdAndDelete: async (id) => {
    const product = await prisma.product.delete({
      where: { id },
    });
    return withMongoId(product);
  },

  count: async (where = {}) => {
    return prisma.product.count({ where });
  },

  countDocuments: async (where = {}) => {
    return prisma.product.count({ where });
  },

  deleteMany: async (where = {}) => {
    return prisma.product.deleteMany({ where });
  },
};

export default Product;