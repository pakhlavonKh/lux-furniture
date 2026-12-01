# Manaku — интернет-магазин мебели

Витрина (React + Vite, SPA) и API (Node.js + Express + MongoDB) магазина корпусной и офисной мебели.

```
src/                    фронтенд (витрина, кабинет, админка)
  data/catalogStructure.ts   категории, подкатегории, серии
  data/catalogData.ts        товары каталога — источник для сида
  locales/{ru,uz,en}.json    переводы (имена товаров тоже здесь)
backend/                API: товары, заказы, пользователи, скидки, новости, Telegram
```

## Как устроен каталог

1. Товары описаны в `src/data/catalogData.ts` (+ названия в `src/locales/*.json`).
2. `npm run seed:products --prefix backend` загружает их в MongoDB. Повторный запуск безопасен:
   добавляются только новые товары; цены, ИКПУ, остатки и фото, заданные в админке, не перезаписываются.
   `seed:products:sync` дополнительно обновляет названия, категории и варианты из каталога.
3. Витрина читает товары из API (`/api/products`). Если API недоступен, витрина показывает встроенную
   копию каталога в режиме «только просмотр» (без корзины) — сайт не бывает пустым.
4. Товар без цены (`basePrice = 0`) показывается как **«Цена по запросу»**: кнопка «Узнать цену» ведёт в форму
   контактов с заполненным текстом, заказать онлайн его нельзя.

## Что должен заполнить владелец

| Что | Где | Статус |
|---|---|---|
| Цены и ИКПУ всех 297 товаров | админка → Товары, или `catalogData.ts` + `seed:products:sync` | не заполнено, см. `PRICING_TODO.md` |
| Фото товаров | админка → Товары → загрузка фото | у товаров каталога фото нет; есть только обложки 6 серий |
| Переводы названий товаров на uz/en | `src/locales/uz.json`, `en.json` | сейчас там русский текст, см. `LOCALES_TODO.md` |
| Онлайн-оплата (Payme/Click/Uzum) | `backend/src/payments` | выключена, см. ниже |

## Заказы и оплата

Оформление заказа требует входа и заполненных телефона и адреса. Корзина хранится в браузере, при оформлении
позиции отправляются на сервер, который сам берёт цены и скидки из базы. Заказ приходит в Telegram-группу,
менеджер связывается с клиентом и подтверждает оплату и доставку.

Онлайн-оплата **выключена**: шаблоны в `backend/src/payments/templates` не соответствуют протоколам
Payme/Click/Uzum и не проверены на их песочницах. Чтобы включить провайдера, нужно реализовать его протокол,
задать ключи и добавить его в `PAYMENTS_ENABLED`. Кнопка оплаты появится в чекауте автоматически
(`GET /api/payments/methods`).

## Локальный запуск

Нужны Node.js 20+ и MongoDB **в режиме replica set** (чекаут использует транзакции): MongoDB Atlas или

```bash
docker run -d --name lux-mongo -p 27017:27017 mongo:7 --replSet rs0
```

```bash
docker exec lux-mongo mongosh --quiet --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
```

Настройки: скопируйте `backend/.env.example` в `backend/.env` (для локальной базы
`MONGO_URI=mongodb://127.0.0.1:27017/lux?replicaSet=rs0`, `NODE_ENV=development`, любой `JWT_SECRET`).

```bash
npm ci && npm ci --prefix backend
```

```bash
npm run seed:products --prefix backend
```

```bash
npm run seed:admin --prefix backend
```

Запустите в двух отдельных терминалах:

```bash
# Терминал 1 — backend API (порт 5001)
npm run dev:api

# Терминал 2 — frontend Vite (порт 8080)
npm run dev
```

Сайт: http://localhost:8080, API: http://localhost:5001 (Vite проксирует `/api` и `/uploads`).
Dev-сервер слушает все интерфейсы, поэтому сайт можно открыть с телефона в той же Wi‑Fi сети: `http://<IP компьютера>:8080`.

## Проверки

```bash
npm test && npm run lint && npm run build
```

```bash
npm test --prefix backend && npm run lint --prefix backend
```

## Деплой

**API** — любой хостинг Node.js (Render, Railway, VPS…): `npm ci && npm start` в папке `backend`, переменные из
`backend/.env.example`. Обязательно: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGINS=<адрес сайта>`.
После первого деплоя: `npm run seed:products` и `npm run seed:admin`. Если фото товаров лежат в `src/assets`
и указаны в `catalogData.ts`, перед сидом выполните `npm run copy-assets` (файлы попадут в `backend/uploads`).

**Сайт** — Netlify (`netlify.toml` уже настроен). В настройках Netlify задайте:

- `VITE_API_URL` — публичный адрес API, например `https://api.example.uz`. **Не** `localhost`: телефон до него не достучится;
- `VITE_SITE_URL` — адрес сайта (для canonical и превью ссылок).

Вместо `VITE_API_URL` можно проксировать `/api/*` через Netlify — пример закомментирован в `netlify.toml`.

**Telegram:** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_GROUP_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET`, затем в админке
«настроить вебхук». Команды бота (`/users`, `/orders`) работают только в админских чатах.

Файл `.env` в корне репозитория закоммичен по ошибке (он в `.gitignore`). Значение `VITE_API_URL` должно
задаваться в настройках Netlify; после этого `.env` лучше удалить из git (`git rm --cached .env`).
