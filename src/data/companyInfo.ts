// src/data/companyInfo.ts
// Structured frontend data: workshops, objects and principles of work (from the shop's printed
// catalogue), delivery geography, payment methods, confirmed showrooms and questions about products.
// Uzbek and English texts taken from the catalogue are draft translations, see LOCALES_TODO.md.

import type { LocalizedString } from "@/lib/api";

export interface CompanyItem {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
}

export interface DeliveryRegion {
  id: string;
  name: LocalizedString;
  type: "city" | "republic" | "region";
}

export interface PaymentOption {
  id: "payme" | "bank_transfer" | "cash";
  title: LocalizedString;
  description: LocalizedString;
}

export interface ShowroomLocation {
  id: string;
  city: LocalizedString;
  role: LocalizedString;
  address: LocalizedString;
  hours: LocalizedString;
  phone: string;
  phoneLabel: string;
  isMockAddress: boolean;
}

export interface ProductQaItem {
  id: string;
  question: LocalizedString;
  answer: LocalizedString;
  topic: LocalizedString;
}

/** One term for the whole site. The printed catalogue says 12 months: the shop has to choose, see
 *  AMBIGUITIES.md. */
export const WARRANTY_MONTHS = 36;

/** The four workshops and what each of them has. */
export const WORKSHOPS: CompanyItem[] = [
  {
    id: "metal",
    title: { ru: "Металлообработка", uz: "Metallga ishlov berish", en: "Metalworking" },
    description: {
      ru: "Автоматизированные линии обработки металла и роботизированная сварка.",
      uz: "Metallga ishlov berishning avtomatlashtirilgan liniyalari va robotlashtirilgan payvandlash.",
      en: "Automated metal-processing lines and robotic welding.",
    },
  },
  {
    id: "case",
    title: { ru: "Корпусное производство", uz: "Korpus ishlab chiqarish", en: "Case furniture" },
    description: {
      ru: "Раскроечные и кромкооблицовочные комплексы, ЧПУ-обработка корпусных материалов. Кромка ПВХ 0,4, 1 и 2 мм.",
      uz: "Kesish va qirralash komplekslari, korpus materiallariga ChPU dastgohlarida ishlov berish. PVX qirra 0,4, 1 va 2 mm.",
      en: "Panel-cutting and edge-banding complexes, CNC processing of board. PVC edging of 0.4, 1 and 2 mm.",
    },
  },
  {
    id: "paint",
    title: { ru: "Окраска", uz: "Bo'yash", en: "Painting" },
    description: {
      ru: "Порошковая окраска, линейная покраска деталей и сушка в камерах с контролируемой температурой.",
      uz: "Kukunli bo'yash, detallarni chiziqli bo'yash va harorati nazorat qilinadigan kameralarda quritish.",
      en: "Powder coating, linear painting of parts and drying in temperature-controlled chambers.",
    },
  },
  {
    id: "assembly",
    title: {
      ru: "Сборка и складская логистика",
      uz: "Yig'ish va ombor logistikasi",
      en: "Assembly and warehouse logistics",
    },
    description: {
      ru: "Поточная организация работы: меньше ручных ошибок, одинаковое качество в каждой партии.",
      uz: "Ishning oqimli tashkil etilishi: qo'l xatolari kamroq, har bir partiyada bir xil sifat.",
      en: "Line organisation of work: fewer manual errors, the same quality in every batch.",
    },
  },
];

/** Places the shop makes furniture for. */
export const OBJECTS: LocalizedString[] = [
  { ru: "Офисные пространства", uz: "Ofis makonlari", en: "Office spaces" },
  { ru: "Коммерческие объекты", uz: "Tijorat obyektlari", en: "Commercial premises" },
  { ru: "Девелоперские проекты", uz: "Development loyihalari", en: "Property developments" },
  { ru: "Жилые интерьеры", uz: "Turar joy interyerlari", en: "Residential interiors" },
  {
    ru: "Специализированные объекты с повышенной эксплуатационной нагрузкой",
    uz: "Yuqori ekspluatatsiya yuklamasiga ega maxsus obyektlar",
    en: "Special-purpose facilities with heavy use",
  },
];

/** How a project is run. */
export const PRINCIPLES: CompanyItem[] = [
  {
    id: "design",
    title: { ru: "Проектирование под задачу", uz: "Vazifaga mos loyihalash", en: "Design for the task" },
    description: {
      ru: "Анализируем потребности и характеристики.",
      uz: "Ehtiyoj va xususiyatlarni tahlil qilamiz.",
      en: "We analyse needs and characteristics.",
    },
  },
  {
    id: "specification",
    title: { ru: "Фиксированная спецификация", uz: "Qayd etilgan spetsifikatsiya", en: "Fixed specification" },
    description: {
      ru: "Чётко договариваемся, фиксируем все критерии и передаём на производство.",
      uz: "Aniq kelishamiz, barcha mezonlarni qayd etamiz va ishlab chiqarishga topshiramiz.",
      en: "We agree clearly, record every criterion and hand it over to production.",
    },
  },
  {
    id: "deadlines",
    title: { ru: "Контроль сроков", uz: "Muddatlar nazorati", en: "Deadline control" },
    description: {
      ru: "Фиксируем этапы реализации и сроки.",
      uz: "Amalga oshirish bosqichlari va muddatlarini qayd etamiz.",
      en: "Stages and dates are fixed.",
    },
  },
  {
    id: "warranty",
    title: { ru: "Гарантия и ответственность", uz: "Kafolat va mas'uliyat", en: "Warranty and responsibility" },
    description: {
      ru: "Прозрачный договор и постпродажная поддержка.",
      uz: "Shaffof shartnoma va sotuvdan keyingi yordam.",
      en: "A transparent contract and after-sales support.",
    },
  },
];

/**
 * Uzbekistan administrative regions: Tashkent city + 12 regions + Republic of Karakalpakstan.
 */
export const UZBEKISTAN_DELIVERY_REGIONS: DeliveryRegion[] = [
  { id: "tashkent-city", type: "city", name: { ru: "г. Ташкент", uz: "Toshkent shahri", en: "Tashkent City" } },
  { id: "tashkent-region", type: "region", name: { ru: "Ташкентская область", uz: "Toshkent viloyati", en: "Tashkent Region" } },
  { id: "samarkand", type: "region", name: { ru: "Самаркандская область", uz: "Samarqand viloyati", en: "Samarkand Region" } },
  { id: "fergana", type: "region", name: { ru: "Ферганская область", uz: "Farg'ona viloyati", en: "Fergana Region" } },
  { id: "andijan", type: "region", name: { ru: "Андижанская область", uz: "Andijon viloyati", en: "Andijan Region" } },
  { id: "namangan", type: "region", name: { ru: "Наманганская область", uz: "Namangan viloyati", en: "Namangan Region" } },
  { id: "bukhara", type: "region", name: { ru: "Бухарская область", uz: "Buxoro viloyati", en: "Bukhara Region" } },
  { id: "navoi", type: "region", name: { ru: "Навоийская область", uz: "Navoiy viloyati", en: "Navoi Region" } },
  { id: "kashkadarya", type: "region", name: { ru: "Кашкадарьинская область", uz: "Qashqadaryo viloyati", en: "Kashkadarya Region" } },
  { id: "surkhandarya", type: "region", name: { ru: "Сурхандарьинская область", uz: "Surxondaryo viloyati", en: "Surkhandarya Region" } },
  { id: "jizzakh", type: "region", name: { ru: "Джизакская область", uz: "Jizzax viloyati", en: "Jizzakh Region" } },
  { id: "syrdarya", type: "region", name: { ru: "Сырдарьинская область", uz: "Sirdaryo viloyati", en: "Syrdarya Region" } },
  { id: "khorezm", type: "region", name: { ru: "Хорезмская область", uz: "Xorazm viloyati", en: "Khorezm Region" } },
  { id: "karakalpakstan", type: "republic", name: { ru: "Республика Каракалпакстан", uz: "Qoraqalpog'iston Respublikasi", en: "Republic of Karakalpakstan" } },
];

/**
 * Payment methods explicitly confirmed by client feedback.
 */
export const SUPPORTED_PAYMENT_METHODS: PaymentOption[] = [
  {
    id: "payme",
    title: { ru: "Payme", uz: "Payme", en: "Payme" },
    description: {
      ru: "Быстрая безналичная оплата через приложение Payme после подтверждения заказа.",
      uz: "Buyurtma tasdiqlangandan so'ng Payme ilovasi orqali tezkor to'lov.",
      en: "Fast digital payment via the Payme app once your order is confirmed.",
    },
  },
  {
    id: "bank_transfer",
    title: { ru: "Банковский перевод", uz: "Bank o'tkazmasi", en: "Bank Transfer" },
    description: {
      ru: "Безналичный расчёт по договору и счёту для юридических лиц и организаций (с НДС).",
      uz: "Yuridik shaxslar va tashkilotlar uchun shartnoma va hisob-faktura asosida to'lov (QQS bilan).",
      en: "Invoice and contract-based bank transfer for corporate clients and organizations (VAT included).",
    },
  },
  {
    id: "cash",
    title: { ru: "Наличные", uz: "Naqd pul", en: "Cash" },
    description: {
      ru: "Оплата наличными при оформлении заказа или получении по договорённости с менеджером.",
      uz: "Menejer bilan kelishilgan holda buyurtma rasmiylashtirishda yoki qabul qilishda naqd to'lov.",
      en: "Cash payment arranged at order confirmation or delivery with our manager.",
    },
  },
];

/**
 * Showrooms: strictly showing ONLY confirmed showroom cities (Samarkand & Fergana).
 * Exact showroom street addresses/hours are marked for client confirmation.
 */
export const CONFIRMED_SHOWROOMS: ShowroomLocation[] = [
  {
    id: "samarkand",
    city: { ru: "Самарканд", uz: "Samarqand", en: "Samarkand" },
    role: { ru: "Подтверждённый шоурум", uz: "Tasdiqlangan shourum", en: "Confirmed Showroom" },
    address: {
      ru: "г. Самарканд — уточните точный адрес у менеджера перед визитом",
      uz: "Samarqand shahri — tashrifdan oldin aniq manzilni menejerdan aniqlashtiring",
      en: "Samarkand — confirm exact street address by phone prior to visit",
    },
    hours: {
      ru: "Пн–Сб: 09:00 – 18:00 (по записи)",
      uz: "Du–Sha: 09:00 – 18:00 (yozilish orqali)",
      en: "Mon–Sat: 09:00 – 18:00 (by appointment)",
    },
    phone: "+998955215050",
    phoneLabel: "+998 95 521 50 50",
    isMockAddress: true,
  },
  {
    id: "fergana",
    city: { ru: "Фергана", uz: "Farg'ona", en: "Fergana" },
    role: { ru: "Подтверждённый шоурум", uz: "Tasdiqlangan shourum", en: "Confirmed Showroom" },
    address: {
      ru: "г. Фергана — уточните точный адрес у менеджера перед визитом",
      uz: "Farg'ona shahri — tashrifdan oldin aniq manzilni menejerdan aniqlashtiring",
      en: "Fergana — confirm exact street address by phone prior to visit",
    },
    hours: {
      ru: "Пн–Сб: 09:00 – 18:00 (по записи)",
      uz: "Du–Sha: 09:00 – 18:00 (yozilish orqali)",
      en: "Mon–Sat: 09:00 – 18:00 (by appointment)",
    },
    phone: "+998955215050",
    phoneLabel: "+998 95 521 50 50",
    isMockAddress: true,
  },
];

/**
 * MOCK DATA: Standard informational Q&A shown on Product Detail Pages.
 * Clearly labeled in the UI as reference information without implying backend moderation.
 */
export const PRODUCT_REFERENCE_QA: ProductQaItem[] = [
  {
    id: "qa-colors",
    topic: { ru: "Цвета ЛДСП", uz: "LDSP ranglari", en: "Laminate Colours" },
    question: {
      ru: "Можно ли заказать изделие в другом цвете, помимо пяти основных оттенков?",
      uz: "Asosiy beshta rangdan tashqari boshqa rangda buyurtma berish mumkinmi?",
      en: "Can this model be ordered in finishes beyond the five main swatches?",
    },
    answer: {
      ru: "Да. В наличии на производстве около 200 декоров ЛДСП и комбинированных сочетаний. Срок и стоимость при выборе заказного декора уточняются менеджером.",
      uz: "Ha. Ishlab chiqarishda qariyb 200 xil LDSP ranglari va kombinatsiyalari mavjud. Maxsus rang tanlanganda muddat va narx menejer tomonidan aniqlashtiriladi.",
      en: "Yes. Approximately 200 laminate decors and two-tone combinations are available on request. Custom colour choices may affect lead time and pricing.",
    },
  },
  {
    id: "qa-dimensions",
    topic: { ru: "Размеры", uz: "O'lchamlar", en: "Custom Dimensions" },
    question: {
      ru: "Изготавливаете ли вы мебель по индивидуальным размерам помещения?",
      uz: "Xona o'lchamlariga mos individual o'lchamlarda mebel tayyorlaysizmi?",
      en: "Do you manufacture furniture to custom room dimensions?",
    },
    answer: {
      ru: "Да, большинство моделей корпусной и офисной мебели можно адаптировать по ширине, глубине или высоте. Изменение размеров влияет на срок производства и итоговую цену.",
      uz: "Ha, ko'plab korpus va ofis mebeli modellarini eni, chuqurligi yoki balandligi bo'yicha moslashtirish mumkin. O'lchamlarni o'zgartirish tayyorlash muddati va narxiga ta'sir qiladi.",
      en: "Yes, most office and case-furniture models can be adjusted in width, depth, or height. Customized dimensions may change production lead time and final cost.",
    },
  },
  {
    id: "qa-delivery",
    topic: { ru: "Доставка и оплата", uz: "Yetkazish va to'lov", en: "Delivery & Payment" },
    question: {
      ru: "Как оформляются корпоративные заказы и доставка в регионы Узбекистана?",
      uz: "Korporativ buyurtmalar va O'zbekiston viloyatlariga yetkazib berish qanday amalga oshiriladi?",
      en: "How are corporate orders and regional deliveries across Uzbekistan handled?",
    },
    answer: {
      ru: "Работаем по договору и счёту на оплату (банковский перевод, Payme или наличные), доставляем в Ташкент, 12 областей и Республику Каракалпакстан.",
      uz: "Shartnoma va hisob-faktura asosida (bank o'tkazmasi, Payme yoki naqd pul) ishlaymiz, Toshkent, 12 viloyat va Qoraqalpog'iston Respublikasiga yetkazib beramiz.",
      en: "We work by contract and invoice (bank transfer, Payme, or cash) and deliver across Tashkent, all 12 regions, and the Republic of Karakalpakstan.",
    },
  },
];

