# Manaku API

Node.js 20+, Express, MongoDB (Mongoose). Настройки — `backend/.env`, пример в `.env.example`.
Общая инструкция по запуску и деплою — в корневом `README.md`.

## Скрипты

| Команда | Что делает |
|---|---|
| `npm start` / `npm run dev` | запуск API (порт `PORT`, по умолчанию 5001) |
| `npm test` | юнит-тесты (`node --test`) |
| `npm run seed:products` | загрузить каталог из `src/data/catalogData.ts`; повторный запуск не трогает правки из админки |
| `npm run seed:products:sync` | то же + обновить названия/категории/варианты существующих товаров |
| `npm run seed:products:test` | сид в тестовую базу (`backend/.env.test`) |
| `npm run validate:seeds` | проверить каталог (SKU, slug, подкатегории) без записи в базу |
| `npm run seed:admin` | создать администратора (интерактивно) |
| `npm run copy-assets` | скопировать картинки из `src/assets` в `backend/uploads` |

## Основные эндпоинты

| Метод и путь | Доступ | Назначение |
|---|---|---|
| `GET /health` | все | проверка, что API жив |
| `GET /api/products`, `/api/products/slug/:slug` | все | активные товары (админ видит и скрытые) |
| `POST/PUT/DELETE /api/products…` | админ | управление товарами |
| `GET /api/discounts?active=true` | все | скидки, действующие сейчас |
| `GET /api/news?active=true` | все | новости |
| `POST /api/auth/register`, `/api/auth/login` | все | регистрация/вход (JWT) |
| `GET/PUT /api/users/me` | пользователь | профиль: имя, телефон, адрес |
| `POST /api/checkout` | пользователь | оформить заказ: `{ items: [{ productId, variantSku, quantity }], paymentMethod: "manual", comment }` |
| `GET /api/orders/my`, `/api/orders/:id` | пользователь | свои заказы |
| `GET /api/orders` | админ | все заказы |
| `GET /api/payments/methods` | все | включённые онлайн-оплаты (сейчас пусто) |
| `POST /api/upload` | админ | загрузка фото (JPEG/PNG/WebP/GIF/AVIF, до 10 МБ) |
| `POST /api/telegram/contact` | все | форма контактов → Telegram |
| `POST /api/telegram/webhook` | Telegram | команды бота; только админские чаты + секрет |

## Правила, на которые опирается код

- Цены, скидки и наличие считаются только на сервере (`services/checkout.service.js`), клиентским суммам не доверяем.
- Товар с ценой 0 — «цена по запросу»: виден в каталоге, заказать нельзя. Для онлайн-оплаты у товара обязателен ИКПУ.
- Сумма онлайн-платежа берётся из заказа в базе; колбэки провайдеров отклоняются, пока провайдер не включён и не настроен.
- Ошибки 5xx в production отдаются без внутренних деталей; ожидаемые ошибки — через `HttpError` с кодом (`PRICE_ON_REQUEST`, `OUT_OF_STOCK`…), фронт переводит их по коду.
