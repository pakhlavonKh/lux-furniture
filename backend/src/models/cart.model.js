// backend/src/models/cart.model.js
import prisma, { withMongoId } from "../config/prisma.js";

class CartDocument {
  constructor(data) {
    Object.assign(this, withMongoId(data));
    if (!this.items) this.items = [];
  }

  async populate(path) {
    if (path === "items.product" || path === "items") {
      const productIds = this.items
        .map((i) => (typeof i.product === "object" && i.product !== null ? i.product.id || i.product._id : i.product))
        .filter(Boolean);

      if (productIds.length > 0) {
        const products = await prisma.product.findMany({
          where: { id: { in: productIds } },
        });
        const productMap = new Map(products.map((p) => [p.id, withMongoId(p)]));

        this.items = this.items.map((item) => {
          const prodId = typeof item.product === "object" && item.product !== null ? item.product.id || item.product._id : item.product;
          return {
            ...item,
            product: productMap.get(prodId) || item.product,
          };
        });
      }
    }
    return this;
  }

  async save() {
    // Clean items before saving to ensure product is stored as ID if it was populated
    const cleanItems = this.items.map((item) => ({
      product: typeof item.product === "object" && item.product !== null ? item.product.id || item.product._id : item.product,
      variantSku: item.variantSku,
      quantity: Number(item.quantity) || 1,
      assemblySelected: !!item.assemblySelected,
    }));

    const updated = await prisma.cart.upsert({
      where: { id: this.id },
      update: {
        items: cleanItems,
        userId: this.userId || this.user,
        guestId: this.guestId,
      },
      create: {
        id: this.id,
        items: cleanItems,
        userId: this.userId || this.user,
        guestId: this.guestId,
      },
    });

    Object.assign(this, withMongoId(updated));
    return this;
  }
}

const Cart = {
  findOne: async (filter) => {
    let where = {};
    if (filter.user || filter.userId) {
      where.userId = filter.user || filter.userId;
    } else if (filter.guestId) {
      where.guestId = filter.guestId;
    } else if (filter._id || filter.id) {
      where.id = filter._id || filter.id;
    }

    const cart = await prisma.cart.findFirst({ where });
    if (!cart) return null;
    return new CartDocument(cart);
  },

  create: async (data) => {
    const cart = await prisma.cart.create({
      data: {
        userId: data.user || data.userId || null,
        guestId: data.guestId || null,
        items: data.items || [],
      },
    });
    return new CartDocument(cart);
  },

  deleteOne: async (filter) => {
    const id = filter._id || filter.id;
    if (id) {
      return prisma.cart.delete({ where: { id } }).catch(() => null);
    }
    return null;
  },

  deleteMany: async (where = {}) => {
    return prisma.cart.deleteMany({ where });
  },
};

export default Cart;