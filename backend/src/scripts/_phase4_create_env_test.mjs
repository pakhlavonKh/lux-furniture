/**
 * Creates backend/.env.test from backend/.env with an isolated DB name.
 * Does not print secrets.
 */
import { readFileSync, writeFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = join(__dirname, "../../.env");
const testPath = join(__dirname, "../../.env.test");
const DB_NAME = "lux-furniture-phase4-test";

if (!existsSync(envPath)) {
  console.error("✗ backend/.env not found — cannot create .env.test");
  process.exit(1);
}

const text = readFileSync(envPath, "utf8");
const m = text.match(/^MONGO_URI=(.+)$/m);
if (!m) {
  console.error("✗ MONGO_URI not found in backend/.env");
  process.exit(1);
}

let uri = m[1].trim();
const q = uri.indexOf("?");
const base = q >= 0 ? uri.slice(0, q) : uri;
const query = q >= 0 ? uri.slice(q) : "";
const hostAndPath = base.includes("@") ? base.split("@")[1] : base;
const slashIdx = hostAndPath.indexOf("/");
let newBase;
if (slashIdx < 0 || hostAndPath.slice(slashIdx + 1) === "") {
  // no db name (or trailing slash only)
  newBase = base.replace(/\/?$/, "/") + DB_NAME;
} else {
  // replace existing db name
  const prefix = base.slice(0, base.lastIndexOf("/") + 1);
  newBase = prefix + DB_NAME;
}
uri = newBase + query;

const outLines = [];
let wroteMongo = false;
for (const line of text.split(/\r?\n/)) {
  if (line.startsWith("MONGO_URI=")) {
    outLines.push("# PHASE-4 test database — isolated from prod default DB");
    outLines.push("# Created because .env.test was missing (do not commit).");
    outLines.push("MONGODB_URI=" + uri);
    outLines.push("MONGO_URI=" + uri);
    wroteMongo = true;
  } else {
    outLines.push(line);
  }
}
if (!wroteMongo) {
  console.error("✗ failed to rewrite MONGO_URI");
  process.exit(1);
}

writeFileSync(testPath, outLines.join("\n") + (text.endsWith("\n") ? "" : "\n"));

const masked = uri.replace(/\/\/([^:]+):([^@]+)@/, (_, u) => `//${u}:***@`);
console.log("✓ Wrote backend/.env.test");
console.log("  masked URI:", masked);
console.log("  db name:", DB_NAME);
