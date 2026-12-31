// backend/src/scripts/seed_admin.js — npm run seed:admin
// Creates an administrator, or sets a new password for an existing one.
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import readline from "readline";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

import { connectDB, disconnectDB } from "../config/prisma.js";
import User from "../models/user_model.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const getUserInput = (prompt) => {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
};

const getPasswordInput = (prompt) => {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
};

const seedAdmin = async () => {
  try {
    console.log("\n🌱 Creating Admin Account...\n");

    await connectDB();
    console.log("✅ Connected to PostgreSQL\n");

    // Optional automated mode if env vars provided
    let email = process.env.ADMIN_EMAIL;
    let password = process.env.ADMIN_PASSWORD;
    let name = process.env.ADMIN_NAME;

    if (!email || !password || !name) {
      email = await getUserInput("Enter admin email: ");
      email = email.trim();

      if (!email || !email.includes("@")) {
        throw new Error("Invalid email format");
      }

      password = await getPasswordInput("Enter admin password (min 6 characters): ");
      if (!password || password.length < 6) {
        throw new Error("Password must be at least 6 characters");
      }

      name = await getUserInput("Enter admin name: ");
      if (!name) {
        throw new Error("Name is required");
      }
    }

    // Sign-in looks e-mails up in lower case.
    email = email.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      if (!existingAdmin.is_admin) {
        throw new Error(`${email} is a customer account; admin rights are given in the admin panel`);
      }
      console.log(`\n⚠️  Admin account already exists: ${email}`);
      if (process.stdin.isTTY && (await getUserInput("Set this password for it? (yes/no): ")) === "yes") {
        await User.findByIdAndUpdate(existingAdmin.id, { password });
        console.log("✅ Password changed. All devices have to sign in again.");
      }
      rl.close();
      await disconnectDB();
      return;
    }

    await User.create({
      email,
      password,
      name: name.trim(),
      is_admin: true,
      role: "admin",
    });

    console.log("\n✅ Admin account created successfully!");
    console.log(`📧 Email: ${email}`);
    console.log(`👤 Name: ${name.trim()}`);
    console.log("\n💡 You can now login with these credentials!\n");

    rl.close();
    await disconnectDB();
    console.log("✅ Database disconnected\n");
  } catch (error) {
    console.error("\n❌ Error:", error.message, "\n");
    rl.close();
    process.exit(1);
  }
};

seedAdmin();
