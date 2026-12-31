// backend/src/models/discount.model.js
import prisma, { withMongoId } from "../config/prisma.js";
import { activeDiscountFilter } from "../services/discount.service.js";
import { endOfShopDay, startOfShopDay } from "../utils/dates.js";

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
   * The best discount a product has on its own. Promo codes are left out: they apply only when
   * the customer types the code. productIds is a JSON array column, hence `array_contains`.
   */
  findForProduct: async (productId, now = new Date()) => {
    const discounts = await prisma.discount.findMany({
      where: {
        ...activeDiscountFilter(now),
        code: null,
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
        startDate: startOfShopDay(data.startDate) || new Date(),
        endDate: endOfShopDay(data.endDate),
        order: data.order !== undefined ? Number(data.order) : 0,
      },
    });
    return withMongoId(discount);
  },

  findByIdAndUpdate: async (id, data) => {
    const existing = await prisma.discount.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.code !== undefined) updateData.code = data.code ? String(data.code).toUpperCase().trim() : null;
    if (data.percentage !== undefined) updateData.percentage = Number(data.percentage);
    if (data.productIds !== undefined) updateData.productIds = Array.isArray(data.productIds) ? data.productIds : [];
    if (data.image !== undefined) updateData.image = data.image;
    if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);
    if (data.startDate !== undefined) updateData.startDate = startOfShopDay(data.startDate);
    if (data.endDate !== undefined) updateData.endDate = endOfShopDay(data.endDate);
    if (data.order !== undefined) updateData.order = Number(data.order);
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
