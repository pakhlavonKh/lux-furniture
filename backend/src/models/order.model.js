// backend/src/models/order.model.js
import prisma, { withMongoId } from "../config/prisma.js";

function generateOrderNumber() {
  return (
    "ORD-" +
    Date.now().toString().slice(-6) +
    "-" +
    Math.floor(Math.random() * 1000)
  );
}

class OrderDocument {
  constructor(data) {
    Object.assign(this, withMongoId(data));
  }

  async save() {
    const updated = await prisma.order.update({
      where: { id: this.id },
      data: {
        paymentId: this.paymentId || this.payment,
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
    Object.assign(this, withMongoId(updated));
    return this;
  }
}

const Order = {
  find: async (filter = {}) => {
    const where = {};
    if (filter.user || filter.userId) {
      where.userId = filter.user || filter.userId;
    }
    if (filter.paymentStatus) where.paymentStatus = filter.paymentStatus;
    if (filter.orderStatus) where.orderStatus = filter.orderStatus;

    const orders = await prisma.order.findMany({
      where,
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

    return withMongoId(
      orders.map((o) => ({
        ...o,
        user: o.user ? withMongoId(o.user) : o.userId,
      }))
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
    const order = await prisma.order.findFirst({ where });
    if (!order) return null;
    return new OrderDocument(order);
  },

  create: async (data) => {
    // Support array or single object (e.g. Order.create([{ ... }]))
    const itemsToCreate = Array.isArray(data) ? data : [data];
    const createdOrders = [];

    for (const item of itemsToCreate) {
      const orderNumber = item.orderNumber || generateOrderNumber();
      const order = await prisma.order.create({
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
    return prisma.order.count({ where });
  },

  countDocuments: async (where = {}) => {
    return prisma.order.count({ where });
  },

  deleteMany: async (where = {}) => {
    return prisma.order.deleteMany({ where });
  },
};

export default Order;