/**
 * Launcher: seed against backend/.env.test (SEED_ENV=test).
 * Usage:
 *   node backend/src/scripts/seed-products-test.js [--reset]
 *   npm run seed:products:test -- --reset
 */
process.env.SEED_ENV = "test";
await import("./seed-products-script.js");
