# AMBIGUITIES

Неоднозначности и отложенные решения по каталогу. Не угадывать — фиксировать здесь.

## Phase 0

### id=35 / image `Drive  Design_0011` (двойной пробел)

В текущем `src/data/catalogData.ts` у `id=35` (`stol-zhurnalnyy-alto-35`) массив `images` пуст — ссылки на `Drive  Design_0011` нет.

В устаревших источниках (`catalogDataOld.ts`, `seed-products.js`) у старого `id=35` было `images: ["Drive  Design_0011"]`.

Проверка файлов:
- Есть: `src/assets/drive/Drive  Design_0011.webp` (имя с двойным пробелом совпадает с basename).
- Также есть: `src/assets/drive/Drive  Design_0010.webp`, рядом варианты без двойного пробела (`Drive Design-14.webp` и т.п.).

**Решение phase-0:** значение в текущем `catalogData.ts` не меняли (поля нет). Если позже вернут картинку для Drive-товара — basename с двойным пробелом валиден относительно файла на диске.

### id=94 / variant `94-1` / обратная кавычка в `image`

В текущем `catalogData.ts` у варианта `94-1` поля `image` нет (мусорного `` ` `` нет).

Баг с `` Gemini_Generated_Image_5bmt365bmt365bmt` `` живёт только в `backend/src/data/seed-products.js` (фаза 1 — удаление файла).

### Дубль slug `drive_1` / uppercase slug (`Art_3`)

В текущем `catalogData.ts` дублей slug (case-insensitive) нет; все product slug уже в нижнем регистре. Правки `drive_1` → `drive_1b` и lowercasing не требовались.

Захардкоженных ссылок на `drive_1` в роутах/страницах фронта не найдено (только устаревший `catalogDataOld.ts`).
