# PRICING_TODO — фаза 3 (аудит ИКПУ / цен / packageCode)

> **Обновление 2026-12 (аудит):** сид больше не блокируется пустыми ценами/ИКПУ. Все 297 товаров
> импортируются; товар с `basePrice = 0` показывается на сайте как «Цена по запросу» и не может быть
> заказан, а без ИКПУ товар нельзя оплатить онлайн (проверка в `backend/src/services/checkout.service.js`).
> Цены и ИКПУ можно заполнять в админке — повторный сид их не затирает. Решение §1 (единицы цен) по-прежнему
> за владельцем: в базе и на сайте цена хранится в полных сумах.


Источник истины: `src/data/catalogData.ts` (297 товаров).  
Значения ИКПУ и цен **не придумывались**. Правки в каталог в этой фазе: только механическая уникализация `packageCode` (см. §4) — в текущем SoT нечего суффиксировать.

Валидатор после фазы 2 / после фазы 3: **596 ошибок**, **3 предупреждения** (допустимый остаток: пустые `ikpuCode`, `basePrice<=0`, sku у id=296/297).

**Phase 4:** эти остатки переведены в **предупреждения** (`validate_seeds.mjs` exit 0). Сид на тест-БД пропускает все 297 товаров (нет ikpu/price) — см. `PHASE4_SEED_REPORT.md`.

---

## 1. Решение владельца: единицы цен (критично)

### Факт

| Слой | Поведение |
|------|-----------|
| Старый сид (до `0153d9c` / phase-1) | `basePrice: catalogProduct.basePrice * 1000` (комментарий: «Convert from displayed format to cents» — фактически ×1000 в UZS) |
| Текущий `seed-products-script.js` | `basePrice` пишется **как есть**, без множителя |
| Фронт `Product.tsx` | `{price.toLocaleString()} UZS` — без ×1000 |
| Legacy-значения (удалённый `seed-products.js`, `catalogDataOld.ts`) | типичные `2450`, `3450`, `5850` … |

Если вернуть legacy-цены «как в таблице» (например `2450`) без множителя, UI покажет **«2 450 UZS»** — ошибка примерно на **3 порядка** относительно реальных сумм в сумах.

### Выбор (нужно одно)

| Вариант | Суть | Кто меняет |
|---------|------|------------|
| **(а)** | Хранить полные UZS в `catalogData.ts` (`2450` → `2450000`) | данные в каталоге |
| **(б)** | Вернуть множитель `* 1000` в `seed-products-script.js` (и убедиться, что API/фронт читают уже умноженное) | сид |

**Статус:** не выбрано. Цены в SoT **не менялись**.

---

## 2. Текущий SoT (`catalogData.ts`) — сводка

| Поле | Состояние | Кол-во |
|------|-----------|--------|
| `ikpuCode` пустой `""` | все товары | **297 / 297** |
| `basePrice` = `0` (или отсутствует / ≤0) | все товары | **297 / 297** |
| `basePrice` = `5850` | — | **0** |
| `packageCode` пустой `""` | все товары | **297 / 297** |
| Непустые дубли `packageCode` | — | **0 групп** |

Сид при пустом `packageCode` подставит `PKG-DEFAULT` → все 297 столкнутся в один код упаковки, пока владелец не задаст реальные значения.

Комментарии в каталоге: `// TODO: price not present in source spreadsheet` — цены/ИКПУ из spreadsheet не перенесены.

### Пустые ИКПУ / нулевые цены (все id)

`1`–`297` включительно. Отдельно без SKU (фаза 2): `296`, `297`.

---

## 3. Legacy-референс (не копировать слепо в SoT)

Удалённый в phase-1 `backend/src/data/seed-products.js` (114 позиций) и `src/data/catalogDataOld.ts` содержат старые ИКПУ/цены/`packageCode`.  
**Важно:** совпадение `nameKey` (`products.catalog.items.{id}.name`) у текущего и legacy **не означает тот же товар** (каталог пересобран: id=1 сейчас UECLID, в legacy был `art_0`). Перенос по `nameKey`/id **запрещён без ручной сверки владельцем**.

Ниже — аудит legacy, чтобы не повторить копипаст при заполнении SoT.

### 3.1. Скопипащенный ИКПУ `507144100000083` (30 позиций)

Один код на столы/шкафы разных серий (Vesta, Goliath, Altagama, Negoziatore, Alto) — почти наверняка копипаст.

| legacy id | slug | subcategoryId | basePrice | packageCode |
|-----------|------|---------------|-----------|-------------|
| 85 | alto_17 | bookcases | 5850 | PKG-MET-015 |
| 86 | vesta_1 | office-desks | 5850 | PKG-MET-016 |
| 87 | vesta_2 | office-desks | 5850 | PKG-MET-017 |
| 88 | vesta_3 | office-desks | 5850 | PKG-MET-018 |
| 89 | vesta_4 | office-desks | 5850 | PKG-MET-019 |
| 90 | vesta_5 | office-desks | 5850 | PKG-MET-020 |
| 91 | goliath_1 | office-desks | 5850 | PKG-MET-020 |
| 92 | goliath_2 | office-desks | 5850 | PKG-MET-022 |
| 93 | goliath_3 | office-desks | 5850 | PKG-MET-023 |
| 94 | goliath_4 | bookcases | 5850 | PKG-MET-024 |
| 95 | altagama_1 | office-desks | 5850 | PKG-MET-025 |
| 96 | altagama_2 | office-desks | 5850 | PKG-MET-026 |
| 97 | altagama_3 | office-desks | 5850 | PKG-MET-027 |
| 98 | altagama_4 | office-desks | 5850 | PKG-MET-028 |
| 99 | altagama_5 | office-desks | 5850 | PKG-MET-029 |
| 100 | altagama_6 | office-desks | 5850 | PKG-MET-030 |
| 101 | altagama_7 | office-desks | 5850 | PKG-MET-031 |
| 102 | altagama_8 | office-desks | 5850 | PKG-MET-032 |
| 103 | altagama_9 | office-desks | 5850 | PKG-MET-033 |
| 104 | negoziatore_1 | office-desks | 5850 | PKG-MET-034 |
| 105 | negoziatore_2 | office-desks | 5850 | PKG-MET-035 |
| 106 | negoziatore_3 | office-desks | 5850 | PKG-MET-036 |
| 107 | negoziatore_4 | office-desks | 5850 | PKG-MET-037 |
| 108 | negoziatore_5 | office-desks | 5850 | PKG-MET-038 |
| 109 | negoziatore_6 | office-desks | 5850 | PKG-MET-039 |
| 110 | negoziatore_7 | office-desks | 5850 | PKG-MET-040 |
| 111 | negoziatore_8 | office-desks | 5850 | PKG-MET-041 |
| 112 | negoziatore_9 | office-desks | 5850 | PKG-MET-042 |
| 113 | negoziatore_10 | office-desks | 5850 | PKG-MET-043 |
| 114 | negoziatore_11 | office-desks | 5850 | PKG-MET-044 |

### 3.2. Другие ИКПУ, общие у разных типов (legacy)

| ikpuCode | N | subcategoryId | legacy id:slug |
|----------|---|---------------|----------------|
| 507144100000017 | 4 | filling-cabinets, office-desks | 16:art_16; 20:drive_0; 21:drive_1; 22:drive_20 |
| 507144100000004 | 2 | office-desks, filling-cabinets | 2:art_1; 4:Art_3 |
| 507144100000019 | 2 | office-desks, filling-cabinets | 18:art_19; 24:drive_2 |
| 507144100000018 | 2 | office-desks (разные товары) | 17:art_17; 23:drive_1 |
| 507144100000020 | 2 | office-desks (разные товары) | 19:art_25; 25:drive_3 |

### 3.3. Пустой ИКПУ в legacy

| legacy id | slug | Примечание |
|-----------|------|------------|
| 3 | art_2 | `ikpuCode` отсутствовал/пуст |

### 3.4. Все `basePrice = 5850` в legacy (31 позиция)

Заглушка-цена. Совпадает с блоком `…083` (30 шт.) плюс:

| legacy id | slug | ikpuCode | packageCode |
|-----------|------|----------|-------------|
| 42 | genesis_5 | 507144100000037 | PKG-GEN-005 |
| 85–114 | см. §3.1 | 507144100000083 | см. §3.1 |

В текущем SoT заглушки `5850` **нет** (везде `0`).

### 3.5. Дубли `packageCode` в legacy (до суффиксов)

| packageCode | N | legacy id:slug |
|-------------|---|----------------|
| PKG-DRIVE-000 | 3 | 20:drive_0; 21:drive_1; 22:drive_20 |
| PKG-MET-020 | 2 | 90:vesta_5; 91:goliath_1 |

---

## 4. packageCode — действие фазы 3

### Правило

Дубли непустых кодов делать уникальными суффиксами `-A`, `-B`, … (первый экземпляр без суффикса). Новые коды **не выдумывать**.

### Результат в SoT

| Проверка | Результат |
|----------|-----------|
| Непустые дубли `packageCode` в `catalogData.ts` | **0** |
| Применено суффиксов `-A`/`-B` | **0** (нечего править) |
| Пустые `packageCode` | **297** — оставлены пустыми (заполнение = решение владельца; иначе это выдуманные PKG-*) |

### Если при заполнении вернут legacy-коды

Сразу применить механику:

| Было | Станет |
|------|--------|
| PKG-DRIVE-000 (id legacy 20, 21, 22) | `PKG-DRIVE-000`, `PKG-DRIVE-000-A`, `PKG-DRIVE-000-B` |
| PKG-MET-020 (id legacy 90, 91) | `PKG-MET-020`, `PKG-MET-020-A` |

---

## 5. Чеклист владельца (после выбора единиц)

1. Выбрать **(а)** или **(б)** в §1.
2. Заполнить `basePrice` / `ikpuCode` в `catalogData.ts` из первичных документов (не из копипаста `…083` / `5850`).
3. Заполнить уникальные `packageCode` (или восстановить legacy + суффиксы из §4).
4. `node backend/src/scripts/validate_seeds.mjs` — ошибки ikpu/price должны уйти; предупреждения `basePrice < 100000` — сигнал проверить единицы.
5. Прогнать сид и визуально проверить карточку товара (нет ли «2 450 UZS»).

---

## 6. Связь с AMBIGUITIES.md

Сомнения по конкретным SKU/размерам — в `AMBIGUITIES.md` (фаза 2).  
Цены / ИКПУ / единицы / packageCode — **только здесь**, без угадывания значений в каталоге.
