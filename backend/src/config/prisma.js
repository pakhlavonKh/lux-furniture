// backend/src/config/prisma.js
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global;

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "info", "warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

/**
 * Transforms a single doc or array of docs to include `_id` mapped from `id`.
 * Also ensures JSON fields are cleanly formatted for frontend compatibility.
 */
export function withMongoId(data) {
  if (!data) return data;
  if (Array.isArray(data)) {
    return data.map((item) => withMongoId(item));
  }
  if (typeof data === "object" && data !== null) {
    const transformed = { ...data };
    if (transformed.id && !transformed._id) {
      transformed._id = transformed.id;
    }
    return transformed;
  }
  return data;
}

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("✓ PostgreSQL connected successfully via Prisma");
  } catch (error) {
    console.error("✗ PostgreSQL connection failed:", error.message);
    throw error;
  }
};

export const disconnectDB = async () => {
  try {
    await prisma.$disconnect();
    console.log("✓ PostgreSQL disconnected successfully");
  } catch (error) {
    console.error("✗ Error disconnecting PostgreSQL:", error.message);
  }
};

export default prisma;
