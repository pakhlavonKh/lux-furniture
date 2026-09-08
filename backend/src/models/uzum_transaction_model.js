// backend/src/models/uzum_transaction_model.js
import prisma, { withMongoId } from "../config/prisma.js";

export const UzumTransaction = {
  create: async (data) => {
    const tx = await prisma.uzumTransaction.create({
      data: {
        transaction_id: data.transaction_id,
        service_id: Number(data.service_id),
        account: data.account || null,
        amount: Number(data.amount),
        status: data.status || "PENDING",
        trans_time: data.trans_time ? new Date(data.trans_time) : null,
        confirm_time: data.confirm_time ? new Date(data.confirm_time) : null,
        reverse_time: data.reverse_time ? new Date(data.reverse_time) : null,
        payment_source: data.payment_source || null,
        phone: data.phone || null,
        card_type: data.card_type ? Number(data.card_type) : null,
        processing_reference_number: data.processing_reference_number || null,
        payment_id: data.payment_id || null,
      },
    });
    return withMongoId(tx);
  },

  findOne: async (where) => {
    const tx = await prisma.uzumTransaction.findFirst({ where });
    return withMongoId(tx);
  },

  findOneAndUpdate: async (where, updates) => {
    const existing = await prisma.uzumTransaction.findFirst({ where });
    if (!existing) return null;

    const data = { ...updates };
    if (data.trans_time) data.trans_time = new Date(data.trans_time);
    if (data.confirm_time) data.confirm_time = new Date(data.confirm_time);
    if (data.reverse_time) data.reverse_time = new Date(data.reverse_time);

    const tx = await prisma.uzumTransaction.update({
      where: { id: existing.id },
      data,
    });
    return withMongoId(tx);
  },

  find: async (where = {}) => {
    const list = await prisma.uzumTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return withMongoId(list);
  },

  count: async (where = {}) => {
    return prisma.uzumTransaction.count({ where });
  },

  deleteMany: async (where = {}) => {
    return prisma.uzumTransaction.deleteMany({ where });
  },
};

export default UzumTransaction;
