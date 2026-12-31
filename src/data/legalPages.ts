// src/data/legalPages.ts — texts of the privacy policy and of the terms, in three languages. Their
// titles are in the locales (legal.*): those are needed before the page itself is loaded.
import { SHOP_EMAIL, SHOP_PHONE_LABEL } from "@/lib/site";

export type LegalDoc = "privacy" | "terms";

export const LEGAL_SECTIONS = {
  privacy: {
    ru: [
      {
        h: "1. Какие данные мы собираем",
        p: "При оформлении заказа, регистрации или отправке заявки через форму обратной связи мы можем запрашивать имя, номер телефона, адрес электронной почты, адрес доставки и комментарий к заказу.",
      },
      {
        h: "2. Цели обработки данных",
        p: "Данные используются исключительно для подтверждения и доставки заказов, связи с клиентом по телефону или мессенджерам, выставления счетов и улучшения качества сервиса.",
      },
      {
        h: "3. Хранение и защита",
        p: "Мы применяем технические и организационные меры защиты данных: шифрование соединений (HTTPS), хеширование паролей и ограниченный доступ к базе заказов. Данные не передаются третьим лицам, за исключением служб доставки и платёжных провайдеров при оплате заказа.",
      },
      {
        h: "4. Локальное хранилище браузера",
        p: "Для работы корзины, сохранения выбранного языка и сессии авторизации сайт использует localStorage вашего браузера.",
      },
      {
        h: "5. Контакты по вопросам данных",
        p: `Вы можете запросить обновление или удаление своих данных, написав на ${SHOP_EMAIL} или позвонив по номеру ${SHOP_PHONE_LABEL}.`,
      },
    ],
    uz: [
      {
        h: "1. Qanday ma'lumotlarni yig'amiz",
        p: "Buyurtma berish, ro'yxatdan o'tish yoki aloqa shakli orqali murojaat qilganda ism, telefon raqami, elektron pochta, yetkazib berish manzili va izohlarni so'rashimiz mumkin.",
      },
      {
        h: "2. Ma'lumotlardan foydalanish maqsadi",
        p: "Ma'lumotlar faqat buyurtmalarni tasdiqlash, yetkazib berish, mijoz bilan bog'lanish va xizmat sifatini yaxshilash uchun ishlatiladi.",
      },
      {
        h: "3. Saqlash va himoya",
        p: "Ma'lumotlarni himoya qilish uchun HTTPS shifrlash, parollarni xeshlash va kirishni cheklash choralaridan foydalanamiz. Ma'lumotlar uchinchi shaxslarga berilmaydi (yetkazib berish va to'lov tizimlari bundan mustasno).",
      },
      {
        h: "4. Brauzer xotirasi",
        p: "Savat, tanlangan til va avtorizatsiya sessiyasini saqlash uchun sayt brauzeringizdagi localStorage dan foydalanadi.",
      },
      {
        h: "5. Bog'lanish",
        p: `Ma'lumotlaringizni yangilash yoki o'chirish uchun ${SHOP_EMAIL} elektron pochtasiga yozing yoki ${SHOP_PHONE_LABEL} raqamiga qo'ng'iroq qiling.`,
      },
    ],
    en: [
      {
        h: "1. Information We Collect",
        p: "When placing an order, creating an account, or submitting an inquiry, we may collect your name, phone number, email address, delivery address, and order notes.",
      },
      {
        h: "2. How We Use Information",
        p: "Your information is used strictly to confirm and fulfill orders, contact you regarding delivery, provide customer support, and improve our service.",
      },
      {
        h: "3. Data Protection",
        p: "We protect your data using HTTPS transport encryption, hashed passwords, and restricted administrative access. We do not sell or share personal data with third parties except as needed for delivery or payment processing.",
      },
      {
        h: "4. Browser Storage",
        p: "We use browser localStorage to keep your shopping cart, preferred language, and sign-in session.",
      },
      {
        h: "5. Contact",
        p: `To request data updates or deletion, contact us at ${SHOP_EMAIL} or ${SHOP_PHONE_LABEL}.`,
      },
    ],
  },
  terms: {
    ru: [
      {
        h: "1. Общие положения",
        p: "Оформляя заказ на сайте manaku.uz, покупатель подтверждает согласие с настоящими условиями.",
      },
      {
        h: "2. Цены и наличие",
        p: "Цены указываются в узбекских сумах (UZS). Для позиций со статусом «Цена по запросу» итоговая стоимость согласовывается с менеджером индивидуально.",
      },
      {
        h: "3. Подтверждение и доставка",
        p: "После оформления заказа менеджер связывается по указанному номеру телефона для подтверждения деталей, сроков производства и доставки.",
      },
      {
        h: "4. Гарантия",
        p: "На продукцию Manaku распространяется гарантия производителя в соответствии с условиями, указанными в разделе «Доставка и гарантия».",
      },
    ],
    uz: [
      {
        h: "1. Umumiy qoidalar",
        p: "manaku.uz saytida buyurtma berish orqali xaridor ushbu shartlarga roziligini tasdiqlaydi.",
      },
      {
        h: "2. Narxlar va mavjudlik",
        p: "Narxlar o'zbek so'mida (UZS) ko'rsatiladi. «Narxi so'rov bo'yicha» maqomidagi mahsulotlar uchun yakuniy narx menejer bilan kelishiladi.",
      },
      {
        h: "3. Tasdiqlash va yetkazib berish",
        p: "Buyurtma rasmiylashtirilgandan so'ng menejer tafsilotlar va yetkazib berish muddatini tasdiqlash uchun ko'rsatilgan telefon raqamiga qo'ng'iroq qiladi.",
      },
      {
        h: "4. Kafolat",
        p: "Manaku mahsulotlariga «Yetkazib berish va kafolat» bo'limida ko'rsatilgan shartlar asosida ishlab chiqaruvchi kafolati beriladi.",
      },
    ],
    en: [
      {
        h: "1. General",
        p: "By placing an order on manaku.uz, you agree to these terms of service.",
      },
      {
        h: "2. Pricing & Availability",
        p: "Prices are listed in Uzbekistani Som (UZS). For items marked 'Price on request', final pricing is confirmed individually by our sales team.",
      },
      {
        h: "3. Confirmation & Delivery",
        p: "After an order is placed, our manager contacts you by phone to confirm order details, production lead times, and delivery.",
      },
      {
        h: "4. Warranty",
        p: "Manaku products include manufacturer warranty coverage as described on the Delivery & Warranty page.",
      },
    ],
  },
} as const;
