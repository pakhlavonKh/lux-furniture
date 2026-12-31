// backend/src/models/news.model.js
import prisma, { withMongoId } from "../config/prisma.js";

/** Columns the admin panel may change. It sends the whole record back, `_id` and dates included. */
const EDITABLE = ["title", "description", "content", "image", "isActive", "order", "publishedAt"];

const News = {
  find: async (filter = {}) => {
    const where = {};
    if (filter.isActive !== undefined) where.isActive = filter.isActive;

    const newsList = await prisma.news.findMany({
      where,
      orderBy: [{ order: "asc" }, { publishedAt: "desc" }],
    });
    return withMongoId(newsList);
  },

  findById: async (id) => {
    if (!id) return null;
    const news = await prisma.news.findUnique({ where: { id } });
    return withMongoId(news);
  },

  findOne: async (where) => {
    const news = await prisma.news.findFirst({ where });
    return withMongoId(news);
  },

  create: async (data) => {
    const news = await prisma.news.create({
      data: {
        title: data.title,
        description: data.description,
        content: data.content || null,
        image: data.image || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
        order: data.order !== undefined ? Number(data.order) : 0,
      },
    });
    return withMongoId(news);
  },

  findByIdAndUpdate: async (id, data) => {
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData = Object.fromEntries(
      Object.entries(data).filter(([key, value]) => EDITABLE.includes(key) && value !== undefined)
    );
    if (updateData.publishedAt) {
      updateData.publishedAt = new Date(updateData.publishedAt);
    }
    const news = await prisma.news.update({
      where: { id },
      data: updateData,
    });
    return withMongoId(news);
  },

  findByIdAndDelete: async (id) => {
    const existing = await prisma.news.findUnique({ where: { id } });
    if (!existing) return null;

    const news = await prisma.news.delete({
      where: { id },
    });
    return withMongoId(news);
  },

  count: async (where = {}) => {
    return prisma.news.count({ where });
  },

  deleteMany: async (where = {}) => {
    return prisma.news.deleteMany({ where });
  },
};

export default News;
