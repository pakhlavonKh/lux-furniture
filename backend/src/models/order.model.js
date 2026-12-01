// backend/src/models/order.model.js
import crypto from "crypto";
import prisma, { withMongoId } from "../config/prisma.js";

// ORD-YYMMDD-XXXXXX: readable over the phone, random part makes collisions negligible.
export function generateOrderNumber() {
  const d = new Date();
  const date =
    String(d.getFullYear()).slice(-2) +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0");
  const random = crypto
    .randomBytes(4)
    .readUInt32BE(0)
    .toString(36)
    .toUpperCase()
    .padStart(6, "0")
    .slice(-6);
  return `ORD-${date}-${random}`;
}

function normalizeWhere(filter = {}) {
  const where = {};
  if (filter._id !== undefined) where.id = filter._id;
  if (filter.id !== undefined) where.id = filter.id;
  if (filter.orderNumber !== undefined) where.orderNumber = filter.orderNumber;
  if (filter.user || filter.userId) where.userId = filter.user || filter.userId;
  if (filter.paymentStatus !== undefined) where.paymentStatus = filter.paymentStatus;
  if (filter.orderStatus !== undefined) where.orderStatus = filter.orderStatus;
  return where;
}

function attachAliases(row) {
  const mapped = withMongoId(row);
  if (!mapped) return mapped;
  if (mapped.userId && mapped.user === undefined) mapped.user = mapped.userId;
  if (mapped.paymentId && mapped.payment === undefined) mapped.payment = mapped.paymentId;
  return mapped;
}

class OrderDocument {
  constructor(data) {
    Object.assign(this, attachAliases(data));
  }

  async save() {
    const updated = await prisma.order.update({
      where: { id: this.id },
      data: {
        paymentId: this.paymentId || (typeof this.payment === "string" ? this.payment : null),
        paymentMethod: this.paymentMethod,
        paymentStatus: this.paymentStatus,
        orderStatus: this.orderStatus,
        deliveryAddress: this.deliveryAddress,
        items: this.items,
        subtotal: this.subtotal,
        vatAmount: this.vatAmount,
        deliveryPrice: this.deliveryPrice,
        assemblyTotal: this.assemblyTotal,
        discountAmount: this.discountAmount,
        grandTotal: this.grandTotal,
      },
    });
    Object.assign(this, attachAliases(updated));
    return this;
  }
}

const Order = {
  find: async (filter = {}) => {
    const orders = await prisma.order.findMany({
      where: normalizeWhere(filter),
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return orders.map((o) =>
      attachAliases({
        ...o,
        user: o.user ? withMongoId(o.user) : o.userId,
      })
    );
  },

  findById: async (id) => {
    if (!id) return null;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            phone: true,
          },
        },
      },
    });
    if (!order) return null;
    return new OrderDocument({
      ...order,
      user: order.user ? withMongoId(order.user) : order.userId,
    });
  },

  findOne: async (where) => {
    const order = await prisma.order.findFirst({ where: normalizeWhere(where) });
    if (!order) return null;
    return new OrderDocument(order);
  },

  create: async (data, tx = prisma) => {
    const itemsToCreate = Array.isArray(data) ? data : [data];
    const createdOrders = [];

    for (const item of itemsToCreate) {
      const orderNumber = item.orderNumber || generateOrderNumber();
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: item.user || item.userId,
          paymentId: item.payment || item.paymentId || null,
          items: item.items,
          subtotal: Number(item.subtotal),
          vatAmount: Number(item.vatAmount),
          deliveryPrice: Number(item.deliveryPrice || 0),
          assemblyTotal: Number(item.assemblyTotal || 0),
          discountAmount: Number(item.discountAmount || 0),
          grandTotal: Number(item.grandTotal),
          currency: item.currency || "UZS",
          paymentMethod: item.paymentMethod,
          paymentStatus: item.paymentStatus || "pending",
          orderStatus: item.orderStatus || "created",
          deliveryAddress: item.deliveryAddress,
        },
      });
      createdOrders.push(new OrderDocument(order));
    }

    return Array.isArray(data) ? createdOrders : createdOrders[0];
  },

  findByIdAndUpdate: async (id, updates) => {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;

    const data = { ...updates };
    if (data.payment) {
      data.paymentId = data.payment;
      delete data.payment;
    }
    if (data.user) {
      data.userId = data.user;
      delete data.user;
    }
    const order = await prisma.order.update({
      where: { id },
      data,
    });
    return new OrderDocument(order);
  },

  count: async (where = {}) => {
    return prisma.order.count({ where: normalizeWhere(where) });
  },

  countDocuments: async (where = {}) => {
    return prisma.order.count({ where: normalizeWhere(where) });
  },

  deleteMany: async (where = {}) => {
    return prisma.order.deleteMany({ where: normalizeWhere(where) });
  },
};

export default Order;
