// backend/src/scripts/seed.js
//
// Turnkey seed for a fresh installation (npm run seed):
//   1. the catalogue — products and series from src/data + src/locales (see seed-products-script.js);
//   2. the first admin account, if there is none yet.
//
// Safe to run again on a live shop: nothing that already exists is deleted or overwritten.
//
// The admin comes from ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME. Without ADMIN_PASSWORD a random
// password is generated and printed once: there is no default password anyone could look up.

import { spawnSync } from "child_process";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import "../config/config.js"; // loads backend/.env
import prisma, { connectDB, disconnectDB } from "../config/prisma.js";
import User from "../models/user_model.js";

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));

async function ensureAdmin() {
  if ((await prisma.user.count({ where: { is_admin: true } })) > 0) {
    console.log("✓ Admin account: already exists");
    return;
  }

  const email = (process.env.ADMIN_EMAIL || "admin@manaku.uz").trim().toLowerCase();
  if (await User.findOne({ email })) {
    throw new Error(`${email} belongs to a customer account; set another ADMIN_EMAIL`);
  }

  const generated = !process.env.ADMIN_PASSWORD;
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString("base64url");
  await User.create({
    email,
    password,
    name: (process.env.ADMIN_NAME || "Administrator").trim(),
    is_admin: true,
    role: "admin",
  });

  console.log(`✓ Admin account created: ${email}`);
  if (generated) console.log(`  Password (shown only once, write it down): ${password}`);
}

const catalogue = spawnSync(process.execPath, [path.join(scriptsDir, "seed-products-script.js")], {
  stdio: "inherit",
});

if (catalogue.status !== 0) {
  process.exitCode = 1;
} else {
  try {
    await connectDB();
    await ensureAdmin();
  } catch (error) {
    console.error("\n✗ Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}
