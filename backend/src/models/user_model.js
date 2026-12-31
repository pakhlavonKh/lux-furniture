// backend/src/models/user_model.js
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import prisma, { withMongoId } from "../config/prisma.js";
import { phoneLookupKeys } from "../utils/phone.js";

export const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainPassword, salt);
};

export const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

export function stripPassword(user) {
  if (!user) return user;
  const safe = { ...user };
  delete safe.password;
  return safe;
}

/** False for a token issued before the password was last changed. `iat` has whole seconds. */
export const isSessionCurrent = (user, issuedAt) =>
  !user?.password_changed_at ||
  Number(issuedAt) >= Math.floor(new Date(user.password_changed_at).getTime() / 1000);

class UserDocument {
  constructor(data) {
    Object.assign(this, withMongoId(data));
  }

  comparePassword(pwd) {
    return comparePassword(pwd, this.password);
  }

  async save() {
    const updated = await prisma.user.update({
      where: { id: this.id },
      data: {
        name: this.name,
        email: this.email ?? null,
        phone: this.phone ?? null,
        address: this.address ?? null,
        role: this.role,
        is_admin: Boolean(this.is_admin),
        is_email_verified: Boolean(this.is_email_verified),
        is_phone_verified: Boolean(this.is_phone_verified),
        last_login_at: this.last_login_at ?? null,
      },
    });
    Object.assign(this, withMongoId(updated));
    return this;
  }
}

function normalizeWhere(where = {}) {
  const normalized = { ...where };
  if (normalized._id !== undefined) {
    normalized.id = normalized._id;
    delete normalized._id;
  }
  return normalized;
}

const User = {
  findUnique: async (args) => {
    const user = await prisma.user.findUnique(args);
    return withMongoId(user);
  },

  findFirst: async (args) => {
    const user = await prisma.user.findFirst(args);
    return withMongoId(user);
  },

  findOne: async (where) => {
    const user = await prisma.user.findFirst({ where: normalizeWhere(where) });
    if (!user) return null;
    return new UserDocument(user);
  },

  /**
   * Accounts whose phone is this number. New profiles store "+998XXXXXXXXX", older ones
   * kept whatever was typed ("90 123-45-67"), so the comparison is done on digits.
   * Normally there is at most one; legacy data may hold duplicates, newest first.
   */
  findByPhone: async (normalizedPhone) => {
    const keys = phoneLookupKeys(normalizedPhone);
    if (keys.length === 0) return [];
    const rows = await prisma.$queryRaw`
      SELECT id FROM users
      WHERE phone IS NOT NULL
        AND regexp_replace(phone, '[^0-9]', '', 'g') IN (${Prisma.join(keys)})
      ORDER BY "createdAt" DESC
      LIMIT 5
    `;
    if (rows.length === 0) return [];
    const users = await prisma.user.findMany({
      where: { id: { in: rows.map((r) => r.id) } },
      orderBy: { createdAt: "desc" },
    });
    return users.map((u) => new UserDocument(u));
  },

  findById: async (id) => {
    if (!id) return null;
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return new UserDocument(user);
  },

  create: async (data) => {
    const hashedPassword = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
    });
    return new UserDocument(user);
  },

  update: async (args) => {
    const user = await prisma.user.update(args);
    return withMongoId(user);
  },

  findByIdAndUpdate: async (id, data) => {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData = { ...data };
    if (updateData.password) {
      updateData.password = await hashPassword(updateData.password);
      updateData.password_changed_at = new Date();
    }
    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });
    return new UserDocument(user);
  },

  find: async (where = {}) => {
    const users = await prisma.user.findMany({ where: normalizeWhere(where) });
    return withMongoId(users);
  },

  count: async (where = {}) => {
    return prisma.user.count({ where: normalizeWhere(where) });
  },

  countDocuments: async (where = {}) => {
    return prisma.user.count({ where: normalizeWhere(where) });
  },

  deleteMany: async (where = {}) => {
    return prisma.user.deleteMany({ where: normalizeWhere(where) });
  },
};

export default User;
