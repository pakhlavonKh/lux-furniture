// backend/src/models/collection.model.js
import prisma, { withMongoId } from "../config/prisma.js";

const Collection = {
  find: async (where = {}) => {
    const collections = await prisma.collection.findMany({
      where,
      orderBy: { order: "asc" },
    });
    return withMongoId(collections);
  },

  findById: async (id) => {
    if (!id) return null;
    const collection = await prisma.collection.findUnique({ where: { id } });
    return withMongoId(collection);
  },

  findOne: async (where) => {
    const collection = await prisma.collection.findFirst({ where });
    return withMongoId(collection);
  },

  create: async (data) => {
    const collection = await prisma.collection.create({
      data: {
        name: data.name?.toLowerCase().trim(),
        displayName: data.displayName?.trim(),
        description: data.description?.trim() || null,
        image: data.image || null,
        order: data.order !== undefined ? Number(data.order) : 0,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      },
    });
    return withMongoId(collection);
  },

  findByIdAndUpdate: async (id, data) => {
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData = { ...data };
    if (updateData.name) {
      updateData.name = updateData.name.toLowerCase().trim();
    }
    const collection = await prisma.collection.update({
      where: { id },
      data: updateData,
    });
    return withMongoId(collection);
  },

  findByIdAndDelete: async (id) => {
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) return null;

    const collection = await prisma.collection.delete({
      where: { id },
    });
    return withMongoId(collection);
  },

  count: async (where = {}) => {
    return prisma.collection.count({ where });
  },

  deleteMany: async (where = {}) => {
    return prisma.collection.deleteMany({ where });
  },
};

export default Collection;
