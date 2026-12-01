// backend/src/scripts/delete_products.js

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
import Product from "../models/product.model.js";

// Check if force/yes flag is present
const force = process.argv.includes("--yes") || process.argv.includes("-y") || process.argv.includes("--force");

const deleteProducts = async () => {
  let rl;
  try {
    console.log("\n⚠️  WARNING: This will delete ALL products from the database!\n");

    await connectDB();
    console.log("✅ Connected to PostgreSQL\n");

    const productCount = await Product.countDocuments({});

    if (productCount === 0) {
      console.log("ℹ️  No products found in the database.\n");
      await disconnectDB();
      return;
    }

    console.log(`Found ${productCount} product(s) in the database.\n`);

    if (!force) {
      rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      const confirm = await new Promise((resolve) => {
        rl.question("Are you sure you want to delete all products? (yes/no): ", (answer) => {
          resolve(answer.trim().toLowerCase());
        });
      });

      rl.close();

      if (confirm !== "yes") {
        console.log("\n❌ Cancelled.\n");
        await disconnectDB();
        return;
      }
    } else {
      console.log("Skipping confirmation due to force flag.\n");
    }

    const result = await Product.deleteMany({});
    const deletedCount = result.count ?? result.deletedCount ?? 0;

    console.log(`\n✅ Deleted ${deletedCount} product(s)!\n`);

    await disconnectDB();
    console.log("✅ Database disconnected\n");
  } catch (error) {
    console.error("\n❌ Error:", error.message, "\n");
    if (rl) rl.close();
    try {
      await disconnectDB();
    } catch {
      // already disconnected
    }
    process.exit(1);
  }
};

deleteProducts();
