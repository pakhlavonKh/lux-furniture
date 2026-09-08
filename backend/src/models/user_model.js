// backend/src/models/user_model.js
import bcrypt from "bcryptjs";
import prisma, { withMongoId } from "../config/prisma.js";

export const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainPassword, salt);
};

export const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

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
    const user = await prisma.user.findFirst({ where });
    if (!user) return null;
    return {
      ...withMongoId(user),
      comparePassword: (pwd) => comparePassword(pwd, user.password),
    };
  },
  findById: async (id) => {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return {
      ...withMongoId(user),
      comparePassword: (pwd) => comparePassword(pwd, user.password),
    };
  },
  create: async (data) => {
    const hashedPassword = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
    });
    return withMongoId(user);
  },
  update: async (args) => {
    const user = await prisma.user.update(args);
    return withMongoId(user);
  },
  findByIdAndUpdate: async (id, data) => {
    if (data.password) {
      data.password = await hashPassword(data.password);
    }
    const user = await prisma.user.update({
      where: { id },
      data,
    });
    return withMongoId(user);
  },
  find: async (where = {}) => {
    const users = await prisma.user.findMany({ where });
    return withMongoId(users);
  },
  count: async (where = {}) => {
    return prisma.user.count({ where });
  },
  deleteMany: async (where = {}) => {
    return prisma.user.deleteMany({ where });
  },
};

export default User;