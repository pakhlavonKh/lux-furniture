// src/data/catalogStructure.ts
// Catalog structure: categories, subcategories and collections (series).
// Small and imported eagerly by the storefront. The product list itself lives in
// catalogData.ts and is loaded lazily (offline fallback, seed script).
//
// NOTE: backend/src/scripts/seed-products-script.js parses the `collections` array
// below and validate_seeds.mjs mirrors the subcategory ids — keep the format.

// ============ TYPES ============
export interface ProductVariant {
  id: string;
  color?: string;
  size?: string;
  material?: string;
  price?: number; // Override basePrice if set
  image?: string; // Optional image override
  sku?: string; // Stock keeping unit code for this specific variant
}

export interface CatalogProduct {
  id: string;
  slug: string;
  categoryId: string;
  subcategoryId?: string;
  collectionIds?: string[];
  color?: string;
  size?: string;
  sizes?: string[];
  colors?: string[];
  material?: string;
  images: string[];
  nameKey: string;
  descriptionKey?: string;
  shortDescriptionKey?: string;
  basePrice: number;
  variants?: ProductVariant[];
  ikpuCode?: string;
  packageCode?: string;
  vatPercent?: number;
  sku?: string; // Stock keeping unit code (for products without variants)
}

export interface CatalogCategory {
  id: string;
  slug: string;
  nameKey: string;
  descriptionKey: string;
  image?: string;
  displayOrder: number;
}

export interface CatalogCollection {
  id: string;
  slug: string;
  nameKey: string;
  descriptionKey: string;
  image?: string; // No source images available from the spreadsheet
  displayOrder: number;
}

export interface CatalogSubcategory {
  id: string;
  slug: string;
  categoryId: string;
  nameKey: string;
  descriptionKey?: string;
  image?: string;
  displayOrder: number;
}

// ============ CATEGORIES ============
export const categories: CatalogCategory[] = [
  {
    id: "office",
    slug: "office",
    nameKey: "categories.office",
    descriptionKey: "categories.office.description",
    displayOrder: 1,
  },
  {
    id: "home",
    slug: "home",
    nameKey: "categories.home",
    descriptionKey: "categories.home.description",
    displayOrder: 2,
  },
  {
    id: "kitchen",
    slug: "kitchen",
    nameKey: "categories.kitchen",
    descriptionKey: "categories.kitchen.description",
    displayOrder: 3,
  },
];

// ============ SUBCATEGORIES ============
export const subcategories: CatalogSubcategory[] = [
  {
    id: "office-desks",
    slug: "office-desks",
    categoryId: "office",
    nameKey: "subcategories.office-desks", // Столы
    descriptionKey: "subcategories.office-desks.description",
    displayOrder: 1,
  },
  {
    id: "office-side-cabinets",
    slug: "office-side-cabinets",
    categoryId: "office",
    nameKey: "subcategories.office-side-cabinets", // Приставные тумбы
    descriptionKey: "subcategories.office-side-cabinets.description",
    displayOrder: 2,
  },
  {
    id: "office-conference-tables",
    slug: "office-conference-tables",
    categoryId: "office",
    nameKey: "subcategories.office-conference-tables", // Столы для переговоров
    descriptionKey: "subcategories.office-conference-tables.description",
    displayOrder: 3,
  },
  {
    id: "office-coffee-tables",
    slug: "office-coffee-tables",
    categoryId: "office",
    nameKey: "subcategories.office-coffee-tables", // Кофейные и журнальные столики
    descriptionKey: "subcategories.office-coffee-tables.description",
    displayOrder: 4,
  },
  {
    id: "office-mobile-cabinets",
    slug: "office-mobile-cabinets",
    categoryId: "office",
    nameKey: "subcategories.office-mobile-cabinets", // Мобильные тумбы
    descriptionKey: "subcategories.office-mobile-cabinets.description",
    displayOrder: 5,
  },
  {
    id: "office-credenzas",
    slug: "office-credenzas",
    categoryId: "office",
    nameKey: "subcategories.office-credenzas", // Греденции
    descriptionKey: "subcategories.office-credenzas.description",
    displayOrder: 6,
  },
  {
    id: "office-document-cabinets",
    slug: "office-document-cabinets",
    categoryId: "office",
    nameKey: "subcategories.office-document-cabinets", // Шкафы для документов
    descriptionKey: "subcategories.office-document-cabinets.description",
    displayOrder: 7,
  },
  {
    id: "office-wardrobes",
    slug: "office-wardrobes",
    categoryId: "office",
    nameKey: "subcategories.office-wardrobes", // Шкафы для одежды
    descriptionKey: "subcategories.office-wardrobes.description",
    displayOrder: 8,
  },
  {
    id: "office-accessories",
    slug: "office-accessories",
    categoryId: "office",
    nameKey: "subcategories.office-accessories", // Аксессуары
    descriptionKey: "subcategories.office-accessories.description",
    displayOrder: 9,
  },
  {
    id: "office-screens",
    slug: "office-screens",
    categoryId: "office",
    nameKey: "subcategories.office-screens", // Настольные экраны и перегородки
    descriptionKey: "subcategories.office-screens.description",
    displayOrder: 10,
  },
  {
    id: "office-reception",
    slug: "office-reception",
    categoryId: "office",
    nameKey: "subcategories.office-reception", // Стойки ресепшен
    descriptionKey: "subcategories.office-reception.description",
    displayOrder: 11,
  },
  {
    id: "office-sets",
    slug: "office-sets",
    categoryId: "office",
    nameKey: "subcategories.office-sets", // Готовые комплекты мебели
    descriptionKey: "subcategories.office-sets.description",
    displayOrder: 12,
  },
  {
    id: "home-beds",
    slug: "home-beds",
    categoryId: "home",
    nameKey: "subcategories.home-beds", // Кровати
    descriptionKey: "subcategories.home-beds.description",
    displayOrder: 13,
  },
  {
    id: "home-desks",
    slug: "home-desks",
    categoryId: "home",
    nameKey: "subcategories.home-desks", // Столы
    descriptionKey: "subcategories.home-desks.description",
    displayOrder: 14,
  },
  {
    id: "home-side-cabinets",
    slug: "home-side-cabinets",
    categoryId: "home",
    nameKey: "subcategories.home-side-cabinets", // Приставные тумбы
    descriptionKey: "subcategories.home-side-cabinets.description",
    displayOrder: 15,
  },
  {
    id: "home-chests",
    slug: "home-chests",
    categoryId: "home",
    nameKey: "subcategories.home-chests", // Комоды
    descriptionKey: "subcategories.home-chests.description",
    displayOrder: 16,
  },
  {
    id: "home-wardrobes",
    slug: "home-wardrobes",
    categoryId: "home",
    nameKey: "subcategories.home-wardrobes", // Шкафы для одежды
    descriptionKey: "subcategories.home-wardrobes.description",
    displayOrder: 17,
  },
  {
    id: "home-accessories",
    slug: "home-accessories",
    categoryId: "home",
    nameKey: "subcategories.home-accessories", // Аксессуары
    descriptionKey: "subcategories.home-accessories.description",
    displayOrder: 18,
  },
  {
    id: "kitchen-document-cabinets",
    slug: "kitchen-document-cabinets",
    categoryId: "kitchen",
    nameKey: "subcategories.kitchen-document-cabinets", // Шкафы для документов
    descriptionKey: "subcategories.kitchen-document-cabinets.description",
    displayOrder: 19,
  },
];

// ============ COLLECTIONS ============
export const collections: CatalogCollection[] = [
  {
    id: "ueclid",
    slug: "ueclid",
    nameKey: "collections.items.ueclid.name", // UECLID
    descriptionKey: "collections.items.ueclid.description",
    displayOrder: 1,
  },
  {
    id: "rectangle",
    slug: "rectangle",
    nameKey: "collections.items.rectangle.name", // RECTANGLE
    descriptionKey: "collections.items.rectangle.description",
    displayOrder: 2,
  },
  {
    id: "alto",
    slug: "alto",
    nameKey: "collections.items.alto.name", // ALTO
    descriptionKey: "collections.items.alto.description",
    displayOrder: 3,
  },
  {
    id: "corner",
    slug: "corner",
    nameKey: "collections.items.corner.name", // CORNER
    descriptionKey: "collections.items.corner.description",
    displayOrder: 4,
  },
  {
    id: "new-line",
    slug: "new-line",
    nameKey: "collections.items.new-line.name", // NEW LINE
    descriptionKey: "collections.items.new-line.description",
    displayOrder: 5,
  },
  {
    id: "velion",
    slug: "velion",
    nameKey: "collections.items.velion.name", // VELION
    descriptionKey: "collections.items.velion.description",
    displayOrder: 6,
  },
  {
    id: "line",
    slug: "line",
    nameKey: "collections.items.line.name", // LINE
    descriptionKey: "collections.items.line.description",
    displayOrder: 7,
  },
  {
    id: "rift",
    slug: "rift",
    nameKey: "collections.items.rift.name", // RIFT
    descriptionKey: "collections.items.rift.description",
    displayOrder: 8,
  },
  {
    id: "genesis",
    slug: "genesis",
    nameKey: "collections.items.genesis.name", // GENESIS
    descriptionKey: "collections.items.genesis.description",
    displayOrder: 9,
  },
  {
    id: "drive",
    slug: "drive",
    nameKey: "collections.items.drive.name", // DRIVE
    descriptionKey: "collections.items.drive.description",
    displayOrder: 10,
  },
  {
    id: "art-vision",
    slug: "art-vision",
    nameKey: "collections.items.art-vision.name", // ART VISION
    descriptionKey: "collections.items.art-vision.description",
    displayOrder: 11,
  },
  {
    id: "metar",
    slug: "metar",
    nameKey: "collections.items.metar.name", // METAR
    descriptionKey: "collections.items.metar.description",
    displayOrder: 12,
  },
  {
    id: "negoziatore",
    slug: "negoziatore",
    nameKey: "collections.items.negoziatore.name", // NEGOZIATORE
    descriptionKey: "collections.items.negoziatore.description",
    displayOrder: 13,
  },
  {
    id: "vesta",
    slug: "vesta",
    nameKey: "collections.items.vesta.name", // VESTA
    descriptionKey: "collections.items.vesta.description",
    displayOrder: 14,
  },
  {
    id: "altagamma",
    slug: "altagamma",
    nameKey: "collections.items.altagamma.name", // ALTAGAMMA
    descriptionKey: "collections.items.altagamma.description",
    displayOrder: 15,
  },
  {
    id: "goliath",
    slug: "goliath",
    nameKey: "collections.items.goliath.name", // GOLIATH
    descriptionKey: "collections.items.goliath.description",
    displayOrder: 16,
  },
  {
    id: "quebec",
    slug: "quebec",
    nameKey: "collections.items.quebec.name", // QUEBEC
    descriptionKey: "collections.items.quebec.description",
    displayOrder: 17,
  },
  {
    id: "havana",
    slug: "havana",
    nameKey: "collections.items.havana.name", // HAVANA
    descriptionKey: "collections.items.havana.description",
    displayOrder: 18,
  },
  {
    id: "zion",
    slug: "zion",
    nameKey: "collections.items.zion.name", // ZION
    descriptionKey: "collections.items.zion.description",
    displayOrder: 19,
  },
  {
    id: "flex",
    slug: "flex",
    nameKey: "collections.items.flex.name", // FLEX
    descriptionKey: "collections.items.flex.description",
    displayOrder: 20,
  },
  {
    id: "negoziatore-lite",
    slug: "negoziatore-lite",
    nameKey: "collections.items.negoziatore-lite.name", // NEGOZIATORE LITE
    descriptionKey: "collections.items.negoziatore-lite.description",
    displayOrder: 21,
  },
  {
    id: "shift",
    slug: "shift",
    nameKey: "collections.items.shift.name", // SHIFT
    descriptionKey: "collections.items.shift.description",
    displayOrder: 22,
  },
  {
    id: "ancona",
    slug: "ancona",
    nameKey: "collections.items.ancona.name", // ANCONA
    descriptionKey: "collections.items.ancona.description",
    displayOrder: 23,
  },
  {
    id: "onix",
    slug: "onix",
    nameKey: "collections.items.onix.name", // ONIX
    descriptionKey: "collections.items.onix.description",
    displayOrder: 24,
  },
  {
    id: "loftis",
    slug: "loftis",
    nameKey: "collections.items.loftis.name", // LOFTIS
    descriptionKey: "collections.items.loftis.description",
    displayOrder: 25,
  },
  {
    id: "aesthetics",
    slug: "aesthetics",
    nameKey: "collections.items.aesthetics.name", // AESTHETICS
    descriptionKey: "collections.items.aesthetics.description",
    displayOrder: 26,
  },
  {
    id: "idea",
    slug: "idea",
    nameKey: "collections.items.idea.name", // IDEA
    descriptionKey: "collections.items.idea.description",
    displayOrder: 27,
  },
  {
    id: "ergoline",
    slug: "ergoline",
    nameKey: "collections.items.ergoline.name", // ERGOLINE
    descriptionKey: "collections.items.ergoline.description",
    displayOrder: 28,
  },
  {
    id: "tess",
    slug: "tess",
    nameKey: "collections.items.tess.name", // TESS
    descriptionKey: "collections.items.tess.description",
    displayOrder: 29,
  },
  {
    id: "beatrix",
    slug: "beatrix",
    nameKey: "collections.items.beatrix.name", // BEATRIX
    descriptionKey: "collections.items.beatrix.description",
    displayOrder: 30,
  },
  {
    id: "deco-raft",
    slug: "deco-raft",
    nameKey: "collections.items.deco-raft.name", // DECO RAFT
    descriptionKey: "collections.items.deco-raft.description",
    displayOrder: 31,
  },
  {
    id: "operator",
    slug: "operator",
    nameKey: "collections.items.operator.name", // OPERATOR
    descriptionKey: "collections.items.operator.description",
    displayOrder: 32,
  },
  {
    id: "lounge",
    slug: "lounge",
    nameKey: "collections.items.lounge.name", // LOUNGE
    descriptionKey: "collections.items.lounge.description",
    displayOrder: 33,
  },
  {
    id: "parametrium",
    slug: "parametrium",
    nameKey: "collections.items.parametrium.name", // PARAMETRIUM
    descriptionKey: "collections.items.parametrium.description",
    displayOrder: 34,
  },
  {
    id: "gau",
    slug: "gau",
    nameKey: "collections.items.gau.name", // GAU
    descriptionKey: "collections.items.gau.description",
    displayOrder: 35,
  },
  {
    id: "click",
    slug: "click",
    nameKey: "collections.items.click.name", // CLICK
    descriptionKey: "collections.items.click.description",
    displayOrder: 36,
  },
  {
    id: "zeo",
    slug: "zeo",
    nameKey: "collections.items.zeo.name", // ZEO
    descriptionKey: "collections.items.zeo.description",
    displayOrder: 37,
  },
  {
    id: "stian",
    slug: "stian",
    nameKey: "collections.items.stian.name", // STIAN
    descriptionKey: "collections.items.stian.description",
    displayOrder: 38,
  },
  {
    id: "click-lite",
    slug: "click-lite",
    nameKey: "collections.items.click-lite.name", // CLICK LITE
    descriptionKey: "collections.items.click-lite.description",
    displayOrder: 39,
  },
  {
    id: "turn",
    slug: "turn",
    nameKey: "collections.items.turn.name", // TURN
    descriptionKey: "collections.items.turn.description",
    displayOrder: 40,
  },
  {
    id: "dom",
    slug: "dom",
    nameKey: "collections.items.dom.name", // DOM
    descriptionKey: "collections.items.dom.description",
    displayOrder: 41,
  },
  {
    id: "meinposten",
    slug: "meinposten",
    nameKey: "collections.items.meinposten.name", // MEINPOSTEN
    descriptionKey: "collections.items.meinposten.description",
    displayOrder: 42,
  },
  {
    id: "moble",
    slug: "moble",
    nameKey: "collections.items.moble.name", // MOBLE
    descriptionKey: "collections.items.moble.description",
    displayOrder: 43,
  },
  {
    id: "cocktail",
    slug: "cocktail",
    nameKey: "collections.items.cocktail.name", // COCKTAIL
    descriptionKey: "collections.items.cocktail.description",
    displayOrder: 44,
  },
  {
    id: "globb",
    slug: "globb",
    nameKey: "collections.items.globb.name", // GLOBB
    descriptionKey: "collections.items.globb.description",
    displayOrder: 45,
  },
  {
    id: "malm",
    slug: "malm",
    nameKey: "collections.items.malm.name", // MALM
    descriptionKey: "collections.items.malm.description",
    displayOrder: 46,
  },
  {
    id: "cozy",
    slug: "cozy",
    nameKey: "collections.items.cozy.name", // COZY
    descriptionKey: "collections.items.cozy.description",
    displayOrder: 47,
  },
  {
    id: "fiona",
    slug: "fiona",
    nameKey: "collections.items.fiona.name", // FIONA
    descriptionKey: "collections.items.fiona.description",
    displayOrder: 48,
  },
  {
    id: "dilia",
    slug: "dilia",
    nameKey: "collections.items.dilia.name", // DILIA
    descriptionKey: "collections.items.dilia.description",
    displayOrder: 49,
  },
  {
    id: "mia",
    slug: "mia",
    nameKey: "collections.items.mia.name", // MIA
    descriptionKey: "collections.items.mia.description",
    displayOrder: 50,
  },
  {
    id: "sweet",
    slug: "sweet",
    nameKey: "collections.items.sweet.name", // SWEET
    descriptionKey: "collections.items.sweet.description",
    displayOrder: 51,
  },
  {
    id: "lego",
    slug: "lego",
    nameKey: "collections.items.lego.name", // LEGO
    descriptionKey: "collections.items.lego.description",
    displayOrder: 52,
  },
];

