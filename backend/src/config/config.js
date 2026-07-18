// backend/src/config/config.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SEED_ENV=test → backend/.env.test (изолированная БД для сида / phase-4)
const envFile =
  process.env.SEED_ENV === "test" || process.env.NODE_ENV === "test"
    ? path.resolve(__dirname, "../../.env.test")
    : path.resolve(__dirname, "../../.env");

dotenv.config({ path: envFile });

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error(
    `MONGO_URI (или MONGODB_URI) не задан в ${path.basename(envFile)}`
  );
}

export const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "5002", 10),

  API_URL: process.env.API_URL || "http://localhost:5002",

  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
  FRONTEND_URL_PROD:
    process.env.FRONTEND_URL_PROD || "https://lux-furniture.com",

  TELEGRAM_WEBHOOK_URL: process.env.TELEGRAM_WEBHOOK_URL || "",
  TELEGRAM_WEBHOOK_SECRET: process.env.TELEGRAM_WEBHOOK_SECRET || "",

  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  MONGO_URI: mongoUri,

  ADMIN_REGISTRATION_KEY: process.env.ADMIN_REGISTRATION_KEY || "change-me-in-production",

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