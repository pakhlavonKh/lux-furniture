// src/data/catalogueConfig.ts
// Configurable frontend taxonomy, room/use-case mapping, laminate colour presets,
// and structured metadata for Manaku's furniture series.
// Preserves src/data/catalogStructure.ts & catalogData.ts compatibility with backend seeds.

import type { LocalizedString, ProductData } from "@/lib/api";

export type AssortmentGroupId =
  | "management-office"
  | "staff-office"
  | "conference-reception"
  | "accessories-storage"
  | "home-living";

export type RoomUseCaseId =
  | "executive-cabinet"
  | "staff-workspace"
  | "meeting-room"
  | "reception-lounge"
  | "storage-archive"
  | "home-bedroom";

export type ProductTypeId =
  | "desks"
  | "extensions"
  | "pedestals"
  | "conference"
  | "cabinets"
  | "wardrobes"
  | "coffee-tables"
  | "reception"
  | "sets"
  | "beds"
  | "accessories";

export interface AssortmentGroupConfig {
  id: AssortmentGroupId;
  name: LocalizedString;
  shortName: LocalizedString;
  description: LocalizedString;
  seriesIds: string[];
  /** Fallback category matching when a product has no series (e.g. kitchen cabinets). */
  fallbackCategoryIds?: string[];
  featuredSeriesSlug: string;
}

export interface RoomUseCaseConfig {
  id: RoomUseCaseId;
  name: LocalizedString;
  description: LocalizedString;
  assortmentIds?: AssortmentGroupId[];
  subcategoryIds?: string[];
}

export interface ProductTypeConfig {
  id: ProductTypeId;
  name: LocalizedString;
  subcategoryIds: string[];
}

export interface LaminateSwatch {
  id: string;
  name: LocalizedString;
  code: string;
  hex: string;
  secondaryHex?: string;
}

export interface SeriesProfile {
  slug: string;
  assortmentId: AssortmentGroupId;
  categoryLabel: LocalizedString;
  intro: LocalizedString;
  materials: LocalizedString;
  edgeBanding: LocalizedString;
  warrantyMonths: number;
  configurations: LocalizedString[];
  customizable: boolean;
  relatedSlugs: string[];
}

/**
 * Configurable top-level catalogue groups organized around Manaku's actual assortment.
 * Reorder, rename, or adjust seriesIds without touching backend product schemas.
 */
export const ASSORTMENT_GROUPS: AssortmentGroupConfig[] = [
  {
    id: "management-office",
    name: {
      ru: "Мебель для руководителей",
      uz: "Rahbarlar kabineti mebeli",
      en: "Management Office Furniture",
    },
    shortName: {
      ru: "Руководителям",
      uz: "Rahbarlar uchun",
      en: "Management",
    },
    description: {
      ru: "Кабинеты руководителя: массивные письменные столы, брифинг-приставки, греденции, тумбы и шкафы для документов.",
      uz: "Rahbar kabinetlari: yozuv stollari, brifing-qo'shimchalar, kredensalar, tumbalar va hujjat shkaflari.",
      en: "Executive desks, briefing extensions, credenzas, pedestals, and document cabinets designed for management offices.",
    },
    seriesIds: ["alto", "ueclid", "rectangle", "corner", "new-line", "velion", "line", "metar"],
    featuredSeriesSlug: "alto",
  },
  {
    id: "staff-office",
    name: {
      ru: "Офисная мебель для персонала",
      uz: "Xodimlar uchun ofis mebeli",
      en: "Staff Office Furniture",
    },
    shortName: {
      ru: "Персоналу",
      uz: "Xodimlar uchun",
      en: "Staff Office",
    },
    description: {
      ru: "Оперативные рабочие места, бенч-системы на металлокаркасе, приставные и мобильные тумбы для открытых и кабинетных офисов.",
      uz: "Metall karkasli ish stansiyalari, bench-tizimlar, yon va mobil tumbalar.",
      en: "Modular workstations, metal-frame bench systems, desks, and mobile pedestals for daily office operations.",
    },
    seriesIds: [
      "art-vision",
      "genesis",
      "drive",
      "rift",
      "onix",
      "loftis",
      "aesthetics",
      "idea",
      "ergoline",
      "tess",
      "beatrix",
      "operator",
    ],
    featuredSeriesSlug: "art-vision",
  },
  {
    id: "conference-reception",
    name: {
      ru: "Переговорные, ресепшн и контрактные решения",
      uz: "Muzokara, resepshn va shartnoma yechimlari",
      en: "Conference, Reception & Contract",
    },
    shortName: {
      ru: "Переговорные и ресепшн",
      uz: "Muzokara va resepshn",
      en: "Conference & Reception",
    },
    description: {
      ru: "Переговорные столы на 4–20+ мест, модульные конференц-системы и стойки ресепшн для корпоративных пространств.",
      uz: "4–20+ kishilik muzokara stollari, modulli konferens tizimlari va resepshn stoykalari.",
      en: "Boardroom tables for 4–20+ seats, modular conference systems, and reception counters for commercial interiors.",
    },
    seriesIds: [
      "negoziatore",
      "negoziatore-lite",
      "vesta",
      "altagamma",
      "goliath",
      "quebec",
      "havana",
      "zion",
      "flex",
      "shift",
      "ancona",
      "lounge",
      "parametrium",
    ],
    featuredSeriesSlug: "negoziatore",
  },
  {
    id: "accessories-storage",
    name: {
      ru: "Шкафы, столики и комплектующие",
      uz: "Shkaflar, stolchalar va aksessuarlar",
      en: "Storage, Tables & Accessories",
    },
    shortName: {
      ru: "Хранение и аксессуары",
      uz: "Saqlash va aksessuarlar",
      en: "Storage & Accessories",
    },
    description: {
      ru: "Системы архивного хранения, тумбы под оргтехнику, журнальные столики, настольные экраны и мебельные модули для кофе-зон.",
      uz: "Arxiv shkaflari, orgtexnika tumbalari, jurnal stolchalari, stol ekranlari va kofe-zona mebellari.",
      en: "Document shelving, printer cabinets, coffee tables, desk screens, and office kitchenette modules.",
    },
    seriesIds: [
      "deco-raft",
      "gau",
      "click",
      "zeo",
      "stian",
      "click-lite",
      "turn",
      "dom",
      "meinposten",
      "moble",
      "cocktail",
      "globb",
    ],
    fallbackCategoryIds: ["kitchen"],
    featuredSeriesSlug: "deco-raft",
  },
  {
    id: "home-living",
    name: {
      ru: "Мебель для дома и детских",
      uz: "Uy va bolalar mebellari",
      en: "Home & Bedroom Furniture",
    },
    shortName: {
      ru: "Для дома",
      uz: "Uy uchun",
      en: "Home & Living",
    },
    description: {
      ru: "Кровати, комоды, шкафы, письменные столы и системы хранения для спален и детских комнат.",
      uz: "Yotoqxona va bolalar xonalari uchun karavotlar, komodlar, shkaflar va stollar.",
      en: "Beds, chests of drawers, wardrobes, study desks, and storage furniture for bedrooms and children's rooms.",
    },
    seriesIds: ["malm", "cozy", "fiona", "dilia", "mia", "sweet", "lego"],
    fallbackCategoryIds: ["home"],
    featuredSeriesSlug: "malm",
  },
];

/** Room / use-case navigation targets to help buyers navigate by space. */
export const ROOM_USE_CASES: RoomUseCaseConfig[] = [
  {
    id: "executive-cabinet",
    name: {
      ru: "Кабинет руководителя",
      uz: "Rahbar kabineti",
      en: "Executive Office",
    },
    description: {
      ru: "Столы руководителя, приставки и греденции",
      uz: "Rahbar stollari, qo'shimchalar va kredensalar",
      en: "Executive desks, extensions and credenzas",
    },
    assortmentIds: ["management-office"],
  },
  {
    id: "staff-workspace",
    name: {
      ru: "Рабочая зона персонала",
      uz: "Xodimlar ish zonasi",
      en: "Staff Workstations",
    },
    description: {
      ru: "Бенч-системы и рабочие столы",
      uz: "Bench-tizimlar va ish stollari",
      en: "Bench systems and operational desks",
    },
    assortmentIds: ["staff-office"],
  },
  {
    id: "meeting-room",
    name: {
      ru: "Переговорная комната",
      uz: "Muzokara xonasi",
      en: "Meeting Room",
    },
    description: {
      ru: "Конференц-столы и модули",
      uz: "Konferens stollari va modullar",
      en: "Boardroom and modular tables",
    },
    subcategoryIds: ["office-conference-tables"],
  },
  {
    id: "reception-lounge",
    name: {
      ru: "Ресепшн и зона ожидания",
      uz: "Resepshn va kutish zonasi",
      en: "Reception & Lounge",
    },
    description: {
      ru: "Стойки ресепшн и кофейные столики",
      uz: "Resepshn stoykalari va kofe stolchalari",
      en: "Reception desks and coffee tables",
    },
    subcategoryIds: ["office-reception", "office-coffee-tables"],
  },
  {
    id: "storage-archive",
    name: {
      ru: "Хранение и архив",
      uz: "Saqlash va arxiv",
      en: "Storage & Archive",
    },
    description: {
      ru: "Шкафы, тумбы и стеллажи",
      uz: "Shkaflar, tumbalar va stellajlar",
      en: "Document cabinets, pedestals and shelving",
    },
    subcategoryIds: [
      "office-document-cabinets",
      "office-wardrobes",
      "office-mobile-cabinets",
      "office-credenzas",
      "kitchen-document-cabinets",
    ],
  },
  {
    id: "home-bedroom",
    name: {
      ru: "Дом и детская",
      uz: "Uy va bolalar xonasi",
      en: "Home & Bedroom",
    },
    description: {
      ru: "Кровати, комоды и домашние столы",
      uz: "Karavotlar, komodlar va uy stollari",
      en: "Beds, chests and home desks",
    },
    assortmentIds: ["home-living"],
  },
];

/** Clean product-type grouping across series & catalogue. */
export const PRODUCT_TYPE_GROUPS: ProductTypeConfig[] = [
  {
    id: "desks",
    name: { ru: "Столы", uz: "Stollar", en: "Desks" },
    subcategoryIds: ["office-desks", "home-desks"],
  },
  {
    id: "extensions",
    name: { ru: "Брифинг-приставки", uz: "Brifing-qo'shimchalar", en: "Desk Extensions" },
    subcategoryIds: ["office-side-cabinets", "home-side-cabinets"],
  },
  {
    id: "pedestals",
    name: { ru: "Тумбы", uz: "Tumbalar", en: "Pedestals" },
    subcategoryIds: ["office-mobile-cabinets", "office-credenzas"],
  },
  {
    id: "conference",
    name: { ru: "Переговорные столы", uz: "Muzokara stollari", en: "Conference Tables" },
    subcategoryIds: ["office-conference-tables"],
  },
  {
    id: "cabinets",
    name: { ru: "Шкафы и стеллажи", uz: "Shkaflar va stellajlar", en: "Cabinets & Shelving" },
    subcategoryIds: ["office-document-cabinets", "home-chests", "kitchen-document-cabinets"],
  },
  {
    id: "wardrobes",
    name: { ru: "Гардеробы", uz: "Kiyim shkaflari", en: "Wardrobes" },
    subcategoryIds: ["office-wardrobes", "home-wardrobes"],
  },
  {
    id: "coffee-tables",
    name: { ru: "Журнальные столики", uz: "Jurnal stolchalari", en: "Coffee Tables" },
    subcategoryIds: ["office-coffee-tables"],
  },
  {
    id: "reception",
    name: { ru: "Стойки ресепшн", uz: "Resepshn stoykalari", en: "Reception Counters" },
    subcategoryIds: ["office-reception"],
  },
  {
    id: "sets",
    name: { ru: "Готовые комплекты", uz: "Tayyor to'plamlar", en: "Complete Sets" },
    subcategoryIds: ["office-sets"],
  },
  {
    id: "beds",
    name: { ru: "Кровати", uz: "Karavotlar", en: "Beds" },
    subcategoryIds: ["home-beds"],
  },
  {
    id: "accessories",
    name: { ru: "Аксессуары и экраны", uz: "Aksessuarlar va ekranlar", en: "Accessories & Screens" },
    subcategoryIds: ["office-accessories", "office-screens", "home-accessories"],
  },
];

/**
 * 5 core laminate finishes shown directly in the selector.
 * Additional ~200 laminate decors are available on request via the custom colour mode.
 */
export const PRIMARY_LAMINATE_SWATCHES: LaminateSwatch[] = [
  {
    id: "white-platinum",
    name: { ru: "Белый платинум", uz: "Oq platina", en: "Platinum White" },
    code: "W980",
    hex: "#F3F4F2",
    secondaryHex: "#D4D7D2",
  },
  {
    id: "halifax-oak",
    name: { ru: "Дуб Галифакс", uz: "Galifaks eman", en: "Halifax Natural Oak" },
    code: "H1180",
    hex: "#C59E72",
    secondaryHex: "#8D6843",
  },
  {
    id: "stone-grey",
    name: { ru: "Серый камень", uz: "Tosh kulrang", en: "Stone Grey" },
    code: "U727",
    hex: "#A5A09A",
    secondaryHex: "#6D6965",
  },
  {
    id: "wenge-magic",
    name: { ru: "Венге Магия", uz: "Venge Magiya", en: "Wenge Magic" },
    code: "H1137",
    hex: "#3E302B",
    secondaryHex: "#261C18",
  },
  {
    id: "anthracite",
    name: { ru: "Антрацит", uz: "Antratsit", en: "Anthracite" },
    code: "U961",
    hex: "#3A3F44",
    secondaryHex: "#22262A",
  },
];

/** Detailed profiles for flagship and featured series; other series derive sensible defaults. */
export const SERIES_PROFILES: Record<string, SeriesProfile> = {
  "art-vision": {
    slug: "art-vision",
    assortmentId: "staff-office",
    categoryLabel: {
      ru: "Офисная мебель для персонала",
      uz: "Xodimlar uchun ofis mebeli",
      en: "Staff Office Furniture",
    },
    intro: {
      ru: "Модульная серия рабочих мест, бенч-столов, приставных тумб и шкафов на цельносварном металлическом каркасе с ПВХ кромкой 2 мм.",
      uz: "Payvandlangan metall karkas va 2 mm PVX qirrali ish stollari, bench-tizimlar, tumbalar va shkaflardan iborat modulli seriya.",
      en: "Modular staff workstation system featuring welded metal frames, 2 mm PVC edge banding, desks, pedestals, and storage cabinets.",
    },
    materials: {
      ru: "ЛДСП 16–25 мм / ЛМДФ, порошковая окраска металлокаркаса",
      uz: "LDSP 16–25 mm / LMDF, kukunli bo'yalgan metall karkas",
      en: "16–25 mm LDSP / MDF board, powder-coated steel frame",
    },
    edgeBanding: {
      ru: "ПВХ кромка 0.4 / 1 / 2 мм (промышленное кромление)",
      uz: "PVX qirra 0.4 / 1 / 2 mm (sanoat uskunasi)",
      en: "0.4 / 1 / 2 mm industrial PVC edge banding",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Одиночное рабочее место", uz: "Yakka ish o'rni", en: "Single workstation" },
      { ru: "Бенч-станция на 2–4 места", uz: "2–4 o'rinli bench-stansiya", en: "2–4 seat bench cluster" },
      { ru: "Комплект с тумбой и шкафом", uz: "Tumba va shkaf bilan to'plam", en: "Desk + pedestal + storage set" },
    ],
    customizable: true,
    relatedSlugs: ["genesis", "drive", "rift"],
  },
  alto: {
    slug: "alto",
    assortmentId: "management-office",
    categoryLabel: {
      ru: "Мебель для руководителей",
      uz: "Rahbarlar kabineti mebeli",
      en: "Management Office Furniture",
    },
    intro: {
      ru: "Серия для кабинетов руководителей с утолщённой столешницей, опорными тумбами, столами для переговоров и шкафами для документов.",
      uz: "Qalinlashtirilgan stol ustki qismi, tayanch tumbalar, muzokara stollari va hujjat shkaflariga ega rahbar kabineti seriyasi.",
      en: "Executive office series combining thick-profile desktops, structural pedestals, meeting tables, and document storage.",
    },
    materials: {
      ru: "ЛДСП 16–32 мм / МДФ, декоративное стекло, усиленная фурнитура",
      uz: "LDSP 16–32 mm / MDF, dekorativ oyna, kuchaytirilgan furnitura",
      en: "16–32 mm LDSP / MDF, tinted glass fronts, heavy-duty hardware",
    },
    edgeBanding: {
      ru: "ПВХ кромка 1 / 2 мм",
      uz: "PVX qirra 1 / 2 mm",
      en: "1 / 2 mm PVC edge banding",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Прямой кабинет руководителя", uz: "To'g'ri shakldagi rahbar kabineti", en: "Linear executive desk" },
      { ru: "Угловой кабинет с брифинг-приставкой", uz: "Brifing-qo'shimchali burchak kabineti", en: "L-shape desk with briefing wing" },
      { ru: "Полный комплект кабинета", uz: "To'liq kabinet to'plami", en: "Full executive suite" },
    ],
    customizable: true,
    relatedSlugs: ["ueclid", "new-line", "metar"],
  },
  genesis: {
    slug: "genesis",
    assortmentId: "staff-office",
    categoryLabel: {
      ru: "Офисная мебель для персонала",
      uz: "Xodimlar uchun ofis mebeli",
      en: "Staff Office Furniture",
    },
    intro: {
      ru: "Система рабочих столов, бенч-станций, перегородок и шкафов с кабель-менеджментом для оснащения крупных офисных команд.",
      uz: "Katta jamoalar ofisini jihozlash uchun kabel-kanalli ish stollari, bench-stansiyalar, to'siqlar va shkaflar tizimi.",
      en: "Comprehensive staff desking, dual benches, acoustic screens, and modular storage with integrated cable channels.",
    },
    materials: {
      ru: "ЛДСП 16–25 мм, замкнутый П-образный металлокаркас",
      uz: "LDSP 16–25 mm, yopiq metall karkas",
      en: "16–25 mm LDSP, closed-loop powder-coated steel legs",
    },
    edgeBanding: {
      ru: "ПВХ кромка 0.4 / 1 / 2 мм",
      uz: "PVX qirra 0.4 / 1 / 2 mm",
      en: "0.4 / 1 / 2 mm PVC edge banding",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Одиночный стол с кабель-каналом", uz: "Kabel-kanalli yakka stol", en: "Single desk with cable management" },
      { ru: "Двухсторонний бенч 2 / 4 / 6 мест", uz: "2 / 4 / 6 o'rinli ikki tomonlama bench", en: "2 / 4 / 6-seat dual bench" },
    ],
    customizable: true,
    relatedSlugs: ["art-vision", "drive", "rift"],
  },
  drive: {
    slug: "drive",
    assortmentId: "staff-office",
    categoryLabel: {
      ru: "Офисная мебель для персонала",
      uz: "Xodimlar uchun ofis mebeli",
      en: "Staff Office Furniture",
    },
    intro: {
      ru: "Практичная серия на трапециевидном металлокаркасе для современных офисов, коворкингов и проектных отделов.",
      uz: "Zamonaviy ofislar va kovorkinglar uchun trapetsiya shaklidagi metall karkasli amaliy seriya.",
      en: "Practical trapeze-leg workstation series engineered for offices, coworking hubs, and operational departments.",
    },
    materials: {
      ru: "ЛДСП 16–25 мм / МДФ, металлические опоры",
      uz: "LDSP 16–25 mm / MDF, metall tayanchlar",
      en: "16–25 mm LDSP / MDF, steel trapeze frames",
    },
    edgeBanding: {
      ru: "ПВХ кромка 1 / 2 мм",
      uz: "PVX qirra 1 / 2 mm",
      en: "1 / 2 mm PVC edge banding",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Линейное рабочее место", uz: "Chiziqli ish o'rni", en: "Linear desk" },
      { ru: "Станция на 2 и 4 места", uz: "2 va 4 o'rinli stansiya", en: "2 & 4-person cluster" },
    ],
    customizable: true,
    relatedSlugs: ["genesis", "art-vision", "rift"],
  },
  metar: {
    slug: "metar",
    assortmentId: "management-office",
    categoryLabel: {
      ru: "Мебель для руководителей",
      uz: "Rahbarlar kabineti mebeli",
      en: "Management Office Furniture",
    },
    intro: {
      ru: "Лаконичная серия кабинета руководителя на комбинированных опорах из металла и шпона/МДФ с приставным модулем.",
      uz: "Metall va shpon/MDF uyg'unlashgan tayanchli, qo'shimcha modulli rahbar kabineti seriyasi.",
      en: "Executive desk system combining metal structural legs with woodgrain surfaces and integrated side extensions.",
    },
    materials: {
      ru: "МДФ / шпон / ЛДСП, металлические опоры",
      uz: "MDF / shpon / LDSP, metall tayanchlar",
      en: "MDF / veneer / LDSP with metal support frames",
    },
    edgeBanding: {
      ru: "ПВХ кромка 2 мм / покраска МДФ",
      uz: "PVX qirra 2 mm / bo'yalgan MDF",
      en: "2 mm PVC edge banding / painted MDF",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Стол руководителя 2000–2400 мм", uz: "2000–2400 mm rahbar stoli", en: "2000–2400 mm executive desk" },
      { ru: "С приставным столом", uz: "Qo'shimcha stol bilan", en: "With integrated side desk" },
    ],
    customizable: true,
    relatedSlugs: ["alto", "ueclid", "altagamma"],
  },
  negoziatore: {
    slug: "negoziatore",
    assortmentId: "conference-reception",
    categoryLabel: {
      ru: "Переговорные столы",
      uz: "Muzokara stollari",
      en: "Conference Tables",
    },
    intro: {
      ru: "Модульная система переговорных столов для залов заседаний любой длины и конфигурации — от 8 до 24+ человек.",
      uz: "8 dan 24+ kishigacha bo'lgan majlislar zali uchun har qanday uzunlikda yig'iladigan modulli muzokara stollari tizimi.",
      en: "Modular boardroom table system allowing custom straight, U-shape, or perimeter conference layouts for 8 to 24+ participants.",
    },
    materials: {
      ru: "ЛДСП / МДФ с вырезами под розеточные блоки, металлокаркас",
      uz: "Rozetka bloklari uchun teshikli LDSP / MDF, metall karkas",
      en: "LDSP / MDF with cable-grommet cutouts, steel underframe",
    },
    edgeBanding: {
      ru: "ПВХ кромка 2 мм",
      uz: "PVX qirra 2 mm",
      en: "2 mm PVC edge banding",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Стартовый + проходные + завершающий модули", uz: "Boshlang'ich + oraliq + yakuniy modullar", en: "Starter + extension + end modules" },
      { ru: "П-образная конфигурация с угловыми модулями", uz: "Burchak modulli P-shaklli yig'ma", en: "U-shaped modular configuration" },
    ],
    customizable: true,
    relatedSlugs: ["vesta", "altagamma", "goliath"],
  },
};

const SERIES_TO_ASSORTMENT = new Map<string, AssortmentGroupId>();
for (const group of ASSORTMENT_GROUPS) {
  for (const seriesId of group.seriesIds) {
    SERIES_TO_ASSORTMENT.set(seriesId, group.id);
  }
}

export function getAssortmentGroupForSeries(seriesSlug?: string): AssortmentGroupId {
  if (!seriesSlug) return "accessories-storage";
  return SERIES_TO_ASSORTMENT.get(seriesSlug) || "staff-office";
}

export function getAssortmentGroupForProduct(product: ProductData): AssortmentGroupId {
  const series = product.collections?.[0];
  if (series && SERIES_TO_ASSORTMENT.has(series)) {
    return SERIES_TO_ASSORTMENT.get(series)!;
  }
  if (product.category === "home") return "home-living";
  if (product.category === "kitchen") return "accessories-storage";
  if (product.subcategory === "office-conference-tables" || product.subcategory === "office-reception") {
    return "conference-reception";
  }
  return "staff-office";
}

export function getProductTypeForSubcategory(subcategoryId?: string): ProductTypeConfig | undefined {
  if (!subcategoryId) return undefined;
  return PRODUCT_TYPE_GROUPS.find((g) => g.subcategoryIds.includes(subcategoryId));
}

export function getAssortmentConfig(id: AssortmentGroupId): AssortmentGroupConfig {
  return ASSORTMENT_GROUPS.find((g) => g.id === id) || ASSORTMENT_GROUPS[0];
}

export function getSeriesProfile(slug?: string): SeriesProfile | undefined {
  if (!slug) return undefined;
  if (SERIES_PROFILES[slug]) return SERIES_PROFILES[slug];

  const assortmentId = getAssortmentGroupForSeries(slug);
  const assortment = getAssortmentConfig(assortmentId);
  return {
    slug,
    assortmentId,
    categoryLabel: assortment.name,
    intro: assortment.description,
    materials: {
      ru: "ЛДСП 16–32 мм / ЛМДФ / металлокаркас (зависит от модели)",
      uz: "LDSP 16–32 mm / LMDF / metall karkas (modelga qarab)",
      en: "16–32 mm LDSP / MDF / steel frame depending on model",
    },
    edgeBanding: {
      ru: "ПВХ кромка 0.4 / 1 / 2 мм",
      uz: "PVX qirra 0.4 / 1 / 2 mm",
      en: "0.4 / 1 / 2 mm industrial PVC edge banding",
    },
    warrantyMonths: 36,
    configurations: [
      { ru: "Стандартная комплектация серии", uz: "Seriyaning standart komplektatsiyasi", en: "Standard series configuration" },
      { ru: "Индивидуальный подбор размеров и цвета ЛДСП", uz: "O'lcham va LDSP rangini individual tanlash", en: "Custom dimensions and laminate finish on request" },
    ],
    customizable: true,
    relatedSlugs: assortment.seriesIds.filter((s) => s !== slug).slice(0, 3),
  };
}
