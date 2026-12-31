// backend/src/models/collection.model.js
import prisma, { withMongoId } from "../config/prisma.js";

/** Columns the admin panel may change. It sends the whole record back, `_id` and dates included. */
const EDITABLE = ["name", "displayName", "description", "image", "order", "isActive"];

/** `name` is the key products refer to and a part of the page address: "Loft Line" → "loft-line". */
export const collectionKey = (name) => String(name || "").trim().toLowerCase().replace(/\s+/g, "-");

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
        name: collectionKey(data.name),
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

    const updateData = Object.fromEntries(
      Object.entries(data).filter(([key, value]) => EDITABLE.includes(key) && value !== undefined)
    );
    if (updateData.name) updateData.name = collectionKey(updateData.name);
    else delete updateData.name;

    const collection = await prisma.$transaction(async (tx) => {
      if (updateData.name && updateData.name !== existing.name) {
        // Products store the collection name: rename it there too, or they fall out of the series.
        const members = await tx.product.findMany({
          where: { collections: { array_contains: existing.name } },
          select: { id: true, collections: true },
        });
        for (const product of members) {
          await tx.product.update({
            where: { id: product.id },
            data: {
              collections: product.collections.map((c) => (c === existing.name ? updateData.name : c)),
            },
          });
        }
      }
      return tx.collection.update({ where: { id }, data: updateData });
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
