// src/data/mockFrontendData.ts
// Structured frontend data for manufacturer capabilities, delivery geography, payment methods,
// confirmed showrooms, completed projects, B2B/design services, and Q&A/reviews presentation.
// Items marked as MOCK DATA are frontend placeholders until client-supplied copy, prices,
// photographs, or backend API endpoints are connected.

import type { LocalizedString } from "@/lib/api";

export interface CapabilityItem {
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

/**
 * Factory and production capabilities based strictly on verified client strengths.
 */
export const PRODUCTION_CAPABILITIES: CapabilityItem[] = [
  {
    id: "since-2016",
    title: {
      ru: "Работаем с 2016 года",
      uz: "2016-yildan beri faoliyat",
      en: "Operating since 2016",
    },
    description: {
      ru: "Промышленное производство корпусной и офисной мебели для частных клиентов и организаций.",
      uz: "Xususiy mijozlar va tashkilotlar uchun korpus va ofis mebellarini sanoat miqyosida ishlab chiqarish.",
      en: "Industrial-scale case and office furniture production for private buyers and corporate organizations.",
    },
  },
  {
    id: "cnc-cutting",
    title: {
      ru: "Станки с ЧПУ и автоматический раскрой",
      uz: "ChPU dastgohlari va avtomatik kesish",
      en: "CNC Equipment & Automated Cutting",
    },
    description: {
      ru: "Высокоточный раскрой ЛДСП/МДФ и присадка отверстий на обрабатывающих центрах с числовым программным управлением.",
      uz: "LDSP/MDF plitalarini yuqori aniqlikda kesish va ChPU markazlarida teshik ochish.",
      en: "Precision sheet cutting and CNC drilling for consistent geometry and clean assembly.",
    },
  },
  {
    id: "edge-banding",
    title: {
      ru: "Кромкооблицовочное оборудование",
      uz: "Qirra yopishtirish liniyalari",
      en: "Edge-Banding Lines",
    },
    description: {
      ru: "Автоматическое нанесение ПВХ кромки 0.4, 1 и 2 мм для защиты торцов от влаги и механического износа.",
      uz: "Chetlarni namlik va yeyilishdan himoyalash uchun 0.4, 1 va 2 mm PVX qirrani avtomatik yopishtirish.",
      en: "Automated 0.4 / 1 / 2 mm PVC edge-banding protecting board edges against moisture and daily wear.",
    },
  },
  {
    id: "painting-drying",
    title: {
      ru: "Автоматическая покраска и сушка",
      uz: "Avtomatik bo'yash va quritish",
      en: "Automated Painting & Drying",
    },
    description: {
      ru: "Линейная покраска деталей и сушка в камерах с контролируемой температурой для ровного покрытия.",
      uz: "Tekis qoplama uchun detallarni chiziqli bo'yash va harorati nazorat qilinadigan kameralarda quritish.",
      en: "Automated linear painting paired with controlled-temperature drying chambers for uniform surface finishes.",
    },
  },
  {
    id: "conveyor-lines",
    title: {
      ru: "Конвейерные линии и минимум ручных ошибок",
      uz: "Konveyer liniyalari va aniq nazorat",
      en: "Conveyor Lines & Consistent Precision",
    },
    description: {
      ru: "Поточная организация процессов снижает влияние человеческого фактора и обеспечивает повторяемое качество партий.",
      uz: "Konveyer jarayonlari inson omili xatolarini kamaytiradi va partiyalarning barqaror sifatini ta'minlaydi.",
      en: "Structured conveyor and production lines reduce manual intervention and human error across series batches.",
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

