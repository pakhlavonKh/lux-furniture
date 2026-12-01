// backend/src/models/payment_model.js
import prisma, { withMongoId } from "../config/prisma.js";

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};

export const PAYMENT_METHOD = {
  PAYME: "payme",
  CLICK: "click",
  UZUM: "uzum",
};

function normalizeWhere(filter = {}) {
  const where = {};
  if (filter._id !== undefined) where.id = filter._id;
  if (filter.id !== undefined) where.id = filter.id;
  if (filter.user || filter.userId) where.userId = filter.user || filter.userId;
  if (filter.order || filter.orderId) where.orderId = filter.order || filter.orderId;
  if (filter.status !== undefined) where.status = filter.status;
  if (filter.method !== undefined) where.method = filter.method;
  if (filter.idempotency_key !== undefined) where.idempotency_key = filter.idempotency_key;
  if (filter.transaction_id !== undefined) where.transaction_id = filter.transaction_id;
  return where;
}

function attachAliases(row) {
  const mapped = withMongoId(row);
  if (!mapped) return mapped;
  if (mapped.userId && mapped.user === undefined) mapped.user = mapped.userId;
  if (mapped.orderId && mapped.order === undefined) mapped.order = mapped.orderId;
  return mapped;
}

class PaymentDocument {
  constructor(data) {
    Object.assign(this, attachAliases(data));
  }

  isCompleted() {
    return this.status === PAYMENT_STATUS.COMPLETED;
  }

  isPending() {
    return this.status === PAYMENT_STATUS.PENDING;
  }

  async save() {
    const updated = await prisma.payment.update({
      where: { id: this.id },
      data: {
        status: this.status,
        completed_at:
          this.status === PAYMENT_STATUS.COMPLETED && !this.completed_at
            ? new Date()
            : this.completed_at,
        transaction_id: this.transaction_id,
        provider_payload: this.provider_payload,
      },
    });
    Object.assign(this, attachAliases(updated));
    return this;
  }
}

export const Payment = {
  create: async (data) => {
    const itemsToCreate = Array.isArray(data) ? data : [data];
    const createdPayments = [];

    for (const item of itemsToCreate) {
      const payment = await prisma.payment.create({
        data: {
          userId: item.user || item.userId,
          orderId: item.order || item.orderId || null,
          amount: Number(item.amount),
          currency: item.currency || "UZS",
          method: item.method,
          status: item.status || PAYMENT_STATUS.PENDING,
          idempotency_key: item.idempotency_key || null,
          transaction_id: item.transaction_id || null,
          provider_payload: item.provider_payload || null,
          completed_at: item.completed_at || null,
        },
      });
      createdPayments.push(new PaymentDocument(payment));
    }

    return Array.isArray(data) ? createdPayments : createdPayments[0];
  },

  findById: async (id) => {
    if (!id) return null;
    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) return null;
    return new PaymentDocument(payment);
  },

  findOne: async (where) => {
    const payment = await prisma.payment.findFirst({ where: normalizeWhere(where) });
    if (!payment) return null;
    return new PaymentDocument(payment);
  },

  find: async (filter = {}) => {
    const payments = await prisma.payment.findMany({
      where: normalizeWhere(filter),
      orderBy: { createdAt: "desc" },
    });
    return payments.map((p) => new PaymentDocument(p));
  },

  findByIdAndUpdate: async (id, updates) => {
    const existing = await prisma.payment.findUnique({ where: { id } });
    if (!existing) return null;

    const data = { ...updates };
    if (data.user) {
      data.userId = data.user;
      delete data.user;
    }
    if (data.order) {
      data.orderId = data.order;
      delete data.order;
    }
    if (data.status === PAYMENT_STATUS.COMPLETED && !data.completed_at) {
      data.completed_at = new Date();
    }
    const payment = await prisma.payment.update({
      where: { id },
      data,
    });
    return new PaymentDocument(payment);
  },

  findOneAndUpdate: async (where, updates) => {
    const existing = await prisma.payment.findFirst({ where: normalizeWhere(where) });
    if (!existing) return null;

    const data = { ...updates };
    if (data.user) {
      data.userId = data.user;
      delete data.user;
    }
    if (data.order) {
      data.orderId = data.order;
      delete data.order;
    }
    if (data.status === PAYMENT_STATUS.COMPLETED && !data.completed_at) {
      data.completed_at = new Date();
    }

    const payment = await prisma.payment.update({
      where: { id: existing.id },
      data,
    });
    return new PaymentDocument(payment);
  },

  count: async (where = {}) => {
    return prisma.payment.count({ where: normalizeWhere(where) });
  },

  deleteMany: async (where = {}) => {
    return prisma.payment.deleteMany({ where: normalizeWhere(where) });
  },
};

export default Payment;
