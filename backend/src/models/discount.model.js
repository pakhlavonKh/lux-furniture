// backend/src/models/discount.model.js
import prisma, { withMongoId } from "../config/prisma.js";
import { activeDiscountFilter } from "../services/discount.service.js";

const Discount = {
  find: async (where = {}) => {
    const discounts = await prisma.discount.findMany({
      where,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    return withMongoId(discounts);
  },

  findById: async (id) => {
    if (!id) return null;
    const discount = await prisma.discount.findUnique({ where: { id } });
    return withMongoId(discount);
  },

  findOne: async (where) => {
    const discount = await prisma.discount.findFirst({ where });
    return withMongoId(discount);
  },

  /**
   * Find the best discount for a given product.
   * productIds is a JSON array column, so we use Prisma's `array_contains`.
   */
  findForProduct: async (productId, now = new Date()) => {
    const discounts = await prisma.discount.findMany({
      where: {
        ...activeDiscountFilter(now),
        productIds: {
          array_contains: String(productId),
        },
      },
      orderBy: { percentage: "desc" },
      take: 1,
    });
    return withMongoId(discounts[0] || null);
  },

  create: async (data) => {
    const discount = await prisma.discount.create({
      data: {
        title: data.title || { en: "", ru: "", uz: "" },
        description: data.description || { en: "", ru: "", uz: "" },
        code: data.code?.toUpperCase().trim() || null,
        percentage: Number(data.percentage),
        productIds: data.productIds || [],
        image: data.image || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        endDate: data.endDate ? new Date(data.endDate) : null,
        order: data.order !== undefined ? Number(data.order) : 0,
      },
    });
    return withMongoId(discount);
  },

  findByIdAndUpdate: async (id, data) => {
    const existing = await prisma.discount.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData = { ...data };
    if (updateData.code) {
      updateData.code = updateData.code.toUpperCase().trim();
    }
    if (updateData.percentage !== undefined) {
      updateData.percentage = Number(updateData.percentage);
    }
    if (updateData.startDate !== undefined) {
      updateData.startDate = updateData.startDate ? new Date(updateData.startDate) : null;
    }
    if (updateData.endDate !== undefined) {
      updateData.endDate = updateData.endDate ? new Date(updateData.endDate) : null;
    }
    const discount = await prisma.discount.update({
      where: { id },
      data: updateData,
    });
    return withMongoId(discount);
  },

  findByIdAndDelete: async (id) => {
    const existing = await prisma.discount.findUnique({ where: { id } });
    if (!existing) return null;

    const discount = await prisma.discount.delete({
      where: { id },
    });
    return withMongoId(discount);
  },

  count: async (where = {}) => {
    return prisma.discount.count({ where });
  },

  deleteMany: async (where = {}) => {
    return prisma.discount.deleteMany({ where });
  },
};

export default Discount;
