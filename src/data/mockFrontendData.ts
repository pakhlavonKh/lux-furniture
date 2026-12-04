// src/data/mockFrontendData.ts
// Structured frontend data for manufacturer capabilities, delivery geography, payment methods,
// confirmed showrooms, completed projects, B2B/design services, and Q&A/reviews presentation.
// Items marked as MOCK DATA are frontend placeholders until client-supplied copy, prices,
// photographs, or backend API endpoints are connected.

import type { LocalizedString } from "@/lib/api";
import { SITE_MEDIA, SERIES_COVERS } from "./seriesMedia";

export interface CapabilityItem {
  id: string;
  title: LocalizedString;
  description: LocalizedString;
}

export interface AdvantageItem {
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

export interface ProjectCase {
  id: string;
  title: LocalizedString;
  clientType: LocalizedString;
  city: LocalizedString;
  seriesSlug: string;
  scope: LocalizedString;
  image: string;
  isMock: boolean;
}

export interface ProductQaItem {
  id: string;
  question: LocalizedString;
  answer: LocalizedString;
  topic: LocalizedString;
}

export interface ProductReviewItem {
  id: string;
  author: string;
  organization?: LocalizedString;
  rating: number;
  date: string;
  comment: LocalizedString;
  moderationStatus: "sample_verified";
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
 * Concrete customer-oriented advantages (plain factual phrasing).
 */
export const COMPANY_ADVANTAGES: AdvantageItem[] = [
  {
    id: "experience",
    title: {
      ru: "Опыт с 2016 года",
      uz: "2016-yildan beri tajriba",
      en: "Experience since 2016",
    },
    description: {
      ru: "Отлаженное серийное производство и работа по договору для частных и корпоративных заказов.",
      uz: "Yo'lga qo'yilgan seriyali ishlab chiqarish hamda xususiy va korporativ buyurtmalar bo'yicha shartnoma asosida ishlash.",
      en: "Established manufacturing experience serving private customers and businesses under formal contracts.",
    },
  },
  {
    id: "industrial-base",
    title: {
      ru: "Промышленное оборудование",
      uz: "Sanoat uskunalari",
      en: "Industrial Manufacturing Base",
    },
    description: {
      ru: "Собственные цеха раскроя, кромления, присадки и покраски без посредников.",
      uz: "Vositachilarsiz o'zimizning kesish, qirralash, teshish va bo'yash sexlarimiz.",
      en: "In-house cutting, edge-banding, machining, and finishing facilities directly from the manufacturer.",
    },
  },
  {
    id: "price-quality",
    title: {
      ru: "Разумное соотношение цены и качества",
      uz: "Narx va sifatning maqbul nisbati",
      en: "Balanced Price-to-Quality Ratio",
    },
    description: {
      ru: "Прямые поставки от производителя и подбор материалов под бюджет проекта.",
      uz: "Ishlab chiqaruvchidan to'g'ridan-to'g'ri yetkazib berish va loyiha byudjetiga mos materiallarni tanlash.",
      en: "Direct factory pricing with material options tailored to your operational budget.",
    },
  },
  {
    id: "uzbekistan-delivery",
    title: {
      ru: "Доставка по всему Узбекистану",
      uz: "O'zbekiston bo'ylab yetkazib berish",
      en: "Delivery Across Uzbekistan",
    },
    description: {
      ru: "Организуем доставку во все 12 областей, Ташкент и Республику Каракалпакстан.",
      uz: "Barcha 12 viloyat, Toshkent shahri va Qoraqalpog'iston Respublikasiga yetkazib beramiz.",
      en: "Delivery organized across Tashkent city, all 12 regions, and the Republic of Karakalpakstan.",
    },
  },
  {
    id: "design-assistance",
    title: {
      ru: "Помощь в расстановке и проекте",
      uz: "Dizayn va joylashtirishda yordam",
      en: "Layout & Design Assistance",
    },
    description: {
      ru: "Подготовим схему расстановки мебели и подберём серии под планировку вашего помещения.",
      uz: "Xonangiz rejasiga mos mebellarni joylashtirish sxemasi va seriyalarni tanlashda yordam beramiz.",
      en: "Space-planning guidance and series matching tailored to your room dimensions.",
    },
  },
  {
    id: "customer-support",
    title: {
      ru: "Поддержка и гарантия до 3 лет",
      uz: "Qo'llab-quvvatlash va 3 yilgacha kafolat",
      en: "Customer Support & Warranty",
    },
    description: {
      ru: "Сопровождение от подбора и замеров до сборки и гарантийного обслуживания.",
      uz: "Tanlash va o'lchashdan tortib yig'ish va kafolat xizmatigacha hamrohlik.",
      en: "Support from specification and measurement through delivery, assembly, and up to 3-year warranty.",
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
 * MOCK DATA: Our Projects showcase (renamed from "Collections").
 * Uses existing local photographs until client supplies completed project case names/dates.
 */
export const OUR_PROJECTS: ProjectCase[] = [
  {
    id: "proj-art-vision",
    title: {
      ru: "Офис операционного блока — серия ArtVision",
      uz: "Operatsion bo'lim ofisi — ArtVision seriyasi",
      en: "Operational Office Floor — ArtVision Series",
    },
    clientType: { ru: "Корпоративный офис", uz: "Korporativ ofis", en: "Corporate Office" },
    city: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" },
    seriesSlug: "art-vision",
    scope: {
      ru: "Рабочие станции на металлокаркасе, приставные тумбы, переговорная зона и системы хранения",
      uz: "Metall karkasli ish stansiyalari, yon tumbalar, muzokara zonasi va saqlash shkaflari",
      en: "Metal-frame workstations, side pedestals, collaborative meeting area, and document storage",
    },
    image: SERIES_COVERS["art-vision"] || SITE_MEDIA.artVisionScene,
    isMock: true,
  },
  {
    id: "proj-alto",
    title: {
      ru: "Кабинет руководителя — серия Alto",
      uz: "Rahbar kabineti — Alto seriyasi",
      en: "Executive Suite — Alto Series",
    },
    clientType: { ru: "Руководство компании", uz: "Kompaniya rahbariyati", en: "Executive Management" },
    city: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" },
    seriesSlug: "alto",
    scope: {
      ru: "Стол руководителя, приставка для совещаний, шкафы со стеклянными фасадами и греденция",
      uz: "Rahbar stoli, muzokara qo'shimchasi, oynali shkaflar va kredensa",
      en: "Executive desk, integrated briefing extension, glass-front document cabinets, and credenza",
    },
    image: SERIES_COVERS.alto,
    isMock: true,
  },
  {
    id: "proj-drive",
    title: {
      ru: "Открытое рабочее пространство — серия Drive",
      uz: "Ochiq ish makoni — Drive seriyasi",
      en: "Open-Space Workspace — Drive Series",
    },
    clientType: { ru: "IT / Проектный отдел", uz: "IT / Loyiha bo'limi", en: "Project Team Office" },
    city: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" },
    seriesSlug: "drive",
    scope: {
      ru: "Двухсторонние бенч-столы с перегородками, мобильные тумбы и комбинированные шкафы",
      uz: "To'siqli ikki tomonlama bench-stollar, mobil tumbalar va kombinatsiyalangan shkaflar",
      en: "Dual bench clusters with acoustic partitions, mobile pedestals, and archive cabinets",
    },
    image: SERIES_COVERS.drive,
    isMock: true,
  },
  {
    id: "proj-genesis",
    title: {
      ru: "Корпоративный центр — серия Genesis",
      uz: "Korporativ markaz — Genesis seriyasi",
      en: "Corporate Operations Hub — Genesis Series",
    },
    clientType: { ru: "Бизнес-центр", uz: "Biznes markazi", en: "Business Center" },
    city: { ru: "Самарканд", uz: "Samarqand", en: "Samarkand" },
    seriesSlug: "genesis",
    scope: {
      ru: "Комплексное оснащение рабочих мест персонала, брифинг-приставок и шкафов для одежды",
      uz: "Xodimlar ish o'rinlari, brifing-qo'shimchalar va kiyim shkaflari bilan to'liq jihozlash",
      en: "Full deployment of staff desks, meeting wings, and wardrobe storage units",
    },
    image: SERIES_COVERS.genesis,
    isMock: true,
  },
  {
    id: "proj-negoziatore",
    title: {
      ru: "Зал заседаний и переговоров — серия Negoziatore",
      uz: "Majlislar va muzokara zali — Negoziatore seriyasi",
      en: "Boardroom Installation — Negoziatore Series",
    },
    clientType: { ru: "Конференц-зал", uz: "Konferens-zal", en: "Boardroom" },
    city: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" },
    seriesSlug: "negoziatore",
    scope: {
      ru: "П-образная модульная конфигурация переговорного стола с кабель-выводами и тумбами хранения",
      uz: "Kabel chiqish joylari va saqlash tumbalariga ega P-shaklli modulli muzokara stoli",
      en: "U-shaped modular conference table assembly with cable ports and storage credenzas",
    },
    image: SERIES_COVERS.negoziatore,
    isMock: true,
  },
  {
    id: "proj-altagamma",
    title: {
      ru: "Переговорная комната — серия Altagamma",
      uz: "Muzokara xonasi — Altagamma seriyasi",
      en: "Executive Meeting Room — Altagamma Series",
    },
    clientType: { ru: "Переговорная зона", uz: "Muzokara zonasi", en: "Meeting Suite" },
    city: { ru: "Фергана", uz: "Farg'ona", en: "Fergana" },
    seriesSlug: "altagamma",
    scope: {
      ru: "Крупноформатный переговорный стол с розеточными лючками и интегрированными опорами",
      uz: "Rozetka bloklari va integratsiyalangan tayanchli keng muzokara stoli",
      en: "Large-format conference table with flush power boxes and structural steel legs",
    },
    image: SITE_MEDIA.altagammaTable,
    isMock: true,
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

/**
 * MOCK DATA: Placeholder showcase reviews clearly tagged as sample/demo presentation items
 * (no backend review API or admin moderation exists in this scope).
 */
export const SAMPLE_PRODUCT_REVIEWS: ProductReviewItem[] = [
  {
    id: "rev-demo-1",
    author: "Азиз М.",
    organization: {
      ru: "Корпоративный клиент, Ташкент",
      uz: "Korporativ mijoz, Toshkent",
      en: "Corporate client, Tashkent",
    },
    rating: 5,
    date: "2026-09-14",
    comment: {
      ru: "Заказывали партию рабочих столов и тумб для нового офиса. Кромка ровная, металлокаркас устойчивый, собрали в согласованный срок.",
      uz: "Yangi ofis uchun ish stollari va tumbalar partiyasini buyurtma qildik. Qirralari tekis, metall karkasi mustahkam, kelishilgan muddatda yig'ib berildi.",
      en: "Ordered a batch of desks and pedestals for a new office floor. Clean edge-banding, sturdy metal frame, and delivered on the agreed schedule.",
    },
    moderationStatus: "sample_verified",
  },
  {
    id: "rev-demo-2",
    author: "Дильшод К.",
    organization: {
      ru: "Частный заказ, Самарканд",
      uz: "Xususiy buyurtma, Samarqand",
      en: "Private order, Samarkand",
    },
    rating: 5,
    date: "2026-10-03",
    comment: {
      ru: "Удобно, что можно было выбрать комбинированный цвет ЛДСП и скорректировать ширину стола под нишу в кабинете.",
      uz: "LDSP ranglarini kombinatsiya qilish va stol enini xona o'lchamiga moslashtirish imkoniyati juda qulay bo'ldi.",
      en: "Appreciated being able to pick a combined two-tone laminate finish and adjust the desk width to fit our office space.",
    },
    moderationStatus: "sample_verified",
  },
];
