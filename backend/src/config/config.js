// backend/src/config/config.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SEED_ENV=test → backend/.env.test (isolated DB for seeding / testing)
const envFile =
  process.env.SEED_ENV === "test" || process.env.NODE_ENV === "test"
    ? path.resolve(__dirname, "../../.env.test")
    : path.resolve(__dirname, "../../.env");

dotenv.config({ path: envFile });

const NODE_ENV = process.env.NODE_ENV || "development";
const isProduction = NODE_ENV === "production";

const defaultDbUrl =
  process.env.DATABASE_URL ||
  "postgresql://postgres:postgres@localhost:5432/lux_furniture?schema=public";

if (isProduction && !process.env.JWT_SECRET) {
  // Без секрета нельзя ни выдать, ни проверить токен — падаем сразу, а не на первом логине.
  throw new Error("JWT_SECRET обязателен в production");
}

const list = (value) =>
  String(value || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Origins allowed to call the API with credentials.
 * CORS_ORIGINS is a comma-separated list; FRONTEND_URL / FRONTEND_URL_PROD are
 * kept for backwards compatibility with existing .env files.
 */
const configuredOrigins = [
  ...list(process.env.CORS_ORIGINS),
  ...list(process.env.FRONTEND_URL),
  ...list(process.env.FRONTEND_URL_PROD),
];

// Backwards compatible defaults: lux-furniture.com was always allowed unless
// FRONTEND_URL_PROD overrode it; the Netlify site is allowed when nothing is configured.
const corsOrigins = [
  ...configuredOrigins,
  ...(process.env.FRONTEND_URL_PROD ? [] : ["https://lux-furniture.com"]),
  ...(configuredOrigins.length === 0 ? ["https://lux-furniture-demo.netlify.app"] : []),
];

export const config = {
  NODE_ENV,
  isProduction,
  PORT: parseInt(process.env.PORT || "5001", 10),

  API_URL: process.env.API_URL || "http://localhost:5001",

  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:8080",
  FRONTEND_URL_PROD:
    process.env.FRONTEND_URL_PROD || "https://lux-furniture.com",
  CORS_ORIGINS: corsOrigins,

  TELEGRAM_WEBHOOK_URL: process.env.TELEGRAM_WEBHOOK_URL || "",
  TELEGRAM_WEBHOOK_SECRET: process.env.TELEGRAM_WEBHOOK_SECRET || "",

  JWT_SECRET: process.env.JWT_SECRET || "lux-furniture-jwt-secret-key-prod-change-me",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  DATABASE_URL: defaultDbUrl,

  // Пустое значение = регистрация админов через форму отключена.
  // Раньше здесь был публичный дефолт "change-me-in-production", с которым
  // любой мог зарегистрироваться администратором.
  ADMIN_REGISTRATION_KEY: process.env.ADMIN_REGISTRATION_KEY || "",

  payments: {
    payme: {
      merchantId: process.env.PAYME_MERCHANT_ID || "",
      secretKey: process.env.PAYME_SECRET_KEY || "",
      callbackUrl: process.env.PAYME_CALLBACK_URL || "",
    },
    click: {
      merchantId: process.env.CLICK_MERCHANT_ID || "",
      secretKey: process.env.CLICK_SECRET_KEY || "",
      callbackUrl: process.env.CLICK_CALLBACK_URL || "",
    },
    uzum: {
      merchantId: process.env.UZUM_MERCHANT_ID || "",
      secretKey: process.env.UZUM_SECRET_KEY || "",
      apiKey: process.env.UZUM_API_KEY || "",
      callbackUrl: process.env.UZUM_CALLBACK_URL || "",
    },
  },
};
