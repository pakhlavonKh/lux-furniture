// backend/src/models/lead.model.js
import prisma, { withMongoId } from "../config/prisma.js";

export const LEAD_STATUSES = ["new", "in_progress", "done"];

const Lead = {
  create: async (data) => withMongoId(await prisma.lead.create({ data })),

  find: async () =>
    withMongoId(await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 1000 })),

  findById: async (id) => withMongoId(await prisma.lead.findUnique({ where: { id } })),

  markNotified: async (id) =>
    withMongoId(await prisma.lead.update({ where: { id }, data: { notifiedAt: new Date() } })),

  setStatus: async (id, status) => {
    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) return null;
    return withMongoId(await prisma.lead.update({ where: { id }, data: { status } }));
  },
};

export default Lead;
