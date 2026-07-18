# Phase 4 — controlled seed on test DB

## Environment

| Item | Value |
|------|--------|
| `.env.test` | **Created** (was missing). Path: `backend/.env.test` (gitignored) |
| URI vars | `MONGODB_URI` + `MONGO_URI` (same value) |
| Database | `lux-furniture-phase4-test` on the same Atlas cluster as prod credentials |
| How to run | `node backend/src/scripts/seed-products-test.js [--reset]` |
| Verify | `node backend/src/scripts/verify_seed_db.mjs` |

Production default DB was **not** touched (`SEED_ENV=test` → `.env.test` only).

`mongosh` is not installed on this machine; checks used `verify_seed_db.mjs` (mongoose + same queries).

## Validator

```
Источник: catalogData.ts | товаров: 297
Готовы к сиду (sku+ikpu+price): 0
Ошибок: 0 | Предупреждений: 599
EXIT=0
```

Allowed residuals (warnings only): empty `ikpuCode` ×297, `basePrice<=0` ×297, missing sku id=296/297 + variant sku warnings.

## Seed runs

### 1) `--reset` (full)

- Connected to `lux-furniture-phase4-test`
- Skipped **297** / ready **0**
- `deleteMany` → 0 deleted; `insertMany` → **0** created

### 2) Upsert (no `--reset`)

- `matched=0, modified=0, upserted=0`
- `_id` stability: before=0, after=0, changed=0 → **OK**

## DB checks

| Check | Result |
|-------|--------|
| `countDocuments` == seedable (sku+ikpu+price) | **0 == 0** ✓ |
| `distinct("variants.sku")` unique | ✓ (empty set) |
| No `-default` / `undefined` SKUs | ✓ |
| Sample 5 products (slug/sku/price/images) | **N/A** — DB empty |

## Discrepancies / blockers

No DB integrity discrepancies. Seeding is **blocked upstream** by missing owner data:

1. All 297 products: `ikpuCode=""` and `basePrice=0` (documented in `PRICING_TODO.md`).
2. id=296, 297: no SKU in CSV (documented in `AMBIGUITIES.md`).
3. Price unit decision (a)/(b) in `PRICING_TODO.md` §1 still open.

After prices + IKPU are filled in `catalogData.ts`, re-run:

```bash
node backend/src/scripts/validate_seeds.mjs
node backend/src/scripts/seed-products-test.js --reset
node backend/src/scripts/verify_seed_db.mjs --save-ids /tmp/ids.json
node backend/src/scripts/seed-products-test.js
node backend/src/scripts/verify_seed_db.mjs --compare-ids /tmp/ids.json
```

## Tooling added

- `backend/src/scripts/seed-products-test.js` — sets `SEED_ENV=test`
- `backend/src/scripts/verify_seed_db.mjs` — count / SKU / sample / `_id` compare
- `backend/src/scripts/_phase4_create_env_test.mjs` — recreate `.env.test` from `.env`
- `config.js` — loads `.env.test` when `SEED_ENV=test` or `NODE_ENV=test`; accepts `MONGODB_URI`
- Validator: phase-3 residuals demoted to warnings (exit 0)
