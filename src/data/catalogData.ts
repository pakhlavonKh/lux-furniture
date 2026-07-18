// CatalogData.ts
import armchairImage from "@/assets/product-armchair.jpg";
import diningTableImage from "@/assets/product-dining-table.jpg";
import lampImage from "@/assets/product-lamp.jpg";
import shelvingImg from "@/assets/product-console.jpg";
import kitchenImg from "@/assets/product-dining-table.jpg";
import gardenImg from "@/assets/collection-living.jpg";
import officeImg from "@/assets/product-armchair.jpg";
import childrenImg from "@/assets/product-bed.jpg";
import industrialImg from "@/assets/product-sofa.jpg";
import accessoriesImg from "@/assets/product-lamp.jpg";
import altoCol from "@/assets/alto/altoCol.png";
import genesisCol from "@/assets/genesis/genesis-series-of-furniture-collection-addapting-uzbekistan-02.png";
import artVisionCol from "@/assets/artVision/myarchitectai_je69yzd9a3_sd.webp";
import driveCol from "@/assets/drive/driveCol.png";
import metarCol from "@/assets/metar/metarCol.png";
import negoziatoreCol from "@/assets/negoziatore/negoziatoreCol.png";


const CATALOG_STOCK_KEY = "catalogStockState";

// ============ IMAGE LOADING ============
interface ImageSources {
  webp?: string;
  fallback: string;
}

// Glob all images from assets folder and subfolders
const itemsImg = import.meta.glob("../assets/**/*.{png,jpg,jpeg,webp}", {
  eager: true,
}) as Record<string, { default: string }>;

/**
 * Find and return image sources by basename
 * Automatically searches through all assets subfolders
 * @param basename - Image filename without extension (e.g., "aria-lounge" or with extension "aria-lounge.jpg")
 * @returns ImageSources with webp and fallback paths
 * @example
 * const images = getImageSources("aria-lounge");
 * const images = getImageSources("product-lamp.jpg");
 */
export function getImageSources(basename: string): ImageSources {
  if (!basename) return { webp: undefined, fallback: "" };

  // Remove extension if provided
  const nameWithoutExt = basename.replace(/\.(webp|jpg|jpeg|png)$/i, "");

  // Search through all loaded images to find matching basename
  let webp: string | undefined;
  let fallback: string | undefined;

  for (const [path, module] of Object.entries(itemsImg)) {
    const imageUrl = module.default;

    // Extract filename from path
    const filename = path.split("/").pop() || "";
    const filenameWithoutExt = filename.replace(/\.(webp|jpg|jpeg|png)$/i, "");

    // Match based on basename (case-insensitive)
    if (filenameWithoutExt.toLowerCase() === nameWithoutExt.toLowerCase()) {
      if (filename.endsWith(".webp")) {
        webp = imageUrl;
      } else if (
        filename.endsWith(".jpg") ||
        filename.endsWith(".jpeg") ||
        filename.endsWith(".png")
      ) {
        fallback = imageUrl;
      }
    }
  }

  return {
    webp,
    fallback: fallback || webp || "",
  };
}

/**
 * Get the fallback image URL for a product
 * Use this directly in img src when you have a product image name
 * @param imageName - Image filename without extension
 * @returns The image URL or empty string if not found
 * @example
 * <img src={getImageUrl("Art_0002")} alt="product" />
 */
export function getImageUrl(imageName: string): string {
  return getImageSources(imageName).fallback;
}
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
const categories: CatalogCategory[] = [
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
const subcategories: CatalogSubcategory[] = [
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
const collections: CatalogCollection[] = [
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

// ============ PRODUCTS ============
const products: CatalogProduct[] = [
  // Стол письменный | series: UECLID | source sheet section: board
  {
    id: "1",
    slug: "stol-pismennyy-ueclid-1",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.1.name",
    descriptionKey: "products.catalog.items.1.description",
    shortDescriptionKey: "products.catalog.items.1.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TBL-L16-1809075",
    sizes: ["1800*900*750", "2000*900*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "1-1",
        size: "1800*900*750",
        material: "ЛДСП",
        sku: "OFF-EUC-TBL-L16-1809075-V1",
      },
      {
        id: "1-2",
        size: "2000*900*750",
        material: "ЛДСП",
        sku: "OFF-EUC-TBL-L16-1809075-V2",
      },
      {
        id: "1-3",
        size: "1800*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBL-L16-1809075-V3",
      },
      {
        id: "1-4",
        size: "2000*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBL-L16-1809075-V4",
      },
    ],
  },
  // Брифинг-приставка | series: UECLID | source sheet section: board
  {
    id: "2",
    slug: "brifing-pristavka-ueclid-2",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.2.name",
    descriptionKey: "products.catalog.items.2.description",
    shortDescriptionKey: "products.catalog.items.2.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TBA-L16-1206075",
    sizes: ["1200*600*750", "1400*800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "2-1",
        size: "1200*600*750",
        material: "ЛДСП",
        sku: "OFF-EUC-TBA-L16-1206075-V1",
      },
      {
        id: "2-2",
        size: "1400*800*750",
        material: "ЛДСП",
        sku: "OFF-EUC-TBA-L16-1206075-V2",
      },
      {
        id: "2-3",
        size: "1200*600*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBA-L16-1206075-V3",
      },
      {
        id: "2-4",
        size: "1400*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBA-L16-1206075-V4",
      },
    ],
  },
  // Стол для переговоров | series: UECLID | source sheet section: board
  {
    id: "3",
    slug: "stol-dlya-peregovorov-ueclid-3",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.3.name",
    descriptionKey: "products.catalog.items.3.description",
    shortDescriptionKey: "products.catalog.items.3.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TMT-L16-22010075",
    sizes: ["2200*1000*750", "1400*1000*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "3-1",
        size: "2200*1000*750",
        material: "ЛДСП",
        sku: "OFF-EUC-TMT-L16-22010075-V1",
      },
      {
        id: "3-2",
        size: "1400*1000*750",
        material: "ЛДСП",
        sku: "OFF-EUC-TMT-L16-22010075-V2",
      },
      {
        id: "3-3",
        size: "2200*1000*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TMT-L16-22010075-V3",
      },
      {
        id: "3-4",
        size: "1400*1000*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TMT-L16-22010075-V4",
      },
    ],
  },
  // Кофейный столик | series: UECLID | source sheet section: board
  {
    id: "4",
    slug: "kofeynyy-stolik-ueclid-4",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.4.name",
    descriptionKey: "products.catalog.items.4.description",
    shortDescriptionKey: "products.catalog.items.4.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CST-L16-1206045",
    size: "1200*600*450",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "4-1",
        size: "1200*600*450",
        material: "ЛДСП",
        sku: "OFF-EUC-CST-L16-1206045-V1",
      },
      {
        id: "4-2",
        size: "1200*600*450",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CST-L16-1206045-V2",
      },
    ],
  },
  // Тумба мобильная (ниша и 2 ящика) | series: UECLID | source sheet section: board
  {
    id: "5",
    slug: "tumba-mobilnaya-nisha-i-2-yaschika-ueclid-5",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.5.name",
    descriptionKey: "products.catalog.items.5.description",
    shortDescriptionKey: "products.catalog.items.5.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TBM-L16-1-434560",
    size: "430*450*600",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "5-1",
        size: "430*450*600",
        material: "ЛДСП",
        sku: "OFF-EUC-TBM-L16-1-434560-V1",
      },
      {
        id: "5-2",
        size: "430*450*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBM-L16-1-434560-V2",
      },
    ],
  },
  // Тумба мобильная (3 ящика) | series: UECLID | source sheet section: board
  {
    id: "6",
    slug: "tumba-mobilnaya-3-yaschika-ueclid-6",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.6.name",
    descriptionKey: "products.catalog.items.6.description",
    shortDescriptionKey: "products.catalog.items.6.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TBM-L16-2-434560",
    size: "430*450*600",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "6-1",
        size: "430*450*600",
        material: "ЛДСП",
        sku: "OFF-EUC-TBM-L16-2-434560-V1",
      },
      {
        id: "6-2",
        size: "430*450*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBM-L16-2-434560-V2",
      },
    ],
  },
  // Тумба с нишей | series: UECLID | source sheet section: board
  {
    id: "7",
    slug: "tumba-s-nishey-ueclid-7",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.7.name",
    descriptionKey: "products.catalog.items.7.description",
    shortDescriptionKey: "products.catalog.items.7.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TBA-L16-434560",
    sizes: ["430*450*600", "900*450*740"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "7-1",
        size: "430*450*600",
        material: "ЛДСП",
        sku: "OFF-EUC-TBA-L16-434560-V1",
      },
      {
        id: "7-2",
        size: "900*450*740",
        material: "ЛДСП",
        sku: "OFF-EUC-TBA-L16-434560-V2",
      },
      {
        id: "7-3",
        size: "430*450*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBA-L16-434560-V3",
      },
      {
        id: "7-4",
        size: "900*450*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBA-L16-434560-V4",
      },
    ],
  },
  // Приставная тумба | series: UECLID | source sheet section: board
  {
    id: "8",
    slug: "pristavnaya-tumba-ueclid-8",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.8.name",
    descriptionKey: "products.catalog.items.8.description",
    shortDescriptionKey: "products.catalog.items.8.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-TBA-L16-1504560-01",
    size: "1500*450*600",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "8-1",
        size: "1500*450*600",
        material: "ЛДСП",
        sku: "OFF-EUC-TBA-L16-1504560-01-V1",
      },
      {
        id: "8-2",
        size: "1500*450*600",
        material: "ЛДСП",
        sku: "OFF-EUC-TBA-L16-1504560-01-V2",
      },
      {
        id: "8-3",
        size: "1500*450*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBA-L16-1504560-01-V3",
      },
      {
        id: "8-4",
        size: "1500*450*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-TBA-L16-1504560-01-V4",
      },
    ],
  },
  // Греденция (3 двери) | series: UECLID | source sheet section: board
  {
    id: "9",
    slug: "gredentsiya-3-dveri-ueclid-9",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.9.name",
    descriptionKey: "products.catalog.items.9.description",
    shortDescriptionKey: "products.catalog.items.9.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-GRD-L16-1-1354574",
    size: "1350*450*740",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "9-1",
        size: "1350*450*740",
        material: "ЛДСП",
        sku: "OFF-EUC-GRD-L16-1-1354574-V1",
      },
      {
        id: "9-2",
        size: "1350*450*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-GRD-L16-1-1354574-V2",
      },
    ],
  },
  // Греденция (2 двери с нишами) | series: UECLID | source sheet section: board
  {
    id: "10",
    slug: "gredentsiya-2-dveri-s-nishami-ueclid-10",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.10.name",
    descriptionKey: "products.catalog.items.10.description",
    shortDescriptionKey: "products.catalog.items.10.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-GRD-L16-2-1354574",
    size: "1350*450*740",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "10-1",
        size: "1350*450*740",
        material: "ЛДСП",
        sku: "OFF-EUC-GRD-L16-2-1354574-V1",
      },
      {
        id: "10-2",
        size: "1350*450*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-GRD-L16-2-1354574-V2",
      },
    ],
  },
  // Греденция (2 двери с 3 ящиками) | series: UECLID | source sheet section: board
  {
    id: "11",
    slug: "gredentsiya-2-dveri-s-3-yaschikami-ueclid-11",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.11.name",
    descriptionKey: "products.catalog.items.11.description",
    shortDescriptionKey: "products.catalog.items.11.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-GRD-L16-3-1354574",
    size: "1350*450*740",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "11-1",
        size: "1350*450*740",
        material: "ЛДСП",
        sku: "OFF-EUC-GRD-L16-3-1354574-V1",
      },
      {
        id: "11-2",
        size: "1350*450*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-GRD-L16-3-1354574-V2",
      },
    ],
  },
  // Греденция (3 двери) с нишей | series: UECLID | source sheet section: board
  {
    id: "12",
    slug: "gredentsiya-3-dveri-s-nishey-ueclid-12",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.12.name",
    descriptionKey: "products.catalog.items.12.description",
    shortDescriptionKey: "products.catalog.items.12.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-GRD-L16-1354574",
    size: "1350*450*740",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "12-1",
        size: "1350*450*740",
        material: "ЛДСП",
        sku: "OFF-EUC-GRD-L16-1354574-V1",
      },
      {
        id: "12-2",
        size: "1350*450*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-GRD-L16-1354574-V2",
      },
    ],
  },
  // Шкаф стеллаж (малый) | series: UECLID | source sheet section: board
  {
    id: "13",
    slug: "shkaf-stellazh-malyy-ueclid-13",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.13.name",
    descriptionKey: "products.catalog.items.13.description",
    shortDescriptionKey: "products.catalog.items.13.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBD-L16-1354586",
    size: "1350*450*860",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "13-1",
        size: "1350*450*860",
        material: "ЛДСП",
        sku: "OFF-EUC-CBD-L16-1354586-V1",
      },
      {
        id: "13-2",
        size: "1350*450*860",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBD-L16-1354586-V2",
      },
    ],
  },
  // Шкаф стеллаж (средний) | series: UECLID | source sheet section: board
  {
    id: "14",
    slug: "shkaf-stellazh-sredniy-ueclid-14",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.14.name",
    descriptionKey: "products.catalog.items.14.description",
    shortDescriptionKey: "products.catalog.items.14.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBD-L16-13545125",
    size: "1350*450*1250",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "14-1",
        size: "1350*450*1250",
        material: "ЛДСП",
        sku: "OFF-EUC-CBD-L16-13545125-V1",
      },
      {
        id: "14-2",
        size: "1350*450*1250",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBD-L16-13545125-V2",
      },
    ],
  },
  // Шкаф стеллаж (большой) | series: UECLID | source sheet section: board
  {
    id: "15",
    slug: "shkaf-stellazh-bolshoy-ueclid-15",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.15.name",
    descriptionKey: "products.catalog.items.15.description",
    shortDescriptionKey: "products.catalog.items.15.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBD-L16-13545165",
    size: "1350*450*1650",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "15-1",
        size: "1350*450*1650",
        material: "ЛДСП",
        sku: "OFF-EUC-CBD-L16-13545165-V1",
      },
      {
        id: "15-2",
        size: "1350*450*1650",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBD-L16-13545165-V2",
      },
    ],
  },
  // Гардероб с секцией | series: UECLID | source sheet section: board
  {
    id: "16",
    slug: "garderob-s-sektsiey-ueclid-16",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.16.name",
    descriptionKey: "products.catalog.items.16.description",
    shortDescriptionKey: "products.catalog.items.16.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBW-L16-13545205",
    size: "1350*450*2050",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "16-1",
        size: "1350*450*2050",
        material: "ЛДСП",
        sku: "OFF-EUC-CBW-L16-13545205-V1",
      },
      {
        id: "16-2",
        size: "1350*450*2050",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBW-L16-13545205-V2",
      },
    ],
  },
  // Шкаф для одежды | series: UECLID | source sheet section: board
  {
    id: "17",
    slug: "shkaf-dlya-odezhdy-ueclid-17",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.17.name",
    descriptionKey: "products.catalog.items.17.description",
    shortDescriptionKey: "products.catalog.items.17.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBW-L16-9045205",
    size: "900*450*2056",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "17-1",
        size: "900*450*2056",
        material: "ЛДСП",
        sku: "OFF-EUC-CBW-L16-9045205-V1",
      },
      {
        id: "17-2",
        size: "900*450*2056",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBW-L16-9045205-V2",
      },
    ],
  },
  // Шкаф для документов | series: UECLID | source sheet section: board
  {
    id: "18",
    slug: "shkaf-dlya-dokumentov-ueclid-18",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.18.name",
    descriptionKey: "products.catalog.items.18.description",
    shortDescriptionKey: "products.catalog.items.18.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBD-L16-1-9045205",
    size: "900*450*2056",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "18-1",
        size: "900*450*2056",
        material: "ЛДСП",
        sku: "OFF-EUC-CBD-L16-1-9045205-V1",
      },
      {
        id: "18-2",
        size: "900*450*2056",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBD-L16-1-9045205-V2",
      },
    ],
  },
  // Шкаф для документов (AL фасад) | series: UECLID | source sheet section: board
  {
    id: "19",
    slug: "shkaf-dlya-dokumentov-al-fasad-ueclid-19",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["ueclid"],
    images: [],
    nameKey: "products.catalog.items.19.name",
    descriptionKey: "products.catalog.items.19.description",
    shortDescriptionKey: "products.catalog.items.19.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-EUC-CBD-L16-2-9045205",
    size: "900*450*2056",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "19-1",
        size: "900*450*2056",
        material: "ЛДСП",
        sku: "OFF-EUC-CBD-L16-2-9045205-V1",
      },
      {
        id: "19-2",
        size: "900*450*2056",
        material: "ЛМДФ/МДФ",
        sku: "OFF-EUC-CBD-L16-2-9045205-V2",
      },
    ],
  },
  // Стол письменный | series: RECTANGLE | source sheet section: board
  {
    id: "20",
    slug: "stol-pismennyy-rectangle-20",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.20.name",
    descriptionKey: "products.catalog.items.20.description",
    shortDescriptionKey: "products.catalog.items.20.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-TBL-L16-1-1808575-01",
    sizes: ["1800*850*750", "2000*850*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "20-1",
        size: "1800*850*750",
        material: "ЛДСП",
        sku: "OFF-REC-TBL-L16-1-1808575-01-V1",
      },
      {
        id: "20-2",
        size: "2000*850*750",
        material: "ЛДСП",
        sku: "OFF-REC-TBL-L16-1-1808575-01-V2",
      },
      {
        id: "20-3",
        size: "1800*850*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBL-L16-1-1808575-01-V3",
      },
      {
        id: "20-4",
        size: "2000*850*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBL-L16-1-1808575-01-V4",
      },
    ],
  },
  // Стол с тумбой | series: RECTANGLE | source sheet section: board
  {
    id: "21",
    slug: "stol-s-tumboy-rectangle-21",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.21.name",
    descriptionKey: "products.catalog.items.21.description",
    shortDescriptionKey: "products.catalog.items.21.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-TBL-L16-1-1808575-02",
    sizes: ["1800*850*750", "2000*850*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "21-1",
        size: "1800*850*750",
        material: "ЛДСП",
        sku: "OFF-REC-TBL-L16-1-1808575-02-V1",
      },
      {
        id: "21-2",
        size: "2000*850*750",
        material: "ЛДСП",
        sku: "OFF-REC-TBL-L16-1-1808575-02-V2",
      },
      {
        id: "21-3",
        size: "1800*850*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBL-L16-1-1808575-02-V3",
      },
      {
        id: "21-4",
        size: "2000*850*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBL-L16-1-1808575-02-V4",
      },
    ],
  },
  // Брифинг-приставка | series: RECTANGLE | source sheet section: board
  {
    id: "22",
    slug: "brifing-pristavka-rectangle-22",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.22.name",
    descriptionKey: "products.catalog.items.22.description",
    shortDescriptionKey: "products.catalog.items.22.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-TBA-L16-955075",
    sizes: ["950*500*750", "1300*850*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "22-1",
        size: "950*500*750",
        material: "ЛДСП",
        sku: "OFF-REC-TBA-L16-955075-V1",
      },
      {
        id: "22-2",
        size: "1300*850*750",
        material: "ЛДСП",
        sku: "OFF-REC-TBA-L16-955075-V2",
      },
      {
        id: "22-3",
        size: "950*500*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBA-L16-955075-V3",
      },
      {
        id: "22-4",
        size: "1300*850*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBA-L16-955075-V4",
      },
    ],
  },
  // Стол для переговоров | series: RECTANGLE | source sheet section: board
  {
    id: "23",
    slug: "stol-dlya-peregovorov-rectangle-23",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.23.name",
    descriptionKey: "products.catalog.items.23.description",
    shortDescriptionKey: "products.catalog.items.23.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-TMT-L16-24014075",
    sizes: ["2400*1400*750", "4000*1400*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "23-1",
        size: "2400*1400*750",
        material: "ЛДСП",
        sku: "OFF-REC-TMT-L16-24014075-V1",
      },
      {
        id: "23-2",
        size: "4000*1400*750",
        material: "ЛДСП",
        sku: "OFF-REC-TMT-L16-24014075-V2",
      },
      {
        id: "23-3",
        size: "2400*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TMT-L16-24014075-V3",
      },
      {
        id: "23-4",
        size: "4000*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TMT-L16-24014075-V4",
      },
    ],
  },
  // Кофейный столик | series: RECTANGLE | source sheet section: board
  {
    id: "24",
    slug: "kofeynyy-stolik-rectangle-24",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.24.name",
    descriptionKey: "products.catalog.items.24.description",
    shortDescriptionKey: "products.catalog.items.24.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-CST-L16-1005060",
    size: "1000*500*600",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "24-1",
        size: "1000*500*600",
        material: "ЛДСП",
        sku: "OFF-REC-CST-L16-1005060-V1",
      },
      {
        id: "24-2",
        size: "1000*500*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-CST-L16-1005060-V2",
      },
    ],
  },
  // Тумба мобильная (3 ящика) | series: RECTANGLE | source sheet section: board
  {
    id: "25",
    slug: "tumba-mobilnaya-3-yaschika-rectangle-25",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.25.name",
    descriptionKey: "products.catalog.items.25.description",
    shortDescriptionKey: "products.catalog.items.25.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-TBM-L16-505060",
    size: "500*500*600",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "25-1",
        size: "500*500*600",
        material: "ЛДСП",
        sku: "OFF-REC-TBM-L16-505060-V1",
      },
      {
        id: "25-2",
        size: "500*500*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBM-L16-505060-V2",
      },
    ],
  },
  // Приставная тумба | series: RECTANGLE | source sheet section: board
  {
    id: "26",
    slug: "pristavnaya-tumba-rectangle-26",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.26.name",
    descriptionKey: "products.catalog.items.26.description",
    shortDescriptionKey: "products.catalog.items.26.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-TBA-L16-1565069",
    size: "1560*500*690",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "26-1",
        size: "1560*500*690",
        material: "ЛДСП",
        sku: "OFF-REC-TBA-L16-1565069-V1",
      },
      {
        id: "26-2",
        size: "1560*500*690",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-TBA-L16-1565069-V2",
      },
    ],
  },
  // Греденция (4 двери) | series: RECTANGLE | source sheet section: board
  {
    id: "27",
    slug: "gredentsiya-4-dveri-rectangle-27",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.27.name",
    descriptionKey: "products.catalog.items.27.description",
    shortDescriptionKey: "products.catalog.items.27.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-GRD-L16-1-20850119",
    size: "2080*500*1190",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "27-1",
        size: "2080*500*1190",
        material: "ЛДСП",
        sku: "OFF-REC-GRD-L16-1-20850119-V1",
      },
      {
        id: "27-2",
        size: "2080*500*1190",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-GRD-L16-1-20850119-V2",
      },
    ],
  },
  // Греденция (открытая, 4 отсека) | series: RECTANGLE | source sheet section: board
  {
    id: "28",
    slug: "gredentsiya-otkrytaya-4-otseka-rectangle-28",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.28.name",
    descriptionKey: "products.catalog.items.28.description",
    shortDescriptionKey: "products.catalog.items.28.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-GRD-L16-2-20850119",
    size: "2080*500*1190",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "28-1",
        size: "2080*500*1190",
        material: "ЛДСП",
        sku: "OFF-REC-GRD-L16-2-20850119-V1",
      },
      {
        id: "28-2",
        size: "2080*500*1190",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-GRD-L16-2-20850119-V2",
      },
    ],
  },
  // Шкаф офисный | series: RECTANGLE | source sheet section: board
  {
    id: "29",
    slug: "shkaf-ofisnyy-rectangle-29",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.29.name",
    descriptionKey: "products.catalog.items.29.description",
    shortDescriptionKey: "products.catalog.items.29.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-CBD-L16-1-18050185",
    size: "1800*500*1850",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "29-1",
        size: "1800*500*1850",
        material: "ЛДСП",
        sku: "OFF-REC-CBD-L16-1-18050185-V1",
      },
      {
        id: "29-2",
        size: "1800*500*1850",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-CBD-L16-1-18050185-V2",
      },
    ],
  },
  // Шкаф стеллаж | series: RECTANGLE | source sheet section: board
  {
    id: "30",
    slug: "shkaf-stellazh-rectangle-30",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["rectangle"],
    images: [],
    nameKey: "products.catalog.items.30.name",
    descriptionKey: "products.catalog.items.30.description",
    shortDescriptionKey: "products.catalog.items.30.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-REC-CBD-L16-2-18050185",
    size: "1800*500*1850",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "30-1",
        size: "1800*500*1850",
        material: "ЛДСП",
        sku: "OFF-REC-CBD-L16-2-18050185-V1",
      },
      {
        id: "30-2",
        size: "1800*500*1850",
        material: "ЛМДФ/МДФ",
        sku: "OFF-REC-CBD-L16-2-18050185-V2",
      },
    ],
  },
  // Стол офисный | series: ALTO | source sheet section: board
  {
    id: "31",
    slug: "stol-ofisnyy-alto-31",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.31.name",
    descriptionKey: "products.catalog.items.31.description",
    shortDescriptionKey: "products.catalog.items.31.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-TBL-L16-1609075",
    sizes: ["1600*900*750", "1800*900*750", "2000*900*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "31-1",
        size: "1600*900*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-1609075-V1",
      },
      {
        id: "31-2",
        size: "1800*900*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-1609075-V2",
      },
      {
        id: "31-3",
        size: "2000*900*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-1609075-V3",
      },
      {
        id: "31-4",
        size: "1600*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-1609075-V4",
      },
      {
        id: "31-5",
        size: "1800*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-1609075-V5",
      },
      {
        id: "31-6",
        size: "2000*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-1609075-V6",
      },
    ],
  },
  // Стол на опорной тумбе | series: ALTO | source sheet section: board
  {
    id: "32",
    slug: "stol-na-opornoy-tumbe-alto-32",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.32.name",
    descriptionKey: "products.catalog.items.32.description",
    shortDescriptionKey: "products.catalog.items.32.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-TBL-L16-17516075",
    sizes: ["1750*1600*750", "1900*1600*750", "1900*1800*750", "2100*1800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "32-1",
        size: "1750*1600*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-17516075-V1",
      },
      {
        id: "32-2",
        size: "1900*1600*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-17516075-V2",
      },
      {
        id: "32-3",
        size: "1900*1800*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-17516075-V3",
      },
      {
        id: "32-4",
        size: "2100*1800*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBL-L16-17516075-V4",
      },
      {
        id: "32-5",
        size: "1750*1600*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-17516075-V5",
      },
      {
        id: "32-6",
        size: "1900*1600*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-17516075-V6",
      },
      {
        id: "32-7",
        size: "1900*1800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-17516075-V7",
      },
      {
        id: "32-8",
        size: "2100*1800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBL-L16-17516075-V8",
      },
    ],
  },
  // Приставной стол | series: ALTO | source sheet section: board
  {
    id: "33",
    slug: "pristavnoy-stol-alto-33",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.33.name",
    descriptionKey: "products.catalog.items.33.description",
    shortDescriptionKey: "products.catalog.items.33.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-TBA-L16-1207075",
    size: "1200*700*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "33-1",
        size: "1200*700*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TBA-L16-1207075-V1",
      },
      {
        id: "33-2",
        size: "1200*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBA-L16-1207075-V2",
      },
    ],
  },
  // Стол для переговоров | series: ALTO | source sheet section: board
  {
    id: "34",
    slug: "stol-dlya-peregovorov-alto-34",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.34.name",
    descriptionKey: "products.catalog.items.34.description",
    shortDescriptionKey: "products.catalog.items.34.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-TMT-L16-12012075",
    size: "1200*1200*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "34-1",
        size: "1200*1200*750",
        material: "ЛДСП",
        sku: "OFF-ALT-TMT-L16-12012075-V1",
      },
      {
        id: "34-2",
        size: "1200*1200*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TMT-L16-12012075-V2",
      },
    ],
  },
  // Стол журнальный | series: ALTO | source sheet section: board
  {
    id: "35",
    slug: "stol-zhurnalnyy-alto-35",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.35.name",
    descriptionKey: "products.catalog.items.35.description",
    shortDescriptionKey: "products.catalog.items.35.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CST-L16-1005050",
    size: "1000*500*500",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "35-1",
        size: "1000*500*500",
        material: "ЛДСП",
        sku: "OFF-ALT-CST-L16-1005050-V1",
      },
      {
        id: "35-2",
        size: "1000*500*500",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CST-L16-1005050-V2",
      },
    ],
  },
  // Тумба мобильная | series: ALTO | source sheet section: board
  {
    id: "36",
    slug: "tumba-mobilnaya-alto-36",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.36.name",
    descriptionKey: "products.catalog.items.36.description",
    shortDescriptionKey: "products.catalog.items.36.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-TBM-L16-464564",
    size: "465*452*647",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "36-1",
        size: "465*452*647",
        material: "ЛДСП",
        sku: "OFF-ALT-TBM-L16-464564-V1",
      },
      {
        id: "36-2",
        size: "465*452*647",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBM-L16-464564-V2",
      },
    ],
  },
  // Тумба офисная | series: ALTO | source sheet section: board
  {
    id: "37",
    slug: "tumba-ofisnaya-alto-37",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.37.name",
    descriptionKey: "products.catalog.items.37.description",
    shortDescriptionKey: "products.catalog.items.37.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-TBA-L16-1724983",
    size: "1722*490*835",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "37-1",
        size: "1722*490*835",
        material: "ЛДСП",
        sku: "OFF-ALT-TBA-L16-1724983-V1",
      },
      {
        id: "37-2",
        size: "1722*490*835",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-TBA-L16-1724983-V2",
      },
    ],
  },
  // Шкаф офисный | series: ALTO | source sheet section: board
  {
    id: "38",
    slug: "shkaf-ofisnyy-alto-38",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.38.name",
    descriptionKey: "products.catalog.items.38.description",
    shortDescriptionKey: "products.catalog.items.38.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-804583",
    size: "800*456*830",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "38-1",
        size: "800*456*830",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-804583-V1",
      },
      {
        id: "38-2",
        size: "800*456*830",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-804583-V2",
      },
    ],
  },
  // Шкаф офисный (стеклянные двери) | series: ALTO | source sheet section: board
  {
    id: "39",
    slug: "shkaf-ofisnyy-steklyannye-dveri-alto-39",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.39.name",
    descriptionKey: "products.catalog.items.39.description",
    shortDescriptionKey: "products.catalog.items.39.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-1-8045120",
    size: "800*456*1200",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "39-1",
        size: "800*456*1200",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-1-8045120-V1",
      },
      {
        id: "39-2",
        size: "800*456*1200",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-1-8045120-V2",
      },
    ],
  },
  // Шкаф офисный (ниша, 2 двери) | series: ALTO | source sheet section: board
  {
    id: "40",
    slug: "shkaf-ofisnyy-nisha-2-dveri-alto-40",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.40.name",
    descriptionKey: "products.catalog.items.40.description",
    shortDescriptionKey: "products.catalog.items.40.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-2-8045120",
    size: "800*456*1200",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "40-1",
        size: "800*456*1200",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-2-8045120-V1",
      },
      {
        id: "40-2",
        size: "800*456*1200",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-2-8045120-V2",
      },
    ],
  },
  // Шкаф офисный (2 двери) | series: ALTO | source sheet section: board
  {
    id: "41",
    slug: "shkaf-ofisnyy-2-dveri-alto-41",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.41.name",
    descriptionKey: "products.catalog.items.41.description",
    shortDescriptionKey: "products.catalog.items.41.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-3-8045120",
    size: "800*456*1200",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "41-1",
        size: "800*456*1200",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-3-8045120-V1",
      },
      {
        id: "41-2",
        size: "800*456*1200",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-3-8045120-V2",
      },
    ],
  },
  // Шкаф для документов (ниша, 2 двери) | series: ALTO | source sheet section: board
  {
    id: "42",
    slug: "shkaf-dlya-dokumentov-nisha-2-dveri-alto-42",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.42.name",
    descriptionKey: "products.catalog.items.42.description",
    shortDescriptionKey: "products.catalog.items.42.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-4-8045196",
    size: "800*456*1968",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "42-1",
        size: "800*456*1968",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-4-8045196-V1",
      },
      {
        id: "42-2",
        size: "800*456*1968",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-4-8045196-V2",
      },
    ],
  },
  // Шкаф для документов (2 стекл. Двери) | series: ALTO | source sheet section: board
  {
    id: "43",
    slug: "shkaf-dlya-dokumentov-2-stekl-dveri-alto-43",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.43.name",
    descriptionKey: "products.catalog.items.43.description",
    shortDescriptionKey: "products.catalog.items.43.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-5-8045196",
    size: "800*456*1968",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "43-1",
        size: "800*456*1968",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-5-8045196-V1",
      },
      {
        id: "43-2",
        size: "800*456*1968",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-5-8045196-V2",
      },
    ],
  },
  // Шкаф для документов (ниша, 4 двери) | series: ALTO | source sheet section: board
  {
    id: "44",
    slug: "shkaf-dlya-dokumentov-nisha-4-dveri-alto-44",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.44.name",
    descriptionKey: "products.catalog.items.44.description",
    shortDescriptionKey: "products.catalog.items.44.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-6-8045196",
    size: "800*456*1968",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "44-1",
        size: "800*456*1968",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-6-8045196-V1",
      },
      {
        id: "44-2",
        size: "800*456*1968",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-6-8045196-V2",
      },
    ],
  },
  // Шкаф для документов (4 вдери) | series: ALTO | source sheet section: board
  {
    id: "45",
    slug: "shkaf-dlya-dokumentov-4-vderi-alto-45",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.45.name",
    descriptionKey: "products.catalog.items.45.description",
    shortDescriptionKey: "products.catalog.items.45.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-7-8045196",
    size: "800*456*1968",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "45-1",
        size: "800*456*1968",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-7-8045196-V1",
      },
      {
        id: "45-2",
        size: "800*456*1968",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-7-8045196-V2",
      },
    ],
  },
  // Шкаф для документов (2 двери) | series: ALTO | source sheet section: board
  {
    id: "46",
    slug: "shkaf-dlya-dokumentov-2-dveri-alto-46",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.46.name",
    descriptionKey: "products.catalog.items.46.description",
    shortDescriptionKey: "products.catalog.items.46.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBD-L16-8-8045196",
    size: "800*456*1968",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "46-1",
        size: "800*456*1968",
        material: "ЛДСП",
        sku: "OFF-ALT-CBD-L16-8-8045196-V1",
      },
      {
        id: "46-2",
        size: "800*456*1968",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBD-L16-8-8045196-V2",
      },
    ],
  },
  // Шкаф для одежды | series: ALTO | source sheet section: board
  {
    id: "47",
    slug: "shkaf-dlya-odezhdy-alto-47",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["alto"],
    images: [],
    nameKey: "products.catalog.items.47.name",
    descriptionKey: "products.catalog.items.47.description",
    shortDescriptionKey: "products.catalog.items.47.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALT-CBW-L16-8045196",
    size: "800*456*1968",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "47-1",
        size: "800*456*1968",
        material: "ЛДСП",
        sku: "OFF-ALT-CBW-L16-8045196-V1",
      },
      {
        id: "47-2",
        size: "800*456*1968",
        material: "ЛМДФ/МДФ",
        sku: "OFF-ALT-CBW-L16-8045196-V2",
      },
    ],
  },
  // Стол письменный | series: CORNER | source sheet section: board
  {
    id: "48",
    slug: "stol-pismennyy-corner-48",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.48.name",
    descriptionKey: "products.catalog.items.48.description",
    shortDescriptionKey: "products.catalog.items.48.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-TBL-L16-1609075",
    sizes: ["1600*900*750", "1800*900*750", "2000*900*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "48-1",
        size: "1600*900*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBL-L16-1609075-V1",
      },
      {
        id: "48-2",
        size: "1800*900*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBL-L16-1609075-V2",
      },
      {
        id: "48-3",
        size: "2000*900*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBL-L16-1609075-V3",
      },
      {
        id: "48-4",
        size: "1600*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBL-L16-1609075-V4",
      },
      {
        id: "48-5",
        size: "1800*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBL-L16-1609075-V5",
      },
      {
        id: "48-6",
        size: "2000*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBL-L16-1609075-V6",
      },
    ],
  },
  // Стол с тумбой | series: CORNER | source sheet section: board
  {
    id: "49",
    slug: "stol-s-tumboy-corner-49",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.49.name",
    descriptionKey: "products.catalog.items.49.description",
    shortDescriptionKey: "products.catalog.items.49.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-TBL-L16-18018075",
    sizes: ["1800*1800*750", "2000*1800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "49-1",
        size: "1800*1800*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBL-L16-18018075-V1",
      },
      {
        id: "49-2",
        size: "2000*1800*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBL-L16-18018075-V2",
      },
      {
        id: "49-3",
        size: "1800*1800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBL-L16-18018075-V3",
      },
      {
        id: "49-4",
        size: "2000*1800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBL-L16-18018075-V4",
      },
    ],
  },
  // Брифинг-приставка | series: CORNER | source sheet section: board
  {
    id: "50",
    slug: "brifing-pristavka-corner-50",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.50.name",
    descriptionKey: "products.catalog.items.50.description",
    shortDescriptionKey: "products.catalog.items.50.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-TBA-L16-808075",
    sizes: ["800*800*750", "1400*800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "50-1",
        size: "800*800*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBA-L16-808075-V1",
      },
      {
        id: "50-2",
        size: "1400*800*750",
        material: "ЛДСП",
        sku: "OFF-COR-TBA-L16-808075-V2",
      },
      {
        id: "50-3",
        size: "800*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBA-L16-808075-V3",
      },
      {
        id: "50-4",
        size: "1400*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBA-L16-808075-V4",
      },
    ],
  },
  // Стол для переговоров | series: CORNER | source sheet section: board
  {
    id: "51",
    slug: "stol-dlya-peregovorov-corner-51",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.51.name",
    descriptionKey: "products.catalog.items.51.description",
    shortDescriptionKey: "products.catalog.items.51.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-TMT-L16-18012075",
    sizes: ["1800*1200*750", "2400*1200*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "51-1",
        size: "1800*1200*750",
        material: "ЛДСП",
        sku: "OFF-COR-TMT-L16-18012075-V1",
      },
      {
        id: "51-2",
        size: "2400*1200*750",
        material: "ЛДСП",
        sku: "OFF-COR-TMT-L16-18012075-V2",
      },
      {
        id: "51-3",
        size: "1800*1200*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TMT-L16-18012075-V3",
      },
      {
        id: "51-4",
        size: "2400*1200*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TMT-L16-18012075-V4",
      },
    ],
  },
  // Кофейный столик | series: CORNER | source sheet section: board
  {
    id: "52",
    slug: "kofeynyy-stolik-corner-52",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.52.name",
    descriptionKey: "products.catalog.items.52.description",
    shortDescriptionKey: "products.catalog.items.52.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CST-L16-806045",
    size: "800*600*450",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "52-1",
        size: "800*600*450",
        material: "ЛДСП",
        sku: "OFF-COR-CST-L16-806045-V1",
      },
      {
        id: "52-2",
        size: "800*600*450",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CST-L16-806045-V2",
      },
    ],
  },
  // Тумба мобильная (3 ящика) | series: CORNER | source sheet section: board
  {
    id: "53",
    slug: "tumba-mobilnaya-3-yaschika-corner-53",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.53.name",
    descriptionKey: "products.catalog.items.53.description",
    shortDescriptionKey: "products.catalog.items.53.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-TBM-L16-484560",
    size: "480*450*600",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "53-1",
        size: "480*450*600",
        material: "ЛДСП",
        sku: "OFF-COR-TBM-L16-484560-V1",
      },
      {
        id: "53-2",
        size: "480*450*600",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBM-L16-484560-V2",
      },
    ],
  },
  // Приставная тумба | series: CORNER | source sheet section: board
  {
    id: "54",
    slug: "pristavnaya-tumba-corner-54",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.54.name",
    descriptionKey: "products.catalog.items.54.description",
    shortDescriptionKey: "products.catalog.items.54.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-TBA-L16-1304569",
    size: "1300*450*690",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "54-1",
        size: "1300*450*690",
        material: "ЛДСП",
        sku: "OFF-COR-TBA-L16-1304569-V1",
      },
      {
        id: "54-2",
        size: "1300*450*690",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-TBA-L16-1304569-V2",
      },
    ],
  },
  // Шкаф для документов (2 двери, 2 стек.) | series: CORNER | source sheet section: board
  {
    id: "55",
    slug: "shkaf-dlya-dokumentov-2-dveri-2-stek-corner-55",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.55.name",
    descriptionKey: "products.catalog.items.55.description",
    shortDescriptionKey: "products.catalog.items.55.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBD-L16-1-9045200",
    size: "900*450*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "55-1",
        size: "900*450*2000",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-1-9045200-V1",
      },
      {
        id: "55-2",
        size: "900*450*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-1-9045200-V2",
      },
    ],
  },
  // Шкаф для документов (2 стекл. двери) | series: CORNER | source sheet section: board
  {
    id: "56",
    slug: "shkaf-dlya-dokumentov-2-stekl-dveri-corner-56",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.56.name",
    descriptionKey: "products.catalog.items.56.description",
    shortDescriptionKey: "products.catalog.items.56.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBD-L16-2-9045200",
    size: "900*450*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "56-1",
        size: "900*450*2000",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-2-9045200-V1",
      },
      {
        id: "56-2",
        size: "900*450*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-2-9045200-V2",
      },
    ],
  },
  // Шкаф для документов (2 сплошн.двери) | series: CORNER | source sheet section: board
  {
    id: "57",
    slug: "shkaf-dlya-dokumentov-2-sploshn-dveri-corner-57",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.57.name",
    descriptionKey: "products.catalog.items.57.description",
    shortDescriptionKey: "products.catalog.items.57.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBD-L16-3-9045200",
    size: "900*450*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "57-1",
        size: "900*450*2000",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-3-9045200-V1",
      },
      {
        id: "57-2",
        size: "900*450*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-3-9045200-V2",
      },
    ],
  },
  // Шкаф для документов (узкий) | series: CORNER | source sheet section: board
  {
    id: "58",
    slug: "shkaf-dlya-dokumentov-uzkiy-corner-58",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.58.name",
    descriptionKey: "products.catalog.items.58.description",
    shortDescriptionKey: "products.catalog.items.58.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBD-L16-6945200",
    size: "690*450*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "58-1",
        size: "690*450*2000",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-6945200-V1",
      },
      {
        id: "58-2",
        size: "690*450*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-6945200-V2",
      },
    ],
  },
  // Шкаф для одежды | series: CORNER | source sheet section: board
  {
    id: "59",
    slug: "shkaf-dlya-odezhdy-corner-59",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.59.name",
    descriptionKey: "products.catalog.items.59.description",
    shortDescriptionKey: "products.catalog.items.59.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBW-L16-6945200",
    size: "690*450*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "59-1",
        size: "690*450*2000",
        material: "ЛДСП",
        sku: "OFF-COR-CBW-L16-6945200-V1",
      },
      {
        id: "59-2",
        size: "690*450*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBW-L16-6945200-V2",
      },
    ],
  },
  // Шкаф для документов | series: CORNER | source sheet section: board
  {
    id: "60",
    slug: "shkaf-dlya-dokumentov-corner-60",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.60.name",
    descriptionKey: "products.catalog.items.60.description",
    shortDescriptionKey: "products.catalog.items.60.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBD-L16-1-9045123-01",
    sizes: ["900*450*1230", "900*450*850"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "60-1",
        size: "900*450*1230",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-1-9045123-01-V1",
      },
      {
        id: "60-2",
        size: "900*450*850",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-1-9045123-01-V2",
      },
      {
        id: "60-3",
        size: "900*450*1230",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-1-9045123-01-V3",
      },
      {
        id: "60-4",
        size: "900*450*850",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-1-9045123-01-V4",
      },
    ],
  },
  // Шкаф для документов (стекл.двери) | series: CORNER | source sheet section: board
  {
    id: "61",
    slug: "shkaf-dlya-dokumentov-stekl-dveri-corner-61",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["corner"],
    images: [],
    nameKey: "products.catalog.items.61.name",
    descriptionKey: "products.catalog.items.61.description",
    shortDescriptionKey: "products.catalog.items.61.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-COR-CBD-L16-1-9045123-02",
    size: "900*450*1230",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "61-1",
        size: "900*450*1230",
        material: "ЛДСП",
        sku: "OFF-COR-CBD-L16-1-9045123-02-V1",
      },
      {
        id: "61-2",
        size: "900*450*1230",
        material: "ЛМДФ/МДФ",
        sku: "OFF-COR-CBD-L16-1-9045123-02-V2",
      },
    ],
  },
  // Стол письменный | series: NEW LINE | source sheet section: board
  {
    id: "62",
    slug: "stol-pismennyy-new-line-62",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.62.name",
    descriptionKey: "products.catalog.items.62.description",
    shortDescriptionKey: "products.catalog.items.62.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1809075",
    size: "1800*900*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "62-1",
        size: "1800*900*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1809075-V1",
      },
      {
        id: "62-2",
        size: "1800*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1809075-V2",
      },
    ],
  },
  // Брифинг-приставка | series: NEW LINE | source sheet section: board
  {
    id: "63",
    slug: "brifing-pristavka-new-line-63",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.63.name",
    descriptionKey: "products.catalog.items.63.description",
    shortDescriptionKey: "products.catalog.items.63.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-1008075",
    sizes: ["1000*800*750", "1400*800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "63-1",
        size: "1000*800*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-1008075-V1",
      },
      {
        id: "63-2",
        size: "1400*800*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-1008075-V2",
      },
      {
        id: "63-3",
        size: "1000*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-1008075-V3",
      },
      {
        id: "63-4",
        size: "1400*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-1008075-V4",
      },
    ],
  },
  // Стол письменный (малый) | series: NEW LINE | source sheet section: board
  {
    id: "64",
    slug: "stol-pismennyy-malyy-new-line-64",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.64.name",
    descriptionKey: "products.catalog.items.64.description",
    shortDescriptionKey: "products.catalog.items.64.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1207275-01",
    size: "1200*720*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "64-1",
        size: "1200*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1207275-01-V1",
      },
      {
        id: "64-2",
        size: "1200*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1207275-01-V2",
      },
    ],
  },
  // Стол письменный (средний) | series: NEW LINE | source sheet section: board
  {
    id: "65",
    slug: "stol-pismennyy-sredniy-new-line-65",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.65.name",
    descriptionKey: "products.catalog.items.65.description",
    shortDescriptionKey: "products.catalog.items.65.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1357275-01",
    size: "1350*720*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "65-1",
        size: "1350*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1357275-01-V1",
      },
      {
        id: "65-2",
        size: "1350*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1357275-01-V2",
      },
    ],
  },
  // Стол письменный (большой) | series: NEW LINE | source sheet section: board
  {
    id: "66",
    slug: "stol-pismennyy-bolshoy-new-line-66",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.66.name",
    descriptionKey: "products.catalog.items.66.description",
    shortDescriptionKey: "products.catalog.items.66.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1507275-01",
    size: "1500*720*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "66-1",
        size: "1500*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1507275-01-V1",
      },
      {
        id: "66-2",
        size: "1500*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1507275-01-V2",
      },
    ],
  },
  // Стол письменный (эргоном. Вырез) | series: NEW LINE | source sheet section: board
  {
    id: "67",
    slug: "stol-pismennyy-ergonom-vyrez-new-line-67",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.67.name",
    descriptionKey: "products.catalog.items.67.description",
    shortDescriptionKey: "products.catalog.items.67.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1357275-02",
    sizes: ["1350*720*750", "1500*720*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "67-1",
        size: "1350*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1357275-02-V1",
      },
      {
        id: "67-2",
        size: "1500*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1357275-02-V2",
      },
      {
        id: "67-3",
        size: "1350*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1357275-02-V3",
      },
      {
        id: "67-4",
        size: "1500*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1357275-02-V4",
      },
    ],
  },
  // Стол приставной | series: NEW LINE | source sheet section: board
  {
    id: "68",
    slug: "stol-pristavnoy-new-line-68",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.68.name",
    descriptionKey: "products.catalog.items.68.description",
    shortDescriptionKey: "products.catalog.items.68.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-905165-01",
    size: "900*510*650",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "68-1",
        size: "900*510*650",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-905165-01-V1",
      },
      {
        id: "68-2",
        size: "900*510*650",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-905165-01-V2",
      },
    ],
  },
  // Стол для переговоров | series: NEW LINE | source sheet section: board
  {
    id: "69",
    slug: "stol-dlya-peregovorov-new-line-69",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.69.name",
    descriptionKey: "products.catalog.items.69.description",
    shortDescriptionKey: "products.catalog.items.69.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TMT-L16-12075",
    sizes: ["1200*750", "2200*1200*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "69-1",
        size: "1200*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TMT-L16-12075-V1",
      },
      {
        id: "69-2",
        size: "2200*1200*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TMT-L16-12075-V2",
      },
      {
        id: "69-3",
        size: "1200*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TMT-L16-12075-V3",
      },
      {
        id: "69-4",
        size: "2200*1200*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TMT-L16-12075-V4",
      },
    ],
  },
  // Стол журнальный | series: NEW LINE | source sheet section: board
  {
    id: "70",
    slug: "stol-zhurnalnyy-new-line-70",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.70.name",
    descriptionKey: "products.catalog.items.70.description",
    shortDescriptionKey: "products.catalog.items.70.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-CST-L16-905050",
    size: "900*500*500",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "70-1",
        size: "900*500*500",
        material: "ЛДСП",
        sku: "OFF-NWL-CST-L16-905050-V1",
      },
      {
        id: "70-2",
        size: "900*500*500",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CST-L16-905050-V2",
      },
    ],
  },
  // Стол письменный (на метал.каркасе) | series: NEW LINE | source sheet section: board
  {
    id: "71",
    slug: "stol-pismennyy-na-metal-karkase-new-line-71",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.71.name",
    descriptionKey: "products.catalog.items.71.description",
    shortDescriptionKey: "products.catalog.items.71.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1207275-02",
    sizes: ["1200*720*750", "1350*720*750", "1500*720*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "71-1",
        size: "1200*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1207275-02-V1",
      },
      {
        id: "71-2",
        size: "1350*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1207275-02-V2",
      },
      {
        id: "71-3",
        size: "1500*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1207275-02-V3",
      },
      {
        id: "71-4",
        size: "1200*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1207275-02-V4",
      },
      {
        id: "71-5",
        size: "1350*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1207275-02-V5",
      },
      {
        id: "71-6",
        size: "1500*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1207275-02-V6",
      },
    ],
  },
  // Стол письменный (на мет.каркасе эрго) | series: NEW LINE | source sheet section: board
  {
    id: "72",
    slug: "stol-pismennyy-na-met-karkase-ergo-new-line-72",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.72.name",
    descriptionKey: "products.catalog.items.72.description",
    shortDescriptionKey: "products.catalog.items.72.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-1357275-03",
    sizes: ["1350*720*750", "1500*720*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "72-1",
        size: "1350*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1357275-03-V1",
      },
      {
        id: "72-2",
        size: "1500*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-1357275-03-V2",
      },
      {
        id: "72-3",
        size: "1350*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1357275-03-V3",
      },
      {
        id: "72-4",
        size: "1500*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-1357275-03-V4",
      },
    ],
  },
  // Стол бенч (на метал.каркасе) | series: NEW LINE | source sheet section: board
  {
    id: "73",
    slug: "stol-bench-na-metal-karkase-new-line-73",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.73.name",
    descriptionKey: "products.catalog.items.73.description",
    shortDescriptionKey: "products.catalog.items.73.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-12014675-01",
    sizes: ["1200*1466*750", "1350*1466*750", "1500*1466*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "73-1",
        size: "1200*1466*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-12014675-01-V1",
      },
      {
        id: "73-2",
        size: "1350*1466*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-12014675-01-V2",
      },
      {
        id: "73-3",
        size: "1500*1466*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-12014675-01-V3",
      },
      {
        id: "73-4",
        size: "1200*1466*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-12014675-01-V4",
      },
      {
        id: "73-5",
        size: "1350*1466*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-12014675-01-V5",
      },
      {
        id: "73-6",
        size: "1500*1466*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-12014675-01-V6",
      },
    ],
  },
  // Стол приставной (на метал.каркасе) | series: NEW LINE | source sheet section: board
  {
    id: "74",
    slug: "stol-pristavnoy-na-metal-karkase-new-line-74",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.74.name",
    descriptionKey: "products.catalog.items.74.description",
    shortDescriptionKey: "products.catalog.items.74.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-905165-02",
    size: "900*510*650",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "74-1",
        size: "900*510*650",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-905165-02-V1",
      },
      {
        id: "74-2",
        size: "900*510*650",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-905165-02-V2",
      },
    ],
  },
  // Стол письменный (на м/к приставной) | series: NEW LINE | source sheet section: board
  {
    id: "75",
    slug: "stol-pismennyy-na-m-k-pristavnoy-new-line-75",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.75.name",
    descriptionKey: "products.catalog.items.75.description",
    shortDescriptionKey: "products.catalog.items.75.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-1207275",
    sizes: ["1200*720*750", "1350*720*750", "1500*720*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "75-1",
        size: "1200*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-1207275-V1",
      },
      {
        id: "75-2",
        size: "1350*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-1207275-V2",
      },
      {
        id: "75-3",
        size: "1500*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-1207275-V3",
      },
      {
        id: "75-4",
        size: "1200*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-1207275-V4",
      },
      {
        id: "75-5",
        size: "1350*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-1207275-V5",
      },
      {
        id: "75-6",
        size: "1500*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-1207275-V6",
      },
    ],
  },
  // Стол приставной (на метал.каркас эрго) | series: NEW LINE | source sheet section: board
  {
    id: "76",
    slug: "stol-pristavnoy-na-metal-karkas-ergo-new-line-76",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.76.name",
    descriptionKey: "products.catalog.items.76.description",
    shortDescriptionKey: "products.catalog.items.76.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-727275",
    size: "720*720*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "76-1",
        size: "720*720*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-727275-V1",
      },
      {
        id: "76-2",
        size: "720*720*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-727275-V2",
      },
    ],
  },
  // Модуль бенч-стола (на м/к) | series: NEW LINE | source sheet section: board
  {
    id: "77",
    slug: "modul-bench-stola-na-m-k-new-line-77",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.77.name",
    descriptionKey: "products.catalog.items.77.description",
    shortDescriptionKey: "products.catalog.items.77.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBL-L16-12014675-02",
    sizes: ["1200*1466*750", "1350*1466*750", "1500*1466*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "77-1",
        size: "1200*1466*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-12014675-02-V1",
      },
      {
        id: "77-2",
        size: "1350*1466*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-12014675-02-V2",
      },
      {
        id: "77-3",
        size: "1500*1466*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBL-L16-12014675-02-V3",
      },
      {
        id: "77-4",
        size: "1200*1466*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-12014675-02-V4",
      },
      {
        id: "77-5",
        size: "1350*1466*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-12014675-02-V5",
      },
      {
        id: "77-6",
        size: "1500*1466*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBL-L16-12014675-02-V6",
      },
    ],
  },
  // Стол приставной (на метал.каркас угл) | series: NEW LINE | source sheet section: board
  {
    id: "78",
    slug: "stol-pristavnoy-na-metal-karkas-ugl-new-line-78",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.78.name",
    descriptionKey: "products.catalog.items.78.description",
    shortDescriptionKey: "products.catalog.items.78.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-1744075",
    size: "1740*406*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "78-1",
        size: "1740*406*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-1744075-V1",
      },
      {
        id: "78-2",
        size: "1740*406*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-1744075-V2",
      },
    ],
  },
  // Тумба мобильная (2 ящика) | series: NEW LINE | source sheet section: board
  {
    id: "79",
    slug: "tumba-mobilnaya-2-yaschika-new-line-79",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.79.name",
    descriptionKey: "products.catalog.items.79.description",
    shortDescriptionKey: "products.catalog.items.79.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBM-L16-405245",
    size: "406*525*452",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "79-1",
        size: "406*525*452",
        material: "ЛДСП",
        sku: "OFF-NWL-TBM-L16-405245-V1",
      },
      {
        id: "79-2",
        size: "406*525*452",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBM-L16-405245-V2",
      },
    ],
  },
  // Тумба мобильная (3 ящика) | series: NEW LINE | source sheet section: board
  {
    id: "80",
    slug: "tumba-mobilnaya-3-yaschika-new-line-80",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.80.name",
    descriptionKey: "products.catalog.items.80.description",
    shortDescriptionKey: "products.catalog.items.80.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBM-L16-405262",
    size: "406*525*620",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "80-1",
        size: "406*525*620",
        material: "ЛДСП",
        sku: "OFF-NWL-TBM-L16-405262-V1",
      },
      {
        id: "80-2",
        size: "406*525*620",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBM-L16-405262-V2",
      },
    ],
  },
  // Тумба приставная | series: NEW LINE | source sheet section: board
  {
    id: "81",
    slug: "tumba-pristavnaya-new-line-81",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.81.name",
    descriptionKey: "products.catalog.items.81.description",
    shortDescriptionKey: "products.catalog.items.81.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-405175",
    size: "406*510*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "81-1",
        size: "406*510*750",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-405175-V1",
      },
      {
        id: "81-2",
        size: "406*510*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-405175-V2",
      },
    ],
  },
  // Тумба под телефон | series: NEW LINE | source sheet section: board
  {
    id: "82",
    slug: "tumba-pod-telefon-new-line-82",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.82.name",
    descriptionKey: "products.catalog.items.82.description",
    shortDescriptionKey: "products.catalog.items.82.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-TBA-L16-805162",
    size: "800*510*620",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "82-1",
        size: "800*510*620",
        material: "ЛДСП",
        sku: "OFF-NWL-TBA-L16-805162-V1",
      },
      {
        id: "82-2",
        size: "800*510*620",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-TBA-L16-805162-V2",
      },
    ],
  },
  // Греденция | series: NEW LINE | source sheet section: board
  {
    id: "83",
    slug: "gredentsiya-new-line-83",
    categoryId: "office",
    subcategoryId: "office-credenzas",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.83.name",
    descriptionKey: "products.catalog.items.83.description",
    shortDescriptionKey: "products.catalog.items.83.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-GRD-L16-1475175",
    sizes: ["1470*510*750", "1470*510*1100"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "83-1",
        size: "1470*510*750",
        material: "ЛДСП",
        sku: "OFF-NWL-GRD-L16-1475175-V1",
      },
      {
        id: "83-2",
        size: "1470*510*1100",
        material: "ЛДСП",
        sku: "OFF-NWL-GRD-L16-1475175-V2",
      },
      {
        id: "83-3",
        size: "1470*510*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-GRD-L16-1475175-V3",
      },
      {
        id: "83-4",
        size: "1470*510*1100",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-GRD-L16-1475175-V4",
      },
    ],
  },
  // Шкаф для документов | series: NEW LINE | source sheet section: board
  {
    id: "84",
    slug: "shkaf-dlya-dokumentov-new-line-84",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.84.name",
    descriptionKey: "products.catalog.items.84.description",
    shortDescriptionKey: "products.catalog.items.84.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-CBD-L16-8037200-01",
    sizes: ["800*370*2000", "800*470*2000"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "84-1",
        size: "800*370*2000",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-8037200-01-V1",
      },
      {
        id: "84-2",
        size: "800*470*2000",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-8037200-01-V2",
      },
      {
        id: "84-3",
        size: "800*370*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-8037200-01-V3",
      },
      {
        id: "84-4",
        size: "800*470*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-8037200-01-V4",
      },
    ],
  },
  // Шкаф комбинированный (с зеркалом) | series: NEW LINE | source sheet section: board
  {
    id: "85",
    slug: "shkaf-kombinirovannyy-s-zerkalom-new-line-85",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.85.name",
    descriptionKey: "products.catalog.items.85.description",
    shortDescriptionKey: "products.catalog.items.85.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-CBD-L16-12060200",
    size: "1200*600*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "85-1",
        size: "1200*600*2000",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-12060200-V1",
      },
      {
        id: "85-2",
        size: "1200*600*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-12060200-V2",
      },
    ],
  },
  // Стеллаж-перегородка | series: NEW LINE | source sheet section: board
  {
    id: "86",
    slug: "stellazh-peregorodka-new-line-86",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.86.name",
    descriptionKey: "products.catalog.items.86.description",
    shortDescriptionKey: "products.catalog.items.86.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-CBD-L16-7251110",
    size: "720*510*1100",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "86-1",
        size: "720*510*1100",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-7251110-V1",
      },
      {
        id: "86-2",
        size: "720*510*1100",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-7251110-V2",
      },
    ],
  },
  // Стеллаж | series: NEW LINE | source sheet section: board
  {
    id: "87",
    slug: "stellazh-new-line-87",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.87.name",
    descriptionKey: "products.catalog.items.87.description",
    shortDescriptionKey: "products.catalog.items.87.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-CBD-L16-403785-01",
    sizes: ["403*370*850", "403*370*1233", "403*370*2000", "800*370*850", "800*370*1233", "800*370*2000"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "87-1",
        size: "403*370*850",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-403785-01-V1",
      },
      {
        id: "87-2",
        size: "403*370*1233",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-403785-01-V2",
      },
      {
        id: "87-3",
        size: "403*370*2000",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-403785-01-V3",
      },
      {
        id: "87-4",
        size: "800*370*850",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-403785-01-V4",
      },
      {
        id: "87-5",
        size: "800*370*1233",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-403785-01-V5",
      },
      {
        id: "87-6",
        size: "800*370*2000",
        material: "ЛДСП",
        sku: "OFF-NWL-CBD-L16-403785-01-V6",
      },
      {
        id: "87-7",
        size: "403*370*850",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-403785-01-V7",
      },
      {
        id: "87-8",
        size: "403*370*1233",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-403785-01-V8",
      },
      {
        id: "87-9",
        size: "403*370*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-403785-01-V9",
      },
      {
        id: "87-10",
        size: "800*370*850",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-403785-01-V10",
      },
      {
        id: "87-11",
        size: "800*370*1233",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-403785-01-V11",
      },
      {
        id: "87-12",
        size: "800*370*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-CBD-L16-403785-01-V12",
      },
    ],
  },
  // Подставка под системный блок | series: NEW LINE | source sheet section: board
  {
    id: "88",
    slug: "podstavka-pod-sistemnyy-blok-new-line-88",
    categoryId: "office",
    subcategoryId: "office-accessories",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.88.name",
    descriptionKey: "products.catalog.items.88.description",
    shortDescriptionKey: "products.catalog.items.88.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-ACC-L16-285015-01",
    size: "280*500*153",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "88-1",
        size: "280*500*153",
        material: "ЛДСП",
        sku: "OFF-NWL-ACC-L16-285015-01-V1",
      },
      {
        id: "88-2",
        size: "280*500*153",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-ACC-L16-285015-01-V2",
      },
    ],
  },
  // Полка для клавитуры | series: NEW LINE | source sheet section: board
  {
    id: "89",
    slug: "polka-dlya-klavitury-new-line-89",
    categoryId: "office",
    subcategoryId: "office-accessories",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.89.name",
    descriptionKey: "products.catalog.items.89.description",
    shortDescriptionKey: "products.catalog.items.89.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-ACC-L16-285015-02",
    size: "280*500*153",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "89-1",
        size: "280*500*153",
        material: "ЛДСП",
        sku: "OFF-NWL-ACC-L16-285015-02-V1",
      },
      {
        id: "89-2",
        size: "280*500*153",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-ACC-L16-285015-02-V2",
      },
    ],
  },
  // Настольный экран (перегородка) | series: NEW LINE | source sheet section: board
  {
    id: "90",
    slug: "nastolnyy-ekran-peregorodka-new-line-90",
    categoryId: "office",
    subcategoryId: "office-screens",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.90.name",
    descriptionKey: "products.catalog.items.90.description",
    shortDescriptionKey: "products.catalog.items.90.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SCR-L16-12037",
    sizes: ["1200*375", "1350*375", "1500*375", "630*445", "730*445", "630*595", "730*595"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "90-1",
        size: "1200*375",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V1",
      },
      {
        id: "90-2",
        size: "1350*375",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V2",
      },
      {
        id: "90-3",
        size: "1500*375",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V3",
      },
      {
        id: "90-4",
        size: "630*445",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V4",
      },
      {
        id: "90-5",
        size: "730*445",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V5",
      },
      {
        id: "90-6",
        size: "630*595",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V6",
      },
      {
        id: "90-7",
        size: "730*595",
        material: "ЛДСП",
        sku: "OFF-NWL-SCR-L16-12037-V7",
      },
      {
        id: "90-8",
        size: "1200*375",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V8",
      },
      {
        id: "90-9",
        size: "1350*375",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V9",
      },
      {
        id: "90-10",
        size: "1500*375",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V10",
      },
      {
        id: "90-11",
        size: "630*445",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V11",
      },
      {
        id: "90-12",
        size: "730*445",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V12",
      },
      {
        id: "90-13",
        size: "630*595",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V13",
      },
      {
        id: "90-14",
        size: "730*595",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SCR-L16-12037-V14",
      },
    ],
  },
  // Стойка ресепшен | series: NEW LINE | source sheet section: board
  {
    id: "91",
    slug: "stoyka-resepshen-new-line-91",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.91.name",
    descriptionKey: "products.catalog.items.91.description",
    shortDescriptionKey: "products.catalog.items.91.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-REC-L16-8035123",
    sizes: ["804*354*1235", "1004*354*1235", "1204*354*1235", "1404*354*1235"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "91-1",
        size: "804*354*1235",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-8035123-V1",
      },
      {
        id: "91-2",
        size: "1004*354*1235",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-8035123-V2",
      },
      {
        id: "91-3",
        size: "1204*354*1235",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-8035123-V3",
      },
      {
        id: "91-4",
        size: "1404*354*1235",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-8035123-V4",
      },
      {
        id: "91-5",
        size: "804*354*1235",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-8035123-V5",
      },
      {
        id: "91-6",
        size: "1004*354*1235",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-8035123-V6",
      },
      {
        id: "91-7",
        size: "1204*354*1235",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-8035123-V7",
      },
      {
        id: "91-8",
        size: "1404*354*1235",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-8035123-V8",
      },
    ],
  },
  // Модуль стойки ресепшен | series: NEW LINE | source sheet section: board
  {
    id: "92",
    slug: "modul-stoyki-resepshen-new-line-92",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.92.name",
    descriptionKey: "products.catalog.items.92.description",
    shortDescriptionKey: "products.catalog.items.92.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-REC-L16-3535123",
    size: "354*354*1235",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "92-1",
        size: "354*354*1235",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-3535123-V1",
      },
      {
        id: "92-2",
        size: "354*354*1235",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-3535123-V2",
      },
    ],
  },
  // Стол ресепшен | series: NEW LINE | source sheet section: board
  {
    id: "93",
    slug: "stol-resepshen-new-line-93",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.93.name",
    descriptionKey: "products.catalog.items.93.description",
    shortDescriptionKey: "products.catalog.items.93.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-REC-L16-804074",
    sizes: ["804*400*740", "1004*400*740", "1204*400*740", "1404*400*740"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "93-1",
        size: "804*400*740",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-804074-V1",
      },
      {
        id: "93-2",
        size: "1004*400*740",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-804074-V2",
      },
      {
        id: "93-3",
        size: "1204*400*740",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-804074-V3",
      },
      {
        id: "93-4",
        size: "1404*400*740",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-804074-V4",
      },
      {
        id: "93-5",
        size: "804*400*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-804074-V5",
      },
      {
        id: "93-6",
        size: "1004*400*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-804074-V6",
      },
      {
        id: "93-7",
        size: "1204*400*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-804074-V7",
      },
      {
        id: "93-8",
        size: "1404*400*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-804074-V8",
      },
    ],
  },
  // Стол ресепшен (угловой) | series: NEW LINE | source sheet section: board
  {
    id: "94",
    slug: "stol-resepshen-uglovoy-new-line-94",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.94.name",
    descriptionKey: "products.catalog.items.94.description",
    shortDescriptionKey: "products.catalog.items.94.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-REC-L16-757574",
    size: "754*754*740",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "94-1",
        size: "754*754*740",
        material: "ЛДСП",
        sku: "OFF-NWL-REC-L16-757574-V1",
      },
      {
        id: "94-2",
        size: "754*754*740",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-REC-L16-757574-V2",
      },
    ],
  },
  // Компановка комплекта мебели 1 | series: NEW LINE | source sheet section: board
  {
    id: "95",
    slug: "kompanovka-komplekta-mebeli-1-new-line-95",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.95.name",
    descriptionKey: "products.catalog.items.95.description",
    shortDescriptionKey: "products.catalog.items.95.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-01",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "95-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-01-V1",
      },
      {
        id: "95-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-01-V2",
      },
    ],
  },
  // Компановка комплекта мебели 2 | series: NEW LINE | source sheet section: board
  {
    id: "96",
    slug: "kompanovka-komplekta-mebeli-2-new-line-96",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.96.name",
    descriptionKey: "products.catalog.items.96.description",
    shortDescriptionKey: "products.catalog.items.96.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-02",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "96-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-02-V1",
      },
      {
        id: "96-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-02-V2",
      },
    ],
  },
  // Компановка комплекта мебели 3 | series: NEW LINE | source sheet section: board
  {
    id: "97",
    slug: "kompanovka-komplekta-mebeli-3-new-line-97",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.97.name",
    descriptionKey: "products.catalog.items.97.description",
    shortDescriptionKey: "products.catalog.items.97.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-03",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "97-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-03-V1",
      },
      {
        id: "97-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-03-V2",
      },
    ],
  },
  // Компановка комплекта мебели 4 | series: NEW LINE | source sheet section: board
  {
    id: "98",
    slug: "kompanovka-komplekta-mebeli-4-new-line-98",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.98.name",
    descriptionKey: "products.catalog.items.98.description",
    shortDescriptionKey: "products.catalog.items.98.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-04",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "98-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-04-V1",
      },
      {
        id: "98-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-04-V2",
      },
    ],
  },
  // Компановка комплекта мебели 5 | series: NEW LINE | source sheet section: board
  {
    id: "99",
    slug: "kompanovka-komplekta-mebeli-5-new-line-99",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.99.name",
    descriptionKey: "products.catalog.items.99.description",
    shortDescriptionKey: "products.catalog.items.99.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-05",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "99-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-05-V1",
      },
      {
        id: "99-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-05-V2",
      },
    ],
  },
  // Компановка комплекта мебели 6 | series: NEW LINE | source sheet section: board
  {
    id: "100",
    slug: "kompanovka-komplekta-mebeli-6-new-line-100",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.100.name",
    descriptionKey: "products.catalog.items.100.description",
    shortDescriptionKey: "products.catalog.items.100.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-06",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "100-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-06-V1",
      },
      {
        id: "100-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-06-V2",
      },
    ],
  },
  // Компановка комплекта мебели 7 | series: NEW LINE | source sheet section: board
  {
    id: "101",
    slug: "kompanovka-komplekta-mebeli-7-new-line-101",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.101.name",
    descriptionKey: "products.catalog.items.101.description",
    shortDescriptionKey: "products.catalog.items.101.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-07",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "101-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-07-V1",
      },
      {
        id: "101-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-07-V2",
      },
    ],
  },
  // Компановка комплекта мебели 8 | series: NEW LINE | source sheet section: board
  {
    id: "102",
    slug: "kompanovka-komplekta-mebeli-8-new-line-102",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.102.name",
    descriptionKey: "products.catalog.items.102.description",
    shortDescriptionKey: "products.catalog.items.102.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-08",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "102-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-08-V1",
      },
      {
        id: "102-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-08-V2",
      },
    ],
  },
  // Компановка комплекта мебели 9 | series: NEW LINE | source sheet section: board
  {
    id: "103",
    slug: "kompanovka-komplekta-mebeli-9-new-line-103",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["new-line"],
    images: [],
    nameKey: "products.catalog.items.103.name",
    descriptionKey: "products.catalog.items.103.description",
    shortDescriptionKey: "products.catalog.items.103.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NWL-SET-L16-09",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "103-1",
        material: "ЛДСП",
        sku: "OFF-NWL-SET-L16-09-V1",
      },
      {
        id: "103-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-NWL-SET-L16-09-V2",
      },
    ],
  },
  // Стол письменный с тумбой | series: VELION | source sheet section: board
  {
    id: "104",
    slug: "stol-pismennyy-s-tumboy-velion-104",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.104.name",
    descriptionKey: "products.catalog.items.104.description",
    shortDescriptionKey: "products.catalog.items.104.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-TBL-L16-1809075",
    sizes: ["1800*900*750", "2000*900*750", "2100*900*750", "2200*900*750", "2300*900*750", "1900*1900*750", "2100*1900*750", "2300*1900*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "104-1",
        size: "1800*900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V1",
      },
      {
        id: "104-2",
        size: "2000*900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V2",
      },
      {
        id: "104-3",
        size: "2100*900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V3",
      },
      {
        id: "104-4",
        size: "2200*900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V4",
      },
      {
        id: "104-5",
        size: "2300*900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V5",
      },
      {
        id: "104-6",
        size: "1900*1900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V6",
      },
      {
        id: "104-7",
        size: "2100*1900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V7",
      },
      {
        id: "104-8",
        size: "2300*1900*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBL-L16-1809075-V8",
      },
      {
        id: "104-9",
        size: "1800*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V9",
      },
      {
        id: "104-10",
        size: "2000*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V10",
      },
      {
        id: "104-11",
        size: "2100*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V11",
      },
      {
        id: "104-12",
        size: "2200*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V12",
      },
      {
        id: "104-13",
        size: "2300*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V13",
      },
      {
        id: "104-14",
        size: "1900*1900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V14",
      },
      {
        id: "104-15",
        size: "2100*1900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V15",
      },
      {
        id: "104-16",
        size: "2300*1900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBL-L16-1809075-V16",
      },
    ],
  },
  // Стол для переговоров | series: VELION | source sheet section: board
  {
    id: "105",
    slug: "stol-dlya-peregovorov-velion-105",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.105.name",
    descriptionKey: "products.catalog.items.105.description",
    shortDescriptionKey: "products.catalog.items.105.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-TMT-L16-22010075",
    size: "2200*1000*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "105-1",
        size: "2200*1000*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TMT-L16-22010075-V1",
      },
      {
        id: "105-2",
        size: "2200*1000*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TMT-L16-22010075-V2",
      },
    ],
  },
  // Стол приставной | series: VELION | source sheet section: board
  {
    id: "106",
    slug: "stol-pristavnoy-velion-106",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.106.name",
    descriptionKey: "products.catalog.items.106.description",
    shortDescriptionKey: "products.catalog.items.106.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-TBA-L16-12012075",
    sizes: ["1200*1200*750", "1400*700*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "106-1",
        size: "1200*1200*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBA-L16-12012075-V1",
      },
      {
        id: "106-2",
        size: "1400*700*750",
        material: "ЛДСП",
        sku: "OFF-VEL-TBA-L16-12012075-V2",
      },
      {
        id: "106-3",
        size: "1200*1200*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBA-L16-12012075-V3",
      },
      {
        id: "106-4",
        size: "1400*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBA-L16-12012075-V4",
      },
    ],
  },
  // Стол журнальный | series: VELION | source sheet section: board
  {
    id: "107",
    slug: "stol-zhurnalnyy-velion-107",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.107.name",
    descriptionKey: "products.catalog.items.107.description",
    shortDescriptionKey: "products.catalog.items.107.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CST-L16-907055",
    size: "900*700*550",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "107-1",
        size: "900*700*550",
        material: "ЛДСП",
        sku: "OFF-VEL-CST-L16-907055-V1",
      },
      {
        id: "107-2",
        size: "900*700*550",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CST-L16-907055-V2",
      },
    ],
  },
  // Стол центральный | series: VELION | source sheet section: board
  {
    id: "108",
    slug: "stol-tsentralnyy-velion-108",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.108.name",
    descriptionKey: "products.catalog.items.108.description",
    shortDescriptionKey: "products.catalog.items.108.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CST-L16-12012055",
    size: "1200*1200*550",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "108-1",
        size: "1200*1200*550",
        material: "ЛДСП",
        sku: "OFF-VEL-CST-L16-12012055-V1",
      },
      {
        id: "108-2",
        size: "1200*1200*550",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CST-L16-12012055-V2",
      },
    ],
  },
  // Тумба | series: VELION | source sheet section: board
  {
    id: "109",
    slug: "tumba-velion-109",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.109.name",
    descriptionKey: "products.catalog.items.109.description",
    shortDescriptionKey: "products.catalog.items.109.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-TBA-L16-865580",
    size: "860*550*800",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "109-1",
        size: "860*550*800",
        material: "ЛДСП",
        sku: "OFF-VEL-TBA-L16-865580-V1",
      },
      {
        id: "109-2",
        size: "860*550*800",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-TBA-L16-865580-V2",
      },
    ],
  },
  // Шкаф для документов | series: VELION | source sheet section: board
  {
    id: "110",
    slug: "shkaf-dlya-dokumentov-velion-110",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.110.name",
    descriptionKey: "products.catalog.items.110.description",
    shortDescriptionKey: "products.catalog.items.110.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-404387",
    sizes: ["400*430*781", "400*430*1517", "1600*450*1517"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "110-1",
        size: "400*430*781",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-404387-V1",
      },
      {
        id: "110-2",
        size: "400*430*1517",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-404387-V2",
      },
      {
        id: "110-3",
        size: "1600*450*1517",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-404387-V3",
      },
      {
        id: "110-4",
        size: "400*430*781",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-404387-V4",
      },
      {
        id: "110-5",
        size: "400*430*1517",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-404387-V5",
      },
      {
        id: "110-6",
        size: "1600*450*1517",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-404387-V6",
      },
    ],
  },
  // Шкаф для документов (1 дверь, 4 полок) | series: VELION | source sheet section: board
  {
    id: "111",
    slug: "shkaf-dlya-dokumentov-1-dver-4-polok-velion-111",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.111.name",
    descriptionKey: "products.catalog.items.111.description",
    shortDescriptionKey: "products.catalog.items.111.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-01",
    size: "400*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "111-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-01-V1",
      },
      {
        id: "111-2",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-01-V2",
      },
    ],
  },
  // Шкаф для документов (2 дверь, 2 полки) | series: VELION | source sheet section: board
  {
    id: "112",
    slug: "shkaf-dlya-dokumentov-2-dver-2-polki-velion-112",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.112.name",
    descriptionKey: "products.catalog.items.112.description",
    shortDescriptionKey: "products.catalog.items.112.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-02",
    size: "400*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "112-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-02-V1",
      },
      {
        id: "112-2",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-02-V2",
      },
    ],
  },
  // Шкаф для документов (1 дверь, 2 полки) | series: VELION | source sheet section: board
  {
    id: "113",
    slug: "shkaf-dlya-dokumentov-1-dver-2-polki-velion-113",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.113.name",
    descriptionKey: "products.catalog.items.113.description",
    shortDescriptionKey: "products.catalog.items.113.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-03",
    size: "400*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "113-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-03-V1",
      },
      {
        id: "113-2",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-03-V2",
      },
    ],
  },
  // Шкаф для документов (2 двери) | series: VELION | source sheet section: board
  {
    id: "114",
    slug: "shkaf-dlya-dokumentov-2-dveri-velion-114",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.114.name",
    descriptionKey: "products.catalog.items.114.description",
    shortDescriptionKey: "products.catalog.items.114.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-04",
    sizes: ["400*430*2253", "800*430*1517", "800*430*2253"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "114-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-04-V1",
      },
      {
        id: "114-2",
        size: "800*430*1517",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-04-V2",
      },
      {
        id: "114-3",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-04-V3",
      },
      {
        id: "114-4",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-04-V4",
      },
      {
        id: "114-5",
        size: "800*430*1517",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-04-V5",
      },
      {
        id: "114-6",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-04-V6",
      },
    ],
  },
  // Шкаф для документов (1 дверь, 1 ал. Проф) | series: VELION | source sheet section: board
  {
    id: "115",
    slug: "shkaf-dlya-dokumentov-1-dver-1-al-prof-velion-115",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.115.name",
    descriptionKey: "products.catalog.items.115.description",
    shortDescriptionKey: "products.catalog.items.115.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-05",
    size: "400*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "115-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-05-V1",
      },
      {
        id: "115-2",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-05-V2",
      },
    ],
  },
  // Шкаф для документов (3 двери) | series: VELION | source sheet section: board
  {
    id: "116",
    slug: "shkaf-dlya-dokumentov-3-dveri-velion-116",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.116.name",
    descriptionKey: "products.catalog.items.116.description",
    shortDescriptionKey: "products.catalog.items.116.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-06",
    size: "400*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "116-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-06-V1",
      },
      {
        id: "116-2",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-06-V2",
      },
    ],
  },
  // Шкаф для документов (1 дверь) | series: VELION | source sheet section: board
  {
    id: "117",
    slug: "shkaf-dlya-dokumentov-1-dver-velion-117",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.117.name",
    descriptionKey: "products.catalog.items.117.description",
    shortDescriptionKey: "products.catalog.items.117.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-4043225-07",
    size: "400*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "117-1",
        size: "400*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-4043225-07-V1",
      },
      {
        id: "117-2",
        size: "400*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-4043225-07-V2",
      },
    ],
  },
  // Шкаф для документов (низкий, 2 двери) | series: VELION | source sheet section: board
  {
    id: "118",
    slug: "shkaf-dlya-dokumentov-nizkiy-2-dveri-velion-118",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.118.name",
    descriptionKey: "products.catalog.items.118.description",
    shortDescriptionKey: "products.catalog.items.118.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-804378",
    size: "800*430*781",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "118-1",
        size: "800*430*781",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-804378-V1",
      },
      {
        id: "118-2",
        size: "800*430*781",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-804378-V2",
      },
    ],
  },
  // Шкаф для документов (2 двери и 2 полки) | series: VELION | source sheet section: board
  {
    id: "119",
    slug: "shkaf-dlya-dokumentov-2-dveri-i-2-polki-velion-119",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.119.name",
    descriptionKey: "products.catalog.items.119.description",
    shortDescriptionKey: "products.catalog.items.119.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043151-01",
    size: "800*430*1517",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "119-1",
        size: "800*430*1517",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043151-01-V1",
      },
      {
        id: "119-2",
        size: "800*430*1517",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043151-01-V2",
      },
    ],
  },
  // Шкаф для документов (4 двери) | series: VELION | source sheet section: board
  {
    id: "120",
    slug: "shkaf-dlya-dokumentov-4-dveri-velion-120",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.120.name",
    descriptionKey: "products.catalog.items.120.description",
    shortDescriptionKey: "products.catalog.items.120.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043151-02",
    sizes: ["800*430*1517", "800*430*2253"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "120-1",
        size: "800*430*1517",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043151-02-V1",
      },
      {
        id: "120-2",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043151-02-V2",
      },
      {
        id: "120-3",
        size: "800*430*1517",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043151-02-V3",
      },
      {
        id: "120-4",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043151-02-V4",
      },
    ],
  },
  // Шкаф для документов (2 двери, 4 полки) | series: VELION | source sheet section: board
  {
    id: "121",
    slug: "shkaf-dlya-dokumentov-2-dveri-4-polki-velion-121",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.121.name",
    descriptionKey: "products.catalog.items.121.description",
    shortDescriptionKey: "products.catalog.items.121.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043225-01",
    size: "800*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "121-1",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043225-01-V1",
      },
      {
        id: "121-2",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043225-01-V2",
      },
    ],
  },
  // Шкаф для документов (4 двери, 2 полки) | series: VELION | source sheet section: board
  {
    id: "122",
    slug: "shkaf-dlya-dokumentov-4-dveri-2-polki-velion-122",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.122.name",
    descriptionKey: "products.catalog.items.122.description",
    shortDescriptionKey: "products.catalog.items.122.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043225-02",
    size: "800*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "122-1",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043225-02-V1",
      },
      {
        id: "122-2",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043225-02-V2",
      },
    ],
  },
  // Шкаф для документов (2 двери, 2 полки) | series: VELION | source sheet section: board
  {
    id: "123",
    slug: "shkaf-dlya-dokumentov-2-dveri-2-polki-velion-123",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.123.name",
    descriptionKey: "products.catalog.items.123.description",
    shortDescriptionKey: "products.catalog.items.123.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043225-03",
    size: "800*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "123-1",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043225-03-V1",
      },
      {
        id: "123-2",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043225-03-V2",
      },
    ],
  },
  // Шкаф для документов (2 дверь, 2 ал. Проф) | series: VELION | source sheet section: board
  {
    id: "124",
    slug: "shkaf-dlya-dokumentov-2-dver-2-al-prof-velion-124",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.124.name",
    descriptionKey: "products.catalog.items.124.description",
    shortDescriptionKey: "products.catalog.items.124.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043225-04",
    size: "800*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "124-1",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043225-04-V1",
      },
      {
        id: "124-2",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043225-04-V2",
      },
    ],
  },
  // Шкаф для документов (6 дверц) | series: VELION | source sheet section: board
  {
    id: "125",
    slug: "shkaf-dlya-dokumentov-6-dverts-velion-125",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.125.name",
    descriptionKey: "products.catalog.items.125.description",
    shortDescriptionKey: "products.catalog.items.125.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBD-L16-8043225-05",
    size: "800*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "125-1",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBD-L16-8043225-05-V1",
      },
      {
        id: "125-2",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBD-L16-8043225-05-V2",
      },
    ],
  },
  // Шкаф для одежды (2 двери) | series: VELION | source sheet section: board
  {
    id: "126",
    slug: "shkaf-dlya-odezhdy-2-dveri-velion-126",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.126.name",
    descriptionKey: "products.catalog.items.126.description",
    shortDescriptionKey: "products.catalog.items.126.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-CBW-L16-8043225",
    size: "800*430*2253",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "126-1",
        size: "800*430*2253",
        material: "ЛДСП",
        sku: "OFF-VEL-CBW-L16-8043225-V1",
      },
      {
        id: "126-2",
        size: "800*430*2253",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-CBW-L16-8043225-V2",
      },
    ],
  },
  // Компановка комплекта мебели 1 | series: VELION | source sheet section: board
  {
    id: "127",
    slug: "kompanovka-komplekta-mebeli-1-velion-127",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.127.name",
    descriptionKey: "products.catalog.items.127.description",
    shortDescriptionKey: "products.catalog.items.127.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-SET-L16-01",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "127-1",
        material: "ЛДСП",
        sku: "OFF-VEL-SET-L16-01-V1",
      },
      {
        id: "127-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-SET-L16-01-V2",
      },
    ],
  },
  // Компановка комплекта мебели 2 | series: VELION | source sheet section: board
  {
    id: "128",
    slug: "kompanovka-komplekta-mebeli-2-velion-128",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.128.name",
    descriptionKey: "products.catalog.items.128.description",
    shortDescriptionKey: "products.catalog.items.128.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-SET-L16-02",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "128-1",
        material: "ЛДСП",
        sku: "OFF-VEL-SET-L16-02-V1",
      },
      {
        id: "128-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-SET-L16-02-V2",
      },
    ],
  },
  // Компановка комплекта мебели 3 | series: VELION | source sheet section: board
  {
    id: "129",
    slug: "kompanovka-komplekta-mebeli-3-velion-129",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["velion"],
    images: [],
    nameKey: "products.catalog.items.129.name",
    descriptionKey: "products.catalog.items.129.description",
    shortDescriptionKey: "products.catalog.items.129.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VEL-SET-L16-03",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "129-1",
        material: "ЛДСП",
        sku: "OFF-VEL-SET-L16-03-V1",
      },
      {
        id: "129-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-VEL-SET-L16-03-V2",
      },
    ],
  },
  // Стол письменный | series: LINE | source sheet section: board
  {
    id: "130",
    slug: "stol-pismennyy-line-130",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.130.name",
    descriptionKey: "products.catalog.items.130.description",
    shortDescriptionKey: "products.catalog.items.130.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-TBL-L16-2229076",
    sizes: ["2225*900*762", "2225*1800*762"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "130-1",
        size: "2225*900*762",
        material: "ЛДСП",
        sku: "OFF-LIN-TBL-L16-2229076-V1",
      },
      {
        id: "130-2",
        size: "2225*1800*762",
        material: "ЛДСП",
        sku: "OFF-LIN-TBL-L16-2229076-V2",
      },
      {
        id: "130-3",
        size: "2225*900*762",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBL-L16-2229076-V3",
      },
      {
        id: "130-4",
        size: "2225*1800*762",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBL-L16-2229076-V4",
      },
    ],
  },
  // Брифинг-приставка | series: LINE | source sheet section: board
  {
    id: "131",
    slug: "brifing-pristavka-line-131",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.131.name",
    descriptionKey: "products.catalog.items.131.description",
    shortDescriptionKey: "products.catalog.items.131.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-TBA-L16-928176",
    sizes: ["920*810*762", "1520*810*762"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "131-1",
        size: "920*810*762",
        material: "ЛДСП",
        sku: "OFF-LIN-TBA-L16-928176-V1",
      },
      {
        id: "131-2",
        size: "1520*810*762",
        material: "ЛДСП",
        sku: "OFF-LIN-TBA-L16-928176-V2",
      },
      {
        id: "131-3",
        size: "920*810*762",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBA-L16-928176-V3",
      },
      {
        id: "131-4",
        size: "1520*810*762",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBA-L16-928176-V4",
      },
    ],
  },
  // Стол для переговоров | series: LINE | source sheet section: board
  {
    id: "132",
    slug: "stol-dlya-peregovorov-line-132",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.132.name",
    descriptionKey: "products.catalog.items.132.description",
    shortDescriptionKey: "products.catalog.items.132.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-TMT-L16-22013475",
    sizes: ["2200*1340*754", "3460*1340*754"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "132-1",
        size: "2200*1340*754",
        material: "ЛДСП",
        sku: "OFF-LIN-TMT-L16-22013475-V1",
      },
      {
        id: "132-2",
        size: "3460*1340*754",
        material: "ЛДСП",
        sku: "OFF-LIN-TMT-L16-22013475-V2",
      },
      {
        id: "132-3",
        size: "2200*1340*754",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TMT-L16-22013475-V3",
      },
      {
        id: "132-4",
        size: "3460*1340*754",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TMT-L16-22013475-V4",
      },
    ],
  },
  // Стол журнальный | series: LINE | source sheet section: board
  {
    id: "133",
    slug: "stol-zhurnalnyy-line-133",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.133.name",
    descriptionKey: "products.catalog.items.133.description",
    shortDescriptionKey: "products.catalog.items.133.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-CST-L16-757550",
    size: "750*750*500",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "133-1",
        size: "750*750*500",
        material: "ЛДСП",
        sku: "OFF-LIN-CST-L16-757550-V1",
      },
      {
        id: "133-2",
        size: "750*750*500",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-CST-L16-757550-V2",
      },
    ],
  },
  // Тумба | series: LINE | source sheet section: board
  {
    id: "134",
    slug: "tumba-line-134",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.134.name",
    descriptionKey: "products.catalog.items.134.description",
    shortDescriptionKey: "products.catalog.items.134.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-TBA-L16-865580",
    sizes: ["860*550*800", "1300*430*645", "1030*430*814"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "134-1",
        size: "860*550*800",
        material: "ЛДСП",
        sku: "OFF-LIN-TBA-L16-865580-V1",
      },
      {
        id: "134-2",
        size: "1300*430*645",
        material: "ЛДСП",
        sku: "OFF-LIN-TBA-L16-865580-V2",
      },
      {
        id: "134-3",
        size: "1030*430*814",
        material: "ЛДСП",
        sku: "OFF-LIN-TBA-L16-865580-V3",
      },
      {
        id: "134-4",
        size: "860*550*800",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBA-L16-865580-V4",
      },
      {
        id: "134-5",
        size: "1300*430*645",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBA-L16-865580-V5",
      },
      {
        id: "134-6",
        size: "1030*430*814",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-TBA-L16-865580-V6",
      },
    ],
  },
  // Шкаф для документов | series: LINE | source sheet section: board
  {
    id: "135",
    slug: "shkaf-dlya-dokumentov-line-135",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.135.name",
    descriptionKey: "products.catalog.items.135.description",
    shortDescriptionKey: "products.catalog.items.135.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-CBD-L16-464330",
    sizes: ["464*430*1305", "900*430*1305", "464*430*2100", "900*430*2100"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "135-1",
        size: "464*430*1305",
        material: "ЛДСП",
        sku: "OFF-LIN-CBD-L16-464330-V1",
      },
      {
        id: "135-2",
        size: "900*430*1305",
        material: "ЛДСП",
        sku: "OFF-LIN-CBD-L16-464330-V2",
      },
      {
        id: "135-3",
        size: "464*430*2100",
        material: "ЛДСП",
        sku: "OFF-LIN-CBD-L16-464330-V3",
      },
      {
        id: "135-4",
        size: "900*430*2100",
        material: "ЛДСП",
        sku: "OFF-LIN-CBD-L16-464330-V4",
      },
      {
        id: "135-5",
        size: "464*430*1305",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-CBD-L16-464330-V5",
      },
      {
        id: "135-6",
        size: "900*430*1305",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-CBD-L16-464330-V6",
      },
      {
        id: "135-7",
        size: "464*430*2100",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-CBD-L16-464330-V7",
      },
      {
        id: "135-8",
        size: "900*430*2100",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-CBD-L16-464330-V8",
      },
    ],
  },
  // Шкаф для одежды | series: LINE | source sheet section: board
  {
    id: "136",
    slug: "shkaf-dlya-odezhdy-line-136",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["line"],
    images: [],
    nameKey: "products.catalog.items.136.name",
    descriptionKey: "products.catalog.items.136.description",
    shortDescriptionKey: "products.catalog.items.136.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LIN-CBW-L16-9043210",
    size: "900*430*2100",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "136-1",
        size: "900*430*2100",
        material: "ЛДСП",
        sku: "OFF-LIN-CBW-L16-9043210-V1",
      },
      {
        id: "136-2",
        size: "900*430*2100",
        material: "ЛМДФ/МДФ",
        sku: "OFF-LIN-CBW-L16-9043210-V2",
      },
    ],
  },
  // Стол письменный (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "137",
    slug: "stol-pismennyy-na-metal-karkase-rift-137",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.137.name",
    descriptionKey: "products.catalog.items.137.description",
    shortDescriptionKey: "products.catalog.items.137.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TBL-L16-1388075",
    sizes: ["1380*800*750", "1580*800*750", "1780*800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "137-1",
        size: "1380*800*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-1388075-V1",
      },
      {
        id: "137-2",
        size: "1580*800*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-1388075-V2",
      },
      {
        id: "137-3",
        size: "1780*800*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-1388075-V3",
      },
      {
        id: "137-4",
        size: "1380*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-1388075-V4",
      },
      {
        id: "137-5",
        size: "1580*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-1388075-V5",
      },
      {
        id: "137-6",
        size: "1780*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-1388075-V6",
      },
    ],
  },
  // Стол письменный с тумбой (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "138",
    slug: "stol-pismennyy-s-tumboy-na-metal-karkase-rift-138",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.138.name",
    descriptionKey: "products.catalog.items.138.description",
    shortDescriptionKey: "products.catalog.items.138.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TBL-L16-15816075",
    sizes: ["1580*1600*750", "1780*1600*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "138-1",
        size: "1580*1600*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-15816075-V1",
      },
      {
        id: "138-2",
        size: "1780*1600*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-15816075-V2",
      },
      {
        id: "138-3",
        size: "1580*1600*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-15816075-V3",
      },
      {
        id: "138-4",
        size: "1780*1600*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-15816075-V4",
      },
    ],
  },
  // Стол бенч (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "139",
    slug: "stol-bench-na-metal-karkase-rift-139",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.139.name",
    descriptionKey: "products.catalog.items.139.description",
    shortDescriptionKey: "products.catalog.items.139.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TBL-L16-9812375",
    sizes: ["980*1232*750", "1180*1232*750", "1380*1232*750", "1180*1432*750", "1380*1432*750", "1580*1432*750", "1780*1432*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "139-1",
        size: "980*1232*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V1",
      },
      {
        id: "139-2",
        size: "1180*1232*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V2",
      },
      {
        id: "139-3",
        size: "1380*1232*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V3",
      },
      {
        id: "139-4",
        size: "1180*1432*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V4",
      },
      {
        id: "139-5",
        size: "1380*1432*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V5",
      },
      {
        id: "139-6",
        size: "1580*1432*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V6",
      },
      {
        id: "139-7",
        size: "1780*1432*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBL-L16-9812375-V7",
      },
      {
        id: "139-8",
        size: "980*1232*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V8",
      },
      {
        id: "139-9",
        size: "1180*1232*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V9",
      },
      {
        id: "139-10",
        size: "1380*1232*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V10",
      },
      {
        id: "139-11",
        size: "1180*1432*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V11",
      },
      {
        id: "139-12",
        size: "1380*1432*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V12",
      },
      {
        id: "139-13",
        size: "1580*1432*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V13",
      },
      {
        id: "139-14",
        size: "1780*1432*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBL-L16-9812375-V14",
      },
    ],
  },
  // Брифинг-приставка (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "140",
    slug: "brifing-pristavka-na-metal-karkase-rift-140",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.140.name",
    descriptionKey: "products.catalog.items.140.description",
    shortDescriptionKey: "products.catalog.items.140.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TBA-L16-987075",
    sizes: ["980*700*750", "1380*700*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "140-1",
        size: "980*700*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-987075-V1",
      },
      {
        id: "140-2",
        size: "1380*700*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-987075-V2",
      },
      {
        id: "140-3",
        size: "980*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-987075-V3",
      },
      {
        id: "140-4",
        size: "1380*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-987075-V4",
      },
    ],
  },
  // Стол для переговоров (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "141",
    slug: "stol-dlya-peregovorov-na-metal-karkase-rift-141",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.141.name",
    descriptionKey: "products.catalog.items.141.description",
    shortDescriptionKey: "products.catalog.items.141.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TMT-L16-989875",
    sizes: ["980*980*750", "1780*1180*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "141-1",
        size: "980*980*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TMT-L16-989875-V1",
      },
      {
        id: "141-2",
        size: "1780*1180*750",
        material: "ЛДСП",
        sku: "OFF-RIF-TMT-L16-989875-V2",
      },
      {
        id: "141-3",
        size: "980*980*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TMT-L16-989875-V3",
      },
      {
        id: "141-4",
        size: "1780*1180*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TMT-L16-989875-V4",
      },
    ],
  },
  // Тумба мобильная | series: RIFT | source sheet section: board
  {
    id: "142",
    slug: "tumba-mobilnaya-rift-142",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.142.name",
    descriptionKey: "products.catalog.items.142.description",
    shortDescriptionKey: "products.catalog.items.142.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TBM-L16-414644",
    sizes: ["416*460*448", "416*460*615", "416*460*665", "416*460*797"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "142-1",
        size: "416*460*448",
        material: "ЛДСП",
        sku: "OFF-RIF-TBM-L16-414644-V1",
      },
      {
        id: "142-2",
        size: "416*460*615",
        material: "ЛДСП",
        sku: "OFF-RIF-TBM-L16-414644-V2",
      },
      {
        id: "142-3",
        size: "416*460*665",
        material: "ЛДСП",
        sku: "OFF-RIF-TBM-L16-414644-V3",
      },
      {
        id: "142-4",
        size: "416*460*797",
        material: "ЛДСП",
        sku: "OFF-RIF-TBM-L16-414644-V4",
      },
      {
        id: "142-5",
        size: "416*460*448",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBM-L16-414644-V5",
      },
      {
        id: "142-6",
        size: "416*460*615",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBM-L16-414644-V6",
      },
      {
        id: "142-7",
        size: "416*460*665",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBM-L16-414644-V7",
      },
      {
        id: "142-8",
        size: "416*460*797",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBM-L16-414644-V8",
      },
    ],
  },
  // Тумба офисная | series: RIFT | source sheet section: board
  {
    id: "143",
    slug: "tumba-ofisnaya-rift-143",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.143.name",
    descriptionKey: "products.catalog.items.143.description",
    shortDescriptionKey: "products.catalog.items.143.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-TBA-L16-604552-01",
    sizes: ["600*450*523", "700*450*523", "1232*450*523", "1432*450*523", "416*460*747"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "143-1",
        size: "600*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V1",
      },
      {
        id: "143-2",
        size: "700*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V2",
      },
      {
        id: "143-3",
        size: "600*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V3",
      },
      {
        id: "143-4",
        size: "700*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V4",
      },
      {
        id: "143-5",
        size: "1232*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V5",
      },
      {
        id: "143-6",
        size: "1432*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V6",
      },
      {
        id: "143-7",
        size: "416*460*747",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V7",
      },
      {
        id: "143-8",
        size: "1232*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V8",
      },
      {
        id: "143-9",
        size: "1432*450*523",
        material: "ЛДСП",
        sku: "OFF-RIF-TBA-L16-604552-01-V9",
      },
      {
        id: "143-10",
        size: "600*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V10",
      },
      {
        id: "143-11",
        size: "700*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V11",
      },
      {
        id: "143-12",
        size: "600*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V12",
      },
      {
        id: "143-13",
        size: "700*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V13",
      },
      {
        id: "143-14",
        size: "1232*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V14",
      },
      {
        id: "143-15",
        size: "1432*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V15",
      },
      {
        id: "143-16",
        size: "416*460*747",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V16",
      },
      {
        id: "143-17",
        size: "1232*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V17",
      },
      {
        id: "143-18",
        size: "1432*450*523",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-TBA-L16-604552-01-V18",
      },
    ],
  },
  // Шкаф комбинированный (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "144",
    slug: "shkaf-kombinirovannyy-na-metal-karkase-rift-144",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.144.name",
    descriptionKey: "products.catalog.items.144.description",
    shortDescriptionKey: "products.catalog.items.144.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-CBD-L16-20239201",
    sizes: ["2020*396*2010", "1598*396*1286", "1576*396*1286", "820*396*2010"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "144-1",
        size: "2020*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-20239201-V1",
      },
      {
        id: "144-2",
        size: "1598*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-20239201-V2",
      },
      {
        id: "144-3",
        size: "1576*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-20239201-V3",
      },
      {
        id: "144-4",
        size: "820*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-20239201-V4",
      },
      {
        id: "144-5",
        size: "2020*396*2010",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-20239201-V5",
      },
      {
        id: "144-6",
        size: "1598*396*1286",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-20239201-V6",
      },
      {
        id: "144-7",
        size: "1576*396*1286",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-20239201-V7",
      },
      {
        id: "144-8",
        size: "820*396*2010",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-20239201-V8",
      },
    ],
  },
  // Шкаф для документов (на метал.каркасе) | series: RIFT | source sheet section: board
  {
    id: "145",
    slug: "shkaf-dlya-dokumentov-na-metal-karkase-rift-145",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.145.name",
    descriptionKey: "products.catalog.items.145.description",
    shortDescriptionKey: "products.catalog.items.145.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-CBD-L16-823992",
    sizes: ["820*396*924", "420*396*924", "798*396*924", "420*396*1286", "420*396*1648", "420*396*2010", "798*396*2010", "798*396*1286", "798*396*1648", "420*396*925", "798*396*925", "420*396*1287", "420*396*1288", "420*396*1649", "420*396*1650", "420*396*1651", "420*396*2011", "420*396*2012", "420*396*2013", "798*396*2011", "798*396*2012", "798*396*2013", "798*396*1287", "798*396*1288", "798*396*1649", "798*396*1650", "798*396*1651"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "145-1",
        size: "820*396*924",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V1",
      },
      {
        id: "145-2",
        size: "420*396*924",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V2",
      },
      {
        id: "145-3",
        size: "420*396*924",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V3",
      },
      {
        id: "145-4",
        size: "798*396*924",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V4",
      },
      {
        id: "145-5",
        size: "798*396*924",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V5",
      },
      {
        id: "145-6",
        size: "420*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V6",
      },
      {
        id: "145-7",
        size: "420*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V7",
      },
      {
        id: "145-8",
        size: "420*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V8",
      },
      {
        id: "145-9",
        size: "420*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V9",
      },
      {
        id: "145-10",
        size: "420*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V10",
      },
      {
        id: "145-11",
        size: "420*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V11",
      },
      {
        id: "145-12",
        size: "420*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V12",
      },
      {
        id: "145-13",
        size: "420*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V13",
      },
      {
        id: "145-14",
        size: "420*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V14",
      },
      {
        id: "145-15",
        size: "420*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V15",
      },
      {
        id: "145-16",
        size: "420*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V16",
      },
      {
        id: "145-17",
        size: "798*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V17",
      },
      {
        id: "145-18",
        size: "798*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V18",
      },
      {
        id: "145-19",
        size: "798*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V19",
      },
      {
        id: "145-20",
        size: "798*396*2010",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V20",
      },
      {
        id: "145-21",
        size: "798*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V21",
      },
      {
        id: "145-22",
        size: "798*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V22",
      },
      {
        id: "145-23",
        size: "798*396*1286",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V23",
      },
      {
        id: "145-24",
        size: "798*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V24",
      },
      {
        id: "145-25",
        size: "798*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V25",
      },
      {
        id: "145-26",
        size: "798*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V26",
      },
      {
        id: "145-27",
        size: "798*396*1648",
        material: "ЛДСП",
        sku: "OFF-RIF-CBD-L16-823992-V27",
      },
      {
        id: "145-28",
        size: "820*396*924",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V28",
      },
      {
        id: "145-29",
        size: "420*396*924",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V29",
      },
      {
        id: "145-30",
        size: "420*396*925",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V30",
      },
      {
        id: "145-31",
        size: "798*396*924",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V31",
      },
      {
        id: "145-32",
        size: "798*396*925",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V32",
      },
      {
        id: "145-33",
        size: "420*396*1286",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V33",
      },
      {
        id: "145-34",
        size: "420*396*1287",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V34",
      },
      {
        id: "145-35",
        size: "420*396*1288",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V35",
      },
      {
        id: "145-36",
        size: "420*396*1648",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V36",
      },
      {
        id: "145-37",
        size: "420*396*1649",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V37",
      },
      {
        id: "145-38",
        size: "420*396*1650",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V38",
      },
      {
        id: "145-39",
        size: "420*396*1651",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V39",
      },
      {
        id: "145-40",
        size: "420*396*2010",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V40",
      },
      {
        id: "145-41",
        size: "420*396*2011",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V41",
      },
      {
        id: "145-42",
        size: "420*396*2012",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V42",
      },
      {
        id: "145-43",
        size: "420*396*2013",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V43",
      },
      {
        id: "145-44",
        size: "798*396*2010",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V44",
      },
      {
        id: "145-45",
        size: "798*396*2011",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V45",
      },
      {
        id: "145-46",
        size: "798*396*2012",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V46",
      },
      {
        id: "145-47",
        size: "798*396*2013",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V47",
      },
      {
        id: "145-48",
        size: "798*396*1286",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V48",
      },
      {
        id: "145-49",
        size: "798*396*1287",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V49",
      },
      {
        id: "145-50",
        size: "798*396*1288",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V50",
      },
      {
        id: "145-51",
        size: "798*396*1648",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V51",
      },
      {
        id: "145-52",
        size: "798*396*1649",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V52",
      },
      {
        id: "145-53",
        size: "798*396*1650",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V53",
      },
      {
        id: "145-54",
        size: "798*396*1651",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-CBD-L16-823992-V54",
      },
    ],
  },
  // Компановка комплекта мебели 1 | series: RIFT | source sheet section: board
  {
    id: "146",
    slug: "kompanovka-komplekta-mebeli-1-rift-146",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.146.name",
    descriptionKey: "products.catalog.items.146.description",
    shortDescriptionKey: "products.catalog.items.146.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-SET-L16-01",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "146-1",
        material: "ЛДСП",
        sku: "OFF-RIF-SET-L16-01-V1",
      },
      {
        id: "146-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-SET-L16-01-V2",
      },
    ],
  },
  // Компановка комплекта мебели 2 | series: RIFT | source sheet section: board
  {
    id: "147",
    slug: "kompanovka-komplekta-mebeli-2-rift-147",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.147.name",
    descriptionKey: "products.catalog.items.147.description",
    shortDescriptionKey: "products.catalog.items.147.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-SET-L16-02",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "147-1",
        material: "ЛДСП",
        sku: "OFF-RIF-SET-L16-02-V1",
      },
      {
        id: "147-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-SET-L16-02-V2",
      },
    ],
  },
  // Компановка комплекта мебели 3 | series: RIFT | source sheet section: board
  {
    id: "148",
    slug: "kompanovka-komplekta-mebeli-3-rift-148",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.148.name",
    descriptionKey: "products.catalog.items.148.description",
    shortDescriptionKey: "products.catalog.items.148.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-SET-L16-03",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "148-1",
        material: "ЛДСП",
        sku: "OFF-RIF-SET-L16-03-V1",
      },
      {
        id: "148-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-SET-L16-03-V2",
      },
    ],
  },
  // Компановка комплекта мебели 4 | series: RIFT | source sheet section: board
  {
    id: "149",
    slug: "kompanovka-komplekta-mebeli-4-rift-149",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.149.name",
    descriptionKey: "products.catalog.items.149.description",
    shortDescriptionKey: "products.catalog.items.149.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-SET-L16-04",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "149-1",
        material: "ЛДСП",
        sku: "OFF-RIF-SET-L16-04-V1",
      },
      {
        id: "149-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-SET-L16-04-V2",
      },
    ],
  },
  // Компановка комплекта мебели 5 | series: RIFT | source sheet section: board
  {
    id: "150",
    slug: "kompanovka-komplekta-mebeli-5-rift-150",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.150.name",
    descriptionKey: "products.catalog.items.150.description",
    shortDescriptionKey: "products.catalog.items.150.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-SET-L16-05",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "150-1",
        material: "ЛДСП",
        sku: "OFF-RIF-SET-L16-05-V1",
      },
      {
        id: "150-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-SET-L16-05-V2",
      },
    ],
  },
  // Компановка комплекта мебели 6 | series: RIFT | source sheet section: board
  {
    id: "151",
    slug: "kompanovka-komplekta-mebeli-6-rift-151",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["rift"],
    images: [],
    nameKey: "products.catalog.items.151.name",
    descriptionKey: "products.catalog.items.151.description",
    shortDescriptionKey: "products.catalog.items.151.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-RIF-SET-L16-06",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "151-1",
        material: "ЛДСП",
        sku: "OFF-RIF-SET-L16-06-V1",
      },
      {
        id: "151-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-RIF-SET-L16-06-V2",
      },
    ],
  },
  // Стол рабочий (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "152",
    slug: "stol-rabochiy-na-metal-karkase-genesis-152",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.152.name",
    descriptionKey: "products.catalog.items.152.description",
    shortDescriptionKey: "products.catalog.items.152.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBL-L16-1407075",
    sizes: ["1400*700*750", "1600*700*750", "1750*700*750", "1900*900*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "152-1",
        size: "1400*700*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-1407075-V1",
      },
      {
        id: "152-2",
        size: "1600*700*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-1407075-V2",
      },
      {
        id: "152-3",
        size: "1750*700*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-1407075-V3",
      },
      {
        id: "152-4",
        size: "1900*900*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-1407075-V4",
      },
      {
        id: "152-5",
        size: "1400*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-1407075-V5",
      },
      {
        id: "152-6",
        size: "1600*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-1407075-V6",
      },
      {
        id: "152-7",
        size: "1750*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-1407075-V7",
      },
      {
        id: "152-8",
        size: "1900*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-1407075-V8",
      },
    ],
  },
  // Бенч-стол, двухсторонний (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "153",
    slug: "bench-stol-dvuhstoronniy-na-metal-karkase-genesis-153",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.153.name",
    descriptionKey: "products.catalog.items.153.description",
    shortDescriptionKey: "products.catalog.items.153.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBL-L16-14014475",
    sizes: ["1400*1440*750", "1600*1440*750", "1800*1440*750", "2000*1440*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "153-1",
        size: "1400*1440*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014475-V1",
      },
      {
        id: "153-2",
        size: "1600*1440*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014475-V2",
      },
      {
        id: "153-3",
        size: "1800*1440*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014475-V3",
      },
      {
        id: "153-4",
        size: "2000*1440*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014475-V4",
      },
      {
        id: "153-5",
        size: "1400*1440*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014475-V5",
      },
      {
        id: "153-6",
        size: "1600*1440*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014475-V6",
      },
      {
        id: "153-7",
        size: "1800*1440*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014475-V7",
      },
      {
        id: "153-8",
        size: "2000*1440*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014475-V8",
      },
    ],
  },
  // Стол рабочий с тумбой  (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "154",
    slug: "stol-rabochiy-s-tumboy-na-metal-karkase-genesis-154",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.154.name",
    descriptionKey: "products.catalog.items.154.description",
    shortDescriptionKey: "products.catalog.items.154.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBL-L16-2259075",
    sizes: ["2250*900*750", "1900*900*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "154-1",
        size: "2250*900*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-2259075-V1",
      },
      {
        id: "154-2",
        size: "1900*900*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-2259075-V2",
      },
      {
        id: "154-3",
        size: "2250*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-2259075-V3",
      },
      {
        id: "154-4",
        size: "1900*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-2259075-V4",
      },
    ],
  },
  // Брифинг-приставка (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "155",
    slug: "brifing-pristavka-na-metal-karkase-genesis-155",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.155.name",
    descriptionKey: "products.catalog.items.155.description",
    shortDescriptionKey: "products.catalog.items.155.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBA-L16-1206075",
    size: "1200*600*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "155-1",
        size: "1200*600*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-1206075-V1",
      },
      {
        id: "155-2",
        size: "1200*600*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-1206075-V2",
      },
    ],
  },
  // Рабочая станция (малая) (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "156",
    slug: "rabochaya-stantsiya-malaya-na-metal-karkase-genesis-156",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.156.name",
    descriptionKey: "products.catalog.items.156.description",
    shortDescriptionKey: "products.catalog.items.156.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBL-L16-14014075-01",
    sizes: ["1400*1400*750", "1600*1400*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "156-1",
        size: "1400*1400*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014075-01-V1",
      },
      {
        id: "156-2",
        size: "1600*1400*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014075-01-V2",
      },
      {
        id: "156-3",
        size: "1400*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014075-01-V3",
      },
      {
        id: "156-4",
        size: "1600*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014075-01-V4",
      },
    ],
  },
  // Рабочая станция (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "157",
    slug: "rabochaya-stantsiya-na-metal-karkase-genesis-157",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.157.name",
    descriptionKey: "products.catalog.items.157.description",
    shortDescriptionKey: "products.catalog.items.157.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBL-L16-21517075",
    sizes: ["2150*1700*750", "2800*2425*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "157-1",
        size: "2150*1700*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-21517075-V1",
      },
      {
        id: "157-2",
        size: "2800*2425*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-21517075-V2",
      },
      {
        id: "157-3",
        size: "2150*1700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-21517075-V3",
      },
      {
        id: "157-4",
        size: "2800*2425*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-21517075-V4",
      },
    ],
  },
  // Модуль двойной стол (на метал.каркасе) | series: GENESIS | source sheet section: board
  {
    id: "158",
    slug: "modul-dvoynoy-stol-na-metal-karkase-genesis-158",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.158.name",
    descriptionKey: "products.catalog.items.158.description",
    shortDescriptionKey: "products.catalog.items.158.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBL-L16-14014075-02",
    sizes: ["1400*1400*750", "1600*1400*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "158-1",
        size: "1400*1400*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014075-02-V1",
      },
      {
        id: "158-2",
        size: "1600*1400*750",
        material: "ЛДСП",
        sku: "OFF-GEN-TBL-L16-14014075-02-V2",
      },
      {
        id: "158-3",
        size: "1400*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014075-02-V3",
      },
      {
        id: "158-4",
        size: "1600*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBL-L16-14014075-02-V4",
      },
    ],
  },
  // Тумба | series: GENESIS | source sheet section: board
  {
    id: "159",
    slug: "tumba-genesis-159",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.159.name",
    descriptionKey: "products.catalog.items.159.description",
    shortDescriptionKey: "products.catalog.items.159.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBA-L16-494469",
    sizes: ["496*446*692", "446*472*692"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "159-1",
        size: "496*446*692",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-494469-V1",
      },
      {
        id: "159-2",
        size: "446*472*692",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-494469-V2",
      },
      {
        id: "159-3",
        size: "496*446*692",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-494469-V3",
      },
      {
        id: "159-4",
        size: "446*472*692",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-494469-V4",
      },
    ],
  },
  // Тумба мобильная | series: GENESIS | source sheet section: board
  {
    id: "160",
    slug: "tumba-mobilnaya-genesis-160",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.160.name",
    descriptionKey: "products.catalog.items.160.description",
    shortDescriptionKey: "products.catalog.items.160.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBM-L16-444863",
    sizes: ["446*480*630", "440*550*602"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "160-1",
        size: "446*480*630",
        material: "ЛДСП",
        sku: "OFF-GEN-TBM-L16-444863-V1",
      },
      {
        id: "160-2",
        size: "440*550*602",
        material: "ЛДСП",
        sku: "OFF-GEN-TBM-L16-444863-V2",
      },
      {
        id: "160-3",
        size: "446*480*630",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBM-L16-444863-V3",
      },
      {
        id: "160-4",
        size: "440*550*602",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBM-L16-444863-V4",
      },
    ],
  },
  // Тумба офисная | series: GENESIS | source sheet section: board
  {
    id: "161",
    slug: "tumba-ofisnaya-genesis-161",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.161.name",
    descriptionKey: "products.catalog.items.161.description",
    shortDescriptionKey: "products.catalog.items.161.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBA-L16-1204863",
    sizes: ["1200*480*630", "420*900*700"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "161-1",
        size: "1200*480*630",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-1204863-V1",
      },
      {
        id: "161-2",
        size: "420*900*700",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-1204863-V2",
      },
      {
        id: "161-3",
        size: "1200*480*630",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-1204863-V3",
      },
      {
        id: "161-4",
        size: "420*900*700",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-1204863-V4",
      },
    ],
  },
  // Тумба для документов | series: GENESIS | source sheet section: board
  {
    id: "162",
    slug: "tumba-dlya-dokumentov-genesis-162",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.162.name",
    descriptionKey: "products.catalog.items.162.description",
    shortDescriptionKey: "products.catalog.items.162.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBA-L16-4223070",
    sizes: ["420*2300*700", "420*900*1405", "420*1400*1405", "420*2300*1405"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "162-1",
        size: "420*2300*700",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4223070-V1",
      },
      {
        id: "162-2",
        size: "420*900*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4223070-V2",
      },
      {
        id: "162-3",
        size: "420*1400*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4223070-V3",
      },
      {
        id: "162-4",
        size: "420*2300*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4223070-V4",
      },
      {
        id: "162-5",
        size: "420*2300*700",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4223070-V5",
      },
      {
        id: "162-6",
        size: "420*900*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4223070-V6",
      },
      {
        id: "162-7",
        size: "420*1400*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4223070-V7",
      },
      {
        id: "162-8",
        size: "420*2300*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4223070-V8",
      },
    ],
  },
  // Тумба для документов (алюм. фасад) | series: GENESIS | source sheet section: board
  {
    id: "163",
    slug: "tumba-dlya-dokumentov-alyum-fasad-genesis-163",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.163.name",
    descriptionKey: "products.catalog.items.163.description",
    shortDescriptionKey: "products.catalog.items.163.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-TBA-L16-4290140-01",
    sizes: ["420*900*1405", "420*1400*1405", "420*2300*1405"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "163-1",
        size: "420*900*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4290140-01-V1",
      },
      {
        id: "163-2",
        size: "420*1400*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4290140-01-V2",
      },
      {
        id: "163-3",
        size: "420*2300*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4290140-01-V3",
      },
      {
        id: "163-4",
        size: "420*2300*1405",
        material: "ЛДСП",
        sku: "OFF-GEN-TBA-L16-4290140-01-V4",
      },
      {
        id: "163-5",
        size: "420*900*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4290140-01-V5",
      },
      {
        id: "163-6",
        size: "420*1400*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4290140-01-V6",
      },
      {
        id: "163-7",
        size: "420*2300*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4290140-01-V7",
      },
      {
        id: "163-8",
        size: "420*2300*1405",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-TBA-L16-4290140-01-V8",
      },
    ],
  },
  // Шкаф офисный | series: GENESIS | source sheet section: board
  {
    id: "164",
    slug: "shkaf-ofisnyy-genesis-164",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.164.name",
    descriptionKey: "products.catalog.items.164.description",
    shortDescriptionKey: "products.catalog.items.164.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-CBD-L16-9042206-01",
    sizes: ["900*420*2063", "1400*420*2063"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "164-1",
        size: "900*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-9042206-01-V1",
      },
      {
        id: "164-2",
        size: "1400*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-9042206-01-V2",
      },
      {
        id: "164-3",
        size: "900*420*2063",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-9042206-01-V3",
      },
      {
        id: "164-4",
        size: "1400*420*2063",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-9042206-01-V4",
      },
    ],
  },
  // Шкаф офисный (алюм. фасад) | series: GENESIS | source sheet section: board
  {
    id: "165",
    slug: "shkaf-ofisnyy-alyum-fasad-genesis-165",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.165.name",
    descriptionKey: "products.catalog.items.165.description",
    shortDescriptionKey: "products.catalog.items.165.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-CBD-L16-9042206-02",
    sizes: ["900*420*2063", "1400*420*2063", "900*420*2064", "900*420*2065"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "165-1",
        size: "900*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-9042206-02-V1",
      },
      {
        id: "165-2",
        size: "900*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-9042206-02-V2",
      },
      {
        id: "165-3",
        size: "1400*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-9042206-02-V3",
      },
      {
        id: "165-4",
        size: "1400*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-9042206-02-V4",
      },
      {
        id: "165-5",
        size: "900*420*2064",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-9042206-02-V5",
      },
      {
        id: "165-6",
        size: "900*420*2065",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-9042206-02-V6",
      },
      {
        id: "165-7",
        size: "1400*420*2063",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-9042206-02-V7",
      },
      {
        id: "165-8",
        size: "1400*420*2063",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-9042206-02-V8",
      },
    ],
  },
  // Шкаф комбинированный | series: GENESIS | source sheet section: board
  {
    id: "166",
    slug: "shkaf-kombinirovannyy-genesis-166",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.166.name",
    descriptionKey: "products.catalog.items.166.description",
    shortDescriptionKey: "products.catalog.items.166.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-CBD-L16-23042206-01",
    size: "2300*420*2063",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "166-1",
        size: "2300*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-23042206-01-V1",
      },
      {
        id: "166-2",
        size: "2300*420*2063",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-23042206-01-V2",
      },
    ],
  },
  // Шкаф комбинированный (алюм. фасад) | series: GENESIS | source sheet section: board
  {
    id: "167",
    slug: "shkaf-kombinirovannyy-alyum-fasad-genesis-167",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.167.name",
    descriptionKey: "products.catalog.items.167.description",
    shortDescriptionKey: "products.catalog.items.167.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-CBD-L16-23042206-02",
    sizes: ["2300*420*2063", "2300*420*2064", "2300*420*2065", "2300*420*2066"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "167-1",
        size: "2300*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-23042206-02-V1",
      },
      {
        id: "167-2",
        size: "2300*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-23042206-02-V2",
      },
      {
        id: "167-3",
        size: "2300*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-23042206-02-V3",
      },
      {
        id: "167-4",
        size: "2300*420*2064",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-23042206-02-V4",
      },
      {
        id: "167-5",
        size: "2300*420*2065",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-23042206-02-V5",
      },
      {
        id: "167-6",
        size: "2300*420*2066",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-23042206-02-V6",
      },
    ],
  },
  // Шкаф для документов | series: GENESIS | source sheet section: board
  {
    id: "168",
    slug: "shkaf-dlya-dokumentov-genesis-168",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.168.name",
    descriptionKey: "products.catalog.items.168.description",
    shortDescriptionKey: "products.catalog.items.168.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-CBD-L16-18042206",
    size: "1800*420*2063",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "168-1",
        size: "1800*420*2063",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-18042206-V1",
      },
      {
        id: "168-2",
        size: "1800*420*2063",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-18042206-V2",
      },
    ],
  },
  // Стеллаж встраиваемый | series: GENESIS | source sheet section: board
  {
    id: "169",
    slug: "stellazh-vstraivaemyy-genesis-169",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.169.name",
    descriptionKey: "products.catalog.items.169.description",
    shortDescriptionKey: "products.catalog.items.169.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-CBD-L16-446925",
    size: "446*694*250",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "169-1",
        size: "446*694*250",
        material: "ЛДСП",
        sku: "OFF-GEN-CBD-L16-446925-V1",
      },
      {
        id: "169-2",
        size: "446*694*250",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-CBD-L16-446925-V2",
      },
    ],
  },
  // Ресепшен | series: GENESIS | source sheet section: board
  {
    id: "170",
    slug: "resepshen-genesis-170",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.170.name",
    descriptionKey: "products.catalog.items.170.description",
    shortDescriptionKey: "products.catalog.items.170.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-REC-L16-180178121",
    sizes: ["1805*1785*1210", "3405*1785*1210", "2005*1390*1210", "2005*800*1210"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "170-1",
        size: "1805*1785*1210",
        material: "ЛДСП",
        sku: "OFF-GEN-REC-L16-180178121-V1",
      },
      {
        id: "170-2",
        size: "3405*1785*1210",
        material: "ЛДСП",
        sku: "OFF-GEN-REC-L16-180178121-V2",
      },
      {
        id: "170-3",
        size: "2005*1390*1210",
        material: "ЛДСП",
        sku: "OFF-GEN-REC-L16-180178121-V3",
      },
      {
        id: "170-4",
        size: "2005*800*1210",
        material: "ЛДСП",
        sku: "OFF-GEN-REC-L16-180178121-V4",
      },
      {
        id: "170-5",
        size: "1805*1785*1210",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-REC-L16-180178121-V5",
      },
      {
        id: "170-6",
        size: "3405*1785*1210",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-REC-L16-180178121-V6",
      },
      {
        id: "170-7",
        size: "2005*1390*1210",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-REC-L16-180178121-V7",
      },
      {
        id: "170-8",
        size: "2005*800*1210",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-REC-L16-180178121-V8",
      },
    ],
  },
  // Компановка комплекта мебели 1 | series: GENESIS | source sheet section: board
  {
    id: "171",
    slug: "kompanovka-komplekta-mebeli-1-genesis-171",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.171.name",
    descriptionKey: "products.catalog.items.171.description",
    shortDescriptionKey: "products.catalog.items.171.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-01",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "171-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-01-V1",
      },
      {
        id: "171-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-01-V2",
      },
    ],
  },
  // Компановка комплекта мебели 2 | series: GENESIS | source sheet section: board
  {
    id: "172",
    slug: "kompanovka-komplekta-mebeli-2-genesis-172",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.172.name",
    descriptionKey: "products.catalog.items.172.description",
    shortDescriptionKey: "products.catalog.items.172.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-02",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "172-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-02-V1",
      },
      {
        id: "172-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-02-V2",
      },
    ],
  },
  // Компановка комплекта мебели 3 | series: GENESIS | source sheet section: board
  {
    id: "173",
    slug: "kompanovka-komplekta-mebeli-3-genesis-173",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.173.name",
    descriptionKey: "products.catalog.items.173.description",
    shortDescriptionKey: "products.catalog.items.173.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-03",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "173-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-03-V1",
      },
      {
        id: "173-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-03-V2",
      },
    ],
  },
  // Компановка комплекта мебели 4 | series: GENESIS | source sheet section: board
  {
    id: "174",
    slug: "kompanovka-komplekta-mebeli-4-genesis-174",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.174.name",
    descriptionKey: "products.catalog.items.174.description",
    shortDescriptionKey: "products.catalog.items.174.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-04",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "174-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-04-V1",
      },
      {
        id: "174-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-04-V2",
      },
    ],
  },
  // Компановка комплекта мебели 5 | series: GENESIS | source sheet section: board
  {
    id: "175",
    slug: "kompanovka-komplekta-mebeli-5-genesis-175",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.175.name",
    descriptionKey: "products.catalog.items.175.description",
    shortDescriptionKey: "products.catalog.items.175.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-05",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "175-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-05-V1",
      },
      {
        id: "175-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-05-V2",
      },
    ],
  },
  // Компановка комплекта мебели 6 | series: GENESIS | source sheet section: board
  {
    id: "176",
    slug: "kompanovka-komplekta-mebeli-6-genesis-176",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.176.name",
    descriptionKey: "products.catalog.items.176.description",
    shortDescriptionKey: "products.catalog.items.176.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-06",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "176-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-06-V1",
      },
      {
        id: "176-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-06-V2",
      },
    ],
  },
  // Компановка комплекта мебели 7 | series: GENESIS | source sheet section: board
  {
    id: "177",
    slug: "kompanovka-komplekta-mebeli-7-genesis-177",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.177.name",
    descriptionKey: "products.catalog.items.177.description",
    shortDescriptionKey: "products.catalog.items.177.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-07",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "177-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-07-V1",
      },
      {
        id: "177-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-07-V2",
      },
    ],
  },
  // Компановка комплекта мебели 8 | series: GENESIS | source sheet section: board
  {
    id: "178",
    slug: "kompanovka-komplekta-mebeli-8-genesis-178",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.178.name",
    descriptionKey: "products.catalog.items.178.description",
    shortDescriptionKey: "products.catalog.items.178.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-08",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "178-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-08-V1",
      },
      {
        id: "178-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-08-V2",
      },
    ],
  },
  // Компановка комплекта мебели 9 | series: GENESIS | source sheet section: board
  {
    id: "179",
    slug: "kompanovka-komplekta-mebeli-9-genesis-179",
    categoryId: "office",
    subcategoryId: "office-sets",
    collectionIds: ["genesis"],
    images: [],
    nameKey: "products.catalog.items.179.name",
    descriptionKey: "products.catalog.items.179.description",
    shortDescriptionKey: "products.catalog.items.179.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GEN-SET-L16-09",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "179-1",
        material: "ЛДСП",
        sku: "OFF-GEN-SET-L16-09-V1",
      },
      {
        id: "179-2",
        material: "ЛМДФ/МДФ",
        sku: "OFF-GEN-SET-L16-09-V2",
      },
    ],
  },
  // Стол с тумбой (на метал.каркасе) | series: DRIVE | source sheet section: board
  {
    id: "180",
    slug: "stol-s-tumboy-na-metal-karkase-drive-180",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.180.name",
    descriptionKey: "products.catalog.items.180.description",
    shortDescriptionKey: "products.catalog.items.180.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBL-L16-20017075",
    size: "2000*1700*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "180-1",
        size: "2000*1700*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-20017075-V1",
      },
      {
        id: "180-2",
        size: "2000*1700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-20017075-V2",
      },
    ],
  },
  // Стол офисный (на метал.каркасе) | series: DRIVE | source sheet section: board
  {
    id: "181",
    slug: "stol-ofisnyy-na-metal-karkase-drive-181",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.181.name",
    descriptionKey: "products.catalog.items.181.description",
    shortDescriptionKey: "products.catalog.items.181.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBL-L16-1509075",
    size: "1500*900*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "181-1",
        size: "1500*900*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-1509075-V1",
      },
      {
        id: "181-2",
        size: "1500*900*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-1509075-V2",
      },
    ],
  },
  // Брифинг-приставка (на метал.каркасе) | series: DRIVE | source sheet section: board
  {
    id: "182",
    slug: "brifing-pristavka-na-metal-karkase-drive-182",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.182.name",
    descriptionKey: "products.catalog.items.182.description",
    shortDescriptionKey: "products.catalog.items.182.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBA-L16-907075",
    size: "900*700*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "182-1",
        size: "900*700*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBA-L16-907075-V1",
      },
      {
        id: "182-2",
        size: "900*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBA-L16-907075-V2",
      },
    ],
  },
  // Стол переговоров (на метал.каркасе) | series: DRIVE | source sheet section: board
  {
    id: "183",
    slug: "stol-peregovorov-na-metal-karkase-drive-183",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.183.name",
    descriptionKey: "products.catalog.items.183.description",
    shortDescriptionKey: "products.catalog.items.183.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TMT-L16-28014075",
    size: "2800*1400*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "183-1",
        size: "2800*1400*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TMT-L16-28014075-V1",
      },
      {
        id: "183-2",
        size: "2800*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TMT-L16-28014075-V2",
      },
    ],
  },
  // Рабочая станция на 2 места (на метал.к-се) | series: DRIVE | source sheet section: board
  {
    id: "184",
    slug: "rabochaya-stantsiya-na-2-mesta-na-metal-k-se-drive-184",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.184.name",
    descriptionKey: "products.catalog.items.184.description",
    shortDescriptionKey: "products.catalog.items.184.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBL-L16-14014075-01",
    size: "1400*1400*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "184-1",
        size: "1400*1400*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-14014075-01-V1",
      },
      {
        id: "184-2",
        size: "1400*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-14014075-01-V2",
      },
    ],
  },
  // Рабочая станция на 4 места (на метал.к-се) | series: DRIVE | source sheet section: board
  {
    id: "185",
    slug: "rabochaya-stantsiya-na-4-mesta-na-metal-k-se-drive-185",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.185.name",
    descriptionKey: "products.catalog.items.185.description",
    shortDescriptionKey: "products.catalog.items.185.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBL-L16-28014075-01",
    sizes: ["2800*1400*750", "3500*1300*755"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "185-1",
        size: "2800*1400*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-28014075-01-V1",
      },
      {
        id: "185-2",
        size: "3500*1300*755",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-28014075-01-V2",
      },
      {
        id: "185-3",
        size: "2800*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-28014075-01-V3",
      },
      {
        id: "185-4",
        size: "3500*1300*755",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-28014075-01-V4",
      },
    ],
  },
  // Рабочая станция на 2 места с тумбой | series: DRIVE | source sheet section: board
  {
    id: "186",
    slug: "rabochaya-stantsiya-na-2-mesta-s-tumboy-drive-186",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.186.name",
    descriptionKey: "products.catalog.items.186.description",
    shortDescriptionKey: "products.catalog.items.186.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBL-L16-16515075",
    size: "1650*1500*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "186-1",
        size: "1650*1500*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-16515075-V1",
      },
      {
        id: "186-2",
        size: "1650*1500*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-16515075-V2",
      },
    ],
  },
  // Стол офисный | series: DRIVE | source sheet section: board
  {
    id: "187",
    slug: "stol-ofisnyy-drive-187",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.187.name",
    descriptionKey: "products.catalog.items.187.description",
    shortDescriptionKey: "products.catalog.items.187.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBL-L16-1407075",
    sizes: ["1400*700*750", "1400*1400*750", "2800*1400*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "187-1",
        size: "1400*700*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-1407075-V1",
      },
      {
        id: "187-2",
        size: "1400*1400*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-1407075-V2",
      },
      {
        id: "187-3",
        size: "2800*1400*750",
        material: "ЛДСП",
        sku: "OFF-DRV-TBL-L16-1407075-V3",
      },
      {
        id: "187-4",
        size: "1400*700*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-1407075-V4",
      },
      {
        id: "187-5",
        size: "1400*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-1407075-V5",
      },
      {
        id: "187-6",
        size: "2800*1400*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBL-L16-1407075-V6",
      },
    ],
  },
  // Тумба мобильная | series: DRIVE | source sheet section: board
  {
    id: "188",
    slug: "tumba-mobilnaya-drive-188",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.188.name",
    descriptionKey: "products.catalog.items.188.description",
    shortDescriptionKey: "products.catalog.items.188.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBM-L16-454965",
    size: "450*490*650",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "188-1",
        size: "450*490*650",
        material: "ЛДСП",
        sku: "OFF-DRV-TBM-L16-454965-V1",
      },
      {
        id: "188-2",
        size: "450*490*650",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBM-L16-454965-V2",
      },
    ],
  },
  // Тумба офисная | series: DRIVE | source sheet section: board
  {
    id: "189",
    slug: "tumba-ofisnaya-drive-189",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.189.name",
    descriptionKey: "products.catalog.items.189.description",
    shortDescriptionKey: "products.catalog.items.189.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBA-L16-444465",
    size: "440*440*655",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "189-1",
        size: "440*440*655",
        material: "ЛДСП",
        sku: "OFF-DRV-TBA-L16-444465-V1",
      },
      {
        id: "189-2",
        size: "440*440*655",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBA-L16-444465-V2",
      },
    ],
  },
  // Тумба подвесная | series: DRIVE | source sheet section: board
  {
    id: "190",
    slug: "tumba-podvesnaya-drive-190",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.190.name",
    descriptionKey: "products.catalog.items.190.description",
    shortDescriptionKey: "products.catalog.items.190.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-TBA-L16-293467",
    size: "296*341*67",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "190-1",
        size: "296*341*67",
        material: "ЛДСП",
        sku: "OFF-DRV-TBA-L16-293467-V1",
      },
      {
        id: "190-2",
        size: "296*341*67",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-TBA-L16-293467-V2",
      },
    ],
  },
  // Шкаф для документов | series: DRIVE | source sheet section: board
  {
    id: "191",
    slug: "shkaf-dlya-dokumentov-drive-191",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.191.name",
    descriptionKey: "products.catalog.items.191.description",
    shortDescriptionKey: "products.catalog.items.191.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-CBD-L16-8040190-01",
    sizes: ["800*400*1900", "800*400*2000", "1800*400*1900", "1800*400*2000", "1700*400*1350"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "191-1",
        size: "800*400*1900",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-01-V1",
      },
      {
        id: "191-2",
        size: "800*400*2000",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-01-V2",
      },
      {
        id: "191-3",
        size: "1800*400*1900",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-01-V3",
      },
      {
        id: "191-4",
        size: "1800*400*2000",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-01-V4",
      },
      {
        id: "191-5",
        size: "1700*400*1350",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-01-V5",
      },
      {
        id: "191-6",
        size: "800*400*1900",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-01-V6",
      },
      {
        id: "191-7",
        size: "800*400*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-01-V7",
      },
      {
        id: "191-8",
        size: "1800*400*1900",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-01-V8",
      },
      {
        id: "191-9",
        size: "1800*400*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-01-V9",
      },
      {
        id: "191-10",
        size: "1700*400*1350",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-01-V10",
      },
    ],
  },
  // Шкаф для документов (алюм. фасад) | series: DRIVE | source sheet section: board
  {
    id: "192",
    slug: "shkaf-dlya-dokumentov-alyum-fasad-drive-192",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.192.name",
    descriptionKey: "products.catalog.items.192.description",
    shortDescriptionKey: "products.catalog.items.192.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-CBD-L16-8040190-02",
    sizes: ["800*400*1900", "800*400*2000", "1700*400*1350"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "192-1",
        size: "800*400*1900",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-02-V1",
      },
      {
        id: "192-2",
        size: "800*400*2000",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-02-V2",
      },
      {
        id: "192-3",
        size: "1700*400*1350",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-8040190-02-V3",
      },
      {
        id: "192-4",
        size: "800*400*1900",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-02-V4",
      },
      {
        id: "192-5",
        size: "800*400*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-02-V5",
      },
      {
        id: "192-6",
        size: "1700*400*1350",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-8040190-02-V6",
      },
    ],
  },
  // Шкаф для одежды | series: DRIVE | source sheet section: board
  {
    id: "193",
    slug: "shkaf-dlya-odezhdy-drive-193",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.193.name",
    descriptionKey: "products.catalog.items.193.description",
    shortDescriptionKey: "products.catalog.items.193.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-CBW-L16-8040190",
    sizes: ["800*400*1900", "800*400*2000"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "193-1",
        size: "800*400*1900",
        material: "ЛДСП",
        sku: "OFF-DRV-CBW-L16-8040190-V1",
      },
      {
        id: "193-2",
        size: "800*400*2000",
        material: "ЛДСП",
        sku: "OFF-DRV-CBW-L16-8040190-V2",
      },
      {
        id: "193-3",
        size: "800*400*1900",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBW-L16-8040190-V3",
      },
      {
        id: "193-4",
        size: "800*400*2000",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBW-L16-8040190-V4",
      },
    ],
  },
  // Шкаф комбинированный | series: DRIVE | source sheet section: board
  {
    id: "194",
    slug: "shkaf-kombinirovannyy-drive-194",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["drive"],
    images: [],
    nameKey: "products.catalog.items.194.name",
    descriptionKey: "products.catalog.items.194.description",
    shortDescriptionKey: "products.catalog.items.194.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DRV-CBD-L16-17040135-01",
    size: "1700*400*1350",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "194-1",
        size: "1700*400*1350",
        material: "ЛДСП",
        sku: "OFF-DRV-CBD-L16-17040135-01-V1",
      },
      {
        id: "194-2",
        size: "1700*400*1350",
        material: "ЛМДФ/МДФ",
        sku: "OFF-DRV-CBD-L16-17040135-01-V2",
      },
    ],
  },
  // Стол офисный (на метал.каркасе) | series: ART VISION | source sheet section: board
  {
    id: "195",
    slug: "stol-ofisnyy-na-metal-karkase-art-vision-195",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.195.name",
    descriptionKey: "products.catalog.items.195.description",
    shortDescriptionKey: "products.catalog.items.195.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBL-L16-16516575",
    sizes: ["1650*1650*750", "1637*870*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "195-1",
        size: "1650*1650*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-16516575-V1",
      },
      {
        id: "195-2",
        size: "1637*870*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-16516575-V2",
      },
      {
        id: "195-3",
        size: "1650*1650*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-16516575-V3",
      },
      {
        id: "195-4",
        size: "1637*870*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-16516575-V4",
      },
    ],
  },
  // Бенч-стол с тумбой (на метал.каркасе) | series: ART VISION | source sheet section: board
  {
    id: "196",
    slug: "bench-stol-s-tumboy-na-metal-karkase-art-vision-196",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.196.name",
    descriptionKey: "products.catalog.items.196.description",
    shortDescriptionKey: "products.catalog.items.196.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBL-L16-16317875",
    size: "1637*1780*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "196-1",
        size: "1637*1780*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-16317875-V1",
      },
      {
        id: "196-2",
        size: "1637*1780*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-16317875-V2",
      },
    ],
  },
  // Бенч-стол 2-ой с тумбой (на метал. каркасе) | series: ART VISION | source sheet section: board
  {
    id: "197",
    slug: "bench-stol-2-oy-s-tumboy-na-metal-karkase-art-vision-197",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.197.name",
    descriptionKey: "products.catalog.items.197.description",
    shortDescriptionKey: "products.catalog.items.197.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBL-L16-28317875",
    size: "2837*1780*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "197-1",
        size: "2837*1780*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-28317875-V1",
      },
      {
        id: "197-2",
        size: "2837*1780*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-28317875-V2",
      },
    ],
  },
  // Брифинг-приставка | series: ART VISION | source sheet section: board
  {
    id: "198",
    slug: "brifing-pristavka-art-vision-198",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.198.name",
    descriptionKey: "products.catalog.items.198.description",
    shortDescriptionKey: "products.catalog.items.198.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBA-L16-16516575",
    size: "1650*1650*750",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "198-1",
        size: "1650*1650*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBA-L16-16516575-V1",
      },
      {
        id: "198-2",
        size: "1650*1650*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBA-L16-16516575-V2",
      },
    ],
  },
  // Модульный стол | series: ART VISION | source sheet section: board
  {
    id: "199",
    slug: "modulnyy-stol-art-vision-199",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.199.name",
    descriptionKey: "products.catalog.items.199.description",
    shortDescriptionKey: "products.catalog.items.199.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBL-L16-1208075",
    sizes: ["1200*800*750", "1400*800*750", "1600*800*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "199-1",
        size: "1200*800*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-1208075-V1",
      },
      {
        id: "199-2",
        size: "1400*800*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-1208075-V2",
      },
      {
        id: "199-3",
        size: "1600*800*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-1208075-V3",
      },
      {
        id: "199-4",
        size: "1200*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-1208075-V4",
      },
      {
        id: "199-5",
        size: "1400*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-1208075-V5",
      },
      {
        id: "199-6",
        size: "1600*800*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-1208075-V6",
      },
    ],
  },
  // Модульный стол, двойной | series: ART VISION | source sheet section: board
  {
    id: "200",
    slug: "modulnyy-stol-dvoynoy-art-vision-200",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.200.name",
    descriptionKey: "products.catalog.items.200.description",
    shortDescriptionKey: "products.catalog.items.200.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBL-L16-12012475",
    sizes: ["1200*1240*750", "1400*1240*750", "1600*1240*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "200-1",
        size: "1200*1240*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-12012475-V1",
      },
      {
        id: "200-2",
        size: "1400*1240*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-12012475-V2",
      },
      {
        id: "200-3",
        size: "1600*1240*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBL-L16-12012475-V3",
      },
      {
        id: "200-4",
        size: "1200*1240*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-12012475-V4",
      },
      {
        id: "200-5",
        size: "1400*1240*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-12012475-V5",
      },
      {
        id: "200-6",
        size: "1600*1240*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBL-L16-12012475-V6",
      },
    ],
  },
  // Тумба мобильная | series: ART VISION | source sheet section: board
  {
    id: "201",
    slug: "tumba-mobilnaya-art-vision-201",
    categoryId: "office",
    subcategoryId: "office-mobile-cabinets",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.201.name",
    descriptionKey: "products.catalog.items.201.description",
    shortDescriptionKey: "products.catalog.items.201.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBM-L16-434467",
    size: "437*440*670",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "201-1",
        size: "437*440*670",
        material: "ЛДСП",
        sku: "OFF-AVS-TBM-L16-434467-V1",
      },
      {
        id: "201-2",
        size: "437*440*670",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBM-L16-434467-V2",
      },
    ],
  },
  // Тумба опорная | series: ART VISION | source sheet section: board
  {
    id: "202",
    slug: "tumba-opornaya-art-vision-202",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.202.name",
    descriptionKey: "products.catalog.items.202.description",
    shortDescriptionKey: "products.catalog.items.202.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-TBA-L16-438075",
    sizes: ["437*500*750", "437*370*750", "780*437*750"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "202-1",
        size: "437*500*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBA-L16-438075-V1",
      },
      {
        id: "202-2",
        size: "437*370*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBA-L16-438075-V2",
      },
      {
        id: "202-3",
        size: "780*437*750",
        material: "ЛДСП",
        sku: "OFF-AVS-TBA-L16-438075-V3",
      },
      {
        id: "202-4",
        size: "437*500*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBA-L16-438075-V4",
      },
      {
        id: "202-5",
        size: "437*370*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBA-L16-438075-V5",
      },
      {
        id: "202-6",
        size: "780*437*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-TBA-L16-438075-V6",
      },
    ],
  },
  // Шкаф-стеллаж торцевой | series: ART VISION | source sheet section: board
  {
    id: "203",
    slug: "shkaf-stellazh-tortsevoy-art-vision-203",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.203.name",
    descriptionKey: "products.catalog.items.203.description",
    shortDescriptionKey: "products.catalog.items.203.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-CBD-L16-3541126",
    sizes: ["350*417*1267", "350*414*2017"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "203-1",
        size: "350*417*1267",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-3541126-V1",
      },
      {
        id: "203-2",
        size: "350*414*2017",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-3541126-V2",
      },
      {
        id: "203-3",
        size: "350*417*1267",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-3541126-V3",
      },
      {
        id: "203-4",
        size: "350*414*2017",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-3541126-V4",
      },
    ],
  },
  // Шкаф для документов | series: ART VISION | source sheet section: board
  {
    id: "204",
    slug: "shkaf-dlya-dokumentov-art-vision-204",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.204.name",
    descriptionKey: "products.catalog.items.204.description",
    shortDescriptionKey: "products.catalog.items.204.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-CBD-L16-7041126",
    sizes: ["700*414*1267", "390*414*1267", "550*414*1267", "700*414*2017"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "204-1",
        size: "700*414*1267",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-7041126-V1",
      },
      {
        id: "204-2",
        size: "390*414*1267",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-7041126-V2",
      },
      {
        id: "204-3",
        size: "550*414*1267",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-7041126-V3",
      },
      {
        id: "204-4",
        size: "700*414*2017",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-7041126-V4",
      },
      {
        id: "204-5",
        size: "700*414*1267",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-7041126-V5",
      },
      {
        id: "204-6",
        size: "390*414*1267",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-7041126-V6",
      },
      {
        id: "204-7",
        size: "550*414*1267",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-7041126-V7",
      },
      {
        id: "204-8",
        size: "700*414*2017",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-7041126-V8",
      },
    ],
  },
  // Шкаф для одежды | series: ART VISION | source sheet section: board
  {
    id: "205",
    slug: "shkaf-dlya-odezhdy-art-vision-205",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.205.name",
    descriptionKey: "products.catalog.items.205.description",
    shortDescriptionKey: "products.catalog.items.205.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-CBW-L16-7041126",
    size: "700*414*1267",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "205-1",
        size: "700*414*1267",
        material: "ЛДСП",
        sku: "OFF-AVS-CBW-L16-7041126-V1",
      },
      {
        id: "205-2",
        size: "700*414*1267",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBW-L16-7041126-V2",
      },
    ],
  },
  // Шкаф стеллаж | series: ART VISION | source sheet section: board
  {
    id: "206",
    slug: "shkaf-stellazh-art-vision-206",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["art-vision"],
    images: [],
    nameKey: "products.catalog.items.206.name",
    descriptionKey: "products.catalog.items.206.description",
    shortDescriptionKey: "products.catalog.items.206.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AVS-CBD-L16-3941201",
    sizes: ["390*414*2017", "550*414*2017"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "206-1",
        size: "390*414*2017",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-3941201-V1",
      },
      {
        id: "206-2",
        size: "550*414*2017",
        material: "ЛДСП",
        sku: "OFF-AVS-CBD-L16-3941201-V2",
      },
      {
        id: "206-3",
        size: "390*414*2017",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-3941201-V3",
      },
      {
        id: "206-4",
        size: "550*414*2017",
        material: "ЛМДФ/МДФ",
        sku: "OFF-AVS-CBD-L16-3941201-V4",
      },
    ],
  },
  // Стол офисный | series: METAR | source sheet section: board
  {
    id: "207",
    slug: "stol-ofisnyy-metar-207",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["metar"],
    images: [],
    nameKey: "products.catalog.items.207.name",
    descriptionKey: "products.catalog.items.207.description",
    shortDescriptionKey: "products.catalog.items.207.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-MTR-TBL-M16-22010075-01",
    sizes: ["2200*1000*750", "2400*1000*750", "1600*760*750"],
    material: "ЛМДФ/МДФ",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "207-1",
        size: "2200*1000*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-MTR-TBL-M16-22010075-01-V1",
      },
      {
        id: "207-2",
        size: "2400*1000*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-MTR-TBL-M16-22010075-01-V2",
      },
      {
        id: "207-3",
        size: "1600*760*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-MTR-TBL-M16-22010075-01-V3",
      },
      {
        id: "207-4",
        size: "2200*1000*750",
        material: "ЛМДФ/МДФ",
        sku: "OFF-MTR-TBL-M16-22010075-01-V4",
      },
    ],
  },
  // Приставной стол | series: METAR | source sheet section: board
  {
    id: "208",
    slug: "pristavnoy-stol-metar-208",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["metar"],
    images: [],
    nameKey: "products.catalog.items.208.name",
    descriptionKey: "products.catalog.items.208.description",
    shortDescriptionKey: "products.catalog.items.208.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1200*800*750",
    material: "ЛМДФ/МДФ",
    sku: "OFF-MTR-TBA-M16-1208075",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Стол для переговоров | series: NEGOZIATORE | source sheet section: conference
  {
    id: "209",
    slug: "stol-dlya-peregovorov-negoziatore-209",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore"],
    images: [],
    nameKey: "products.catalog.items.209.name",
    descriptionKey: "products.catalog.items.209.description",
    shortDescriptionKey: "products.catalog.items.209.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NEG-TMT-L16-32016075",
    sizes: ["3200*1600*750", "4000*1600*750", "4800*1600*750", "6000*1600*750", "6400*1600*750", "8000*1600*750", "1600*3200*750", "3200*3200*750", "4800*3200*750", "1600*1600*750", "4000*4000*750", "4800*4800*750", "6000*400*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "209-1",
        size: "3200*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V1",
      },
      {
        id: "209-2",
        size: "4000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V2",
      },
      {
        id: "209-3",
        size: "4800*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V3",
      },
      {
        id: "209-4",
        size: "6000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V4",
      },
      {
        id: "209-5",
        size: "6400*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V5",
      },
      {
        id: "209-6",
        size: "8000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V6",
      },
      {
        id: "209-7",
        size: "1600*3200*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V7",
      },
      {
        id: "209-8",
        size: "3200*3200*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V8",
      },
      {
        id: "209-9",
        size: "4800*3200*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V9",
      },
      {
        id: "209-10",
        size: "1600*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V10",
      },
      {
        id: "209-11",
        size: "3200*3200*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V11",
      },
      {
        id: "209-12",
        size: "4000*4000*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V12",
      },
      {
        id: "209-13",
        size: "4800*4800*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V13",
      },
      {
        id: "209-14",
        size: "4800*3200*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V14",
      },
      {
        id: "209-15",
        size: "6000*400*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-32016075-V15",
      },
    ],
  },
  // Начальный модуль | series: NEGOZIATORE | source sheet section: conference
  {
    id: "210",
    slug: "nachalnyy-modul-negoziatore-210",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore"],
    images: [],
    nameKey: "products.catalog.items.210.name",
    descriptionKey: "products.catalog.items.210.description",
    shortDescriptionKey: "products.catalog.items.210.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NEG-TMT-L16-16016075-01",
    sizes: ["1600*1600*750", "2000*1600*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "210-1",
        size: "1600*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-01-V1",
      },
      {
        id: "210-2",
        size: "2000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-01-V2",
      },
    ],
  },
  // Проходной модуль | series: NEGOZIATORE | source sheet section: conference
  {
    id: "211",
    slug: "prohodnoy-modul-negoziatore-211",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore"],
    images: [],
    nameKey: "products.catalog.items.211.name",
    descriptionKey: "products.catalog.items.211.description",
    shortDescriptionKey: "products.catalog.items.211.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NEG-TMT-L16-16016075-02",
    sizes: ["1600*1600*750", "2000*1600*750", "1600*800*750", "2000*800*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "211-1",
        size: "1600*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-02-V1",
      },
      {
        id: "211-2",
        size: "2000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-02-V2",
      },
      {
        id: "211-3",
        size: "1600*800*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-02-V3",
      },
      {
        id: "211-4",
        size: "2000*800*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-02-V4",
      },
    ],
  },
  // Проходной-угловой модуль | series: NEGOZIATORE | source sheet section: conference
  {
    id: "212",
    slug: "prohodnoy-uglovoy-modul-negoziatore-212",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore"],
    images: [],
    nameKey: "products.catalog.items.212.name",
    descriptionKey: "products.catalog.items.212.description",
    shortDescriptionKey: "products.catalog.items.212.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NEG-TMT-L16-16016075-03",
    sizes: ["1600*1600*750", "2000*1600*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "212-1",
        size: "1600*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-03-V1",
      },
      {
        id: "212-2",
        size: "2000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-03-V2",
      },
    ],
  },
  // Завершающий модуль | series: NEGOZIATORE | source sheet section: conference
  {
    id: "213",
    slug: "zavershayuschiy-modul-negoziatore-213",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore"],
    images: [],
    nameKey: "products.catalog.items.213.name",
    descriptionKey: "products.catalog.items.213.description",
    shortDescriptionKey: "products.catalog.items.213.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NEG-TMT-L16-1608075-01",
    sizes: ["1600*800*750", "2000*800*750", "1600*1600*750", "2000*1600*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "213-1",
        size: "1600*800*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-1608075-01-V1",
      },
      {
        id: "213-2",
        size: "2000*800*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-1608075-01-V2",
      },
      {
        id: "213-3",
        size: "1600*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-1608075-01-V3",
      },
      {
        id: "213-4",
        size: "2000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-1608075-01-V4",
      },
    ],
  },
  // Завершающий-угловой модуль | series: NEGOZIATORE | source sheet section: conference
  {
    id: "214",
    slug: "zavershayuschiy-uglovoy-modul-negoziatore-214",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore"],
    images: [],
    nameKey: "products.catalog.items.214.name",
    descriptionKey: "products.catalog.items.214.description",
    shortDescriptionKey: "products.catalog.items.214.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NEG-TMT-L16-16016075-04",
    sizes: ["1600*1600*750", "2000*1600*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "214-1",
        size: "1600*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-04-V1",
      },
      {
        id: "214-2",
        size: "2000*1600*750",
        material: "ЛДСП",
        sku: "OFF-NEG-TMT-L16-16016075-04-V2",
      },
    ],
  },
  // Стол переговорный | series: VESTA | source sheet section: conference
  {
    id: "215",
    slug: "stol-peregovornyy-vesta-215",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["vesta"],
    images: [],
    nameKey: "products.catalog.items.215.name",
    descriptionKey: "products.catalog.items.215.description",
    shortDescriptionKey: "products.catalog.items.215.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-VES-TMT-L16-1608075",
    sizes: ["1600*800*750", "1600*1000*750", "2200*1000*750", "3200*1000*750", "3800*1000*750", "4140*1800*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "215-1",
        size: "1600*800*750",
        material: "ЛДСП",
        sku: "OFF-VES-TMT-L16-1608075-V1",
      },
      {
        id: "215-2",
        size: "1600*1000*750",
        material: "ЛДСП",
        sku: "OFF-VES-TMT-L16-1608075-V2",
      },
      {
        id: "215-3",
        size: "2200*1000*750",
        material: "ЛДСП",
        sku: "OFF-VES-TMT-L16-1608075-V3",
      },
      {
        id: "215-4",
        size: "3200*1000*750",
        material: "ЛДСП",
        sku: "OFF-VES-TMT-L16-1608075-V4",
      },
      {
        id: "215-5",
        size: "3800*1000*750",
        material: "ЛДСП",
        sku: "OFF-VES-TMT-L16-1608075-V5",
      },
      {
        id: "215-6",
        size: "4140*1800*750",
        material: "ЛДСП",
        sku: "OFF-VES-TMT-L16-1608075-V6",
      },
    ],
  },
  // Стол переговорный | series: ALTAGAMMA | source sheet section: conference
  {
    id: "216",
    slug: "stol-peregovornyy-altagamma-216",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["altagamma"],
    images: [],
    nameKey: "products.catalog.items.216.name",
    descriptionKey: "products.catalog.items.216.description",
    shortDescriptionKey: "products.catalog.items.216.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ALG-TMT-L16-22013075",
    sizes: ["2200*1300*750", "3000*1500*750", "4000*1500*750", "5000*1500*750", "6000*1500*750", "2300*1200*750", "4000*1200*750", "5800*1200*750", "3100*1500*750", "3500*1500*750", "4600*1500*750", "6100*1500*750", "7600*1500*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "216-1",
        size: "2200*1300*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V1",
      },
      {
        id: "216-2",
        size: "3000*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V2",
      },
      {
        id: "216-3",
        size: "4000*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V3",
      },
      {
        id: "216-4",
        size: "5000*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V4",
      },
      {
        id: "216-5",
        size: "6000*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V5",
      },
      {
        id: "216-6",
        size: "2300*1200*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V6",
      },
      {
        id: "216-7",
        size: "4000*1200*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V7",
      },
      {
        id: "216-8",
        size: "5800*1200*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V8",
      },
      {
        id: "216-9",
        size: "3100*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V9",
      },
      {
        id: "216-10",
        size: "3500*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V10",
      },
      {
        id: "216-11",
        size: "4600*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V11",
      },
      {
        id: "216-12",
        size: "6100*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V12",
      },
      {
        id: "216-13",
        size: "7600*1500*750",
        material: "ЛДСП",
        sku: "OFF-ALG-TMT-L16-22013075-V13",
      },
    ],
  },
  // Стол переговорный | series: GOLIATH | source sheet section: conference
  {
    id: "217",
    slug: "stol-peregovornyy-goliath-217",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["goliath"],
    images: [],
    nameKey: "products.catalog.items.217.name",
    descriptionKey: "products.catalog.items.217.description",
    shortDescriptionKey: "products.catalog.items.217.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GOL-TMT-L16-D12075",
    sizes: ["1200*750", "1350*750", "2200*750*750", "3200*1350*750", "4050*1350*750", "5250*1350*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "217-1",
        size: "1200*750",
        material: "ЛДСП",
        sku: "OFF-GOL-TMT-L16-D12075-V1",
      },
      {
        id: "217-2",
        size: "1350*750",
        material: "ЛДСП",
        sku: "OFF-GOL-TMT-L16-D12075-V2",
      },
      {
        id: "217-3",
        size: "2200*750*750",
        material: "ЛДСП",
        sku: "OFF-GOL-TMT-L16-D12075-V3",
      },
      {
        id: "217-4",
        size: "3200*1350*750",
        material: "ЛДСП",
        sku: "OFF-GOL-TMT-L16-D12075-V4",
      },
      {
        id: "217-5",
        size: "4050*1350*750",
        material: "ЛДСП",
        sku: "OFF-GOL-TMT-L16-D12075-V5",
      },
      {
        id: "217-6",
        size: "5250*1350*750",
        material: "ЛДСП",
        sku: "OFF-GOL-TMT-L16-D12075-V6",
      },
    ],
  },
  // Стол переговорный | series: QUEBEC | source sheet section: conference
  {
    id: "218",
    slug: "stol-peregovornyy-quebec-218",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["quebec"],
    images: [],
    nameKey: "products.catalog.items.218.name",
    descriptionKey: "products.catalog.items.218.description",
    shortDescriptionKey: "products.catalog.items.218.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-QUB-TMT-L16-10010075",
    sizes: ["1000*1000*750", "1000*800*750", "2000*900*750", "3000*1300*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "218-1",
        size: "1000*1000*750",
        material: "ЛДСП",
        sku: "OFF-QUB-TMT-L16-10010075-V1",
      },
      {
        id: "218-2",
        size: "1000*800*750",
        material: "ЛДСП",
        sku: "OFF-QUB-TMT-L16-10010075-V2",
      },
      {
        id: "218-3",
        size: "2000*900*750",
        material: "ЛДСП",
        sku: "OFF-QUB-TMT-L16-10010075-V3",
      },
      {
        id: "218-4",
        size: "3000*1300*750",
        material: "ЛДСП",
        sku: "OFF-QUB-TMT-L16-10010075-V4",
      },
    ],
  },
  // Стол переговорный | series: HAVANA | source sheet section: conference
  {
    id: "219",
    slug: "stol-peregovornyy-havana-219",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["havana"],
    images: [],
    nameKey: "products.catalog.items.219.name",
    descriptionKey: "products.catalog.items.219.description",
    shortDescriptionKey: "products.catalog.items.219.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-HAV-TMT-L16-D20075",
    sizes: ["2000*750", "2500*900*750", "2900*900*750", "3600*2000*750", "3600*3600*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "219-1",
        size: "2000*750",
        material: "ЛДСП",
        sku: "OFF-HAV-TMT-L16-D20075-V1",
      },
      {
        id: "219-2",
        size: "2500*900*750",
        material: "ЛДСП",
        sku: "OFF-HAV-TMT-L16-D20075-V2",
      },
      {
        id: "219-3",
        size: "2900*900*750",
        material: "ЛДСП",
        sku: "OFF-HAV-TMT-L16-D20075-V3",
      },
      {
        id: "219-4",
        size: "3600*2000*750",
        material: "ЛДСП",
        sku: "OFF-HAV-TMT-L16-D20075-V4",
      },
      {
        id: "219-5",
        size: "3600*3600*750",
        material: "ЛДСП",
        sku: "OFF-HAV-TMT-L16-D20075-V5",
      },
    ],
  },
  // Стол переговорный | series: ZION | source sheet section: conference
  {
    id: "220",
    slug: "stol-peregovornyy-zion-220",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["zion"],
    images: [],
    nameKey: "products.catalog.items.220.name",
    descriptionKey: "products.catalog.items.220.description",
    shortDescriptionKey: "products.catalog.items.220.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ZIO-TMT-L16-D807575",
    sizes: ["800*750", "1100*1100*750", "2200*1000*750", "2400*1200*750", "3600*1200*750", "4800*1200*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "220-1",
        size: "800*750",
        material: "ЛДСП",
        sku: "OFF-ZIO-TMT-L16-D807575-V1",
      },
      {
        id: "220-2",
        size: "1100*1100*750",
        material: "ЛДСП",
        sku: "OFF-ZIO-TMT-L16-D807575-V2",
      },
      {
        id: "220-3",
        size: "2200*1000*750",
        material: "ЛДСП",
        sku: "OFF-ZIO-TMT-L16-D807575-V3",
      },
      {
        id: "220-4",
        size: "2400*1200*750",
        material: "ЛДСП",
        sku: "OFF-ZIO-TMT-L16-D807575-V4",
      },
      {
        id: "220-5",
        size: "3600*1200*750",
        material: "ЛДСП",
        sku: "OFF-ZIO-TMT-L16-D807575-V5",
      },
      {
        id: "220-6",
        size: "4800*1200*750",
        material: "ЛДСП",
        sku: "OFF-ZIO-TMT-L16-D807575-V6",
      },
    ],
  },
  // Стол переговорный | series: FLEX | source sheet section: conference
  {
    id: "221",
    slug: "stol-peregovornyy-flex-221",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["flex"],
    images: [],
    nameKey: "products.catalog.items.221.name",
    descriptionKey: "products.catalog.items.221.description",
    shortDescriptionKey: "products.catalog.items.221.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-FLX-TMT-L16-D10075",
    sizes: ["1000*750", "1800*1200*750", "2300*1200*750", "3200*1200*750", "4740*1200*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "221-1",
        size: "1000*750",
        material: "ЛДСП",
        sku: "OFF-FLX-TMT-L16-D10075-V1",
      },
      {
        id: "221-2",
        size: "1800*1200*750",
        material: "ЛДСП",
        sku: "OFF-FLX-TMT-L16-D10075-V2",
      },
      {
        id: "221-3",
        size: "2300*1200*750",
        material: "ЛДСП",
        sku: "OFF-FLX-TMT-L16-D10075-V3",
      },
      {
        id: "221-4",
        size: "3200*1200*750",
        material: "ЛДСП",
        sku: "OFF-FLX-TMT-L16-D10075-V4",
      },
      {
        id: "221-5",
        size: "4740*1200*750",
        material: "ЛДСП",
        sku: "OFF-FLX-TMT-L16-D10075-V5",
      },
    ],
  },
  // Стол переговорный | series: NEGOZIATORE LITE | source sheet section: conference
  {
    id: "222",
    slug: "stol-peregovornyy-negoziatore-lite-222",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["negoziatore-lite"],
    images: [],
    nameKey: "products.catalog.items.222.name",
    descriptionKey: "products.catalog.items.222.description",
    shortDescriptionKey: "products.catalog.items.222.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-NGL-TMT-L16-14014075",
    sizes: ["1400*1400*750", "2400*1200*750", "2800*1400*750", "3600*1200*750", "4200*1400*750", "3600*2400*750", "4200*2800*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "222-1",
        size: "1400*1400*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V1",
      },
      {
        id: "222-2",
        size: "2400*1200*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V2",
      },
      {
        id: "222-3",
        size: "2800*1400*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V3",
      },
      {
        id: "222-4",
        size: "3600*1200*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V4",
      },
      {
        id: "222-5",
        size: "4200*1400*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V5",
      },
      {
        id: "222-6",
        size: "3600*2400*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V6",
      },
      {
        id: "222-7",
        size: "4200*2800*750",
        material: "ЛДСП",
        sku: "OFF-NGL-TMT-L16-14014075-V7",
      },
    ],
  },
  // Стол переговорный | series: SHIFT | source sheet section: conference
  {
    id: "223",
    slug: "stol-peregovornyy-shift-223",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["shift"],
    images: [],
    nameKey: "products.catalog.items.223.name",
    descriptionKey: "products.catalog.items.223.description",
    shortDescriptionKey: "products.catalog.items.223.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-SHF-TMT-L16-11011075",
    sizes: ["1100*1100*750", "1200*750", "2200*1100*750", "3300*1100*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "223-1",
        size: "1100*1100*750",
        material: "ЛДСП",
        sku: "OFF-SHF-TMT-L16-11011075-V1",
      },
      {
        id: "223-2",
        size: "1200*750",
        material: "ЛДСП",
        sku: "OFF-SHF-TMT-L16-11011075-V2",
      },
      {
        id: "223-3",
        size: "2200*1100*750",
        material: "ЛДСП",
        sku: "OFF-SHF-TMT-L16-11011075-V3",
      },
      {
        id: "223-4",
        size: "3300*1100*750",
        material: "ЛДСП",
        sku: "OFF-SHF-TMT-L16-11011075-V4",
      },
    ],
  },
  // Стол переговорный | series: ANCONA | source sheet section: conference
  {
    id: "224",
    slug: "stol-peregovornyy-ancona-224",
    categoryId: "office",
    subcategoryId: "office-conference-tables",
    collectionIds: ["ancona"],
    images: [],
    nameKey: "products.catalog.items.224.name",
    descriptionKey: "products.catalog.items.224.description",
    shortDescriptionKey: "products.catalog.items.224.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ANC-TMT-L16-12012075",
    sizes: ["1200*1200*750", "2400*1100*750", "3200*1200*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "224-1",
        size: "1200*1200*750",
        material: "ЛДСП",
        sku: "OFF-ANC-TMT-L16-12012075-V1",
      },
      {
        id: "224-2",
        size: "2400*1100*750",
        material: "ЛДСП",
        sku: "OFF-ANC-TMT-L16-12012075-V2",
      },
      {
        id: "224-3",
        size: "3200*1200*750",
        material: "ЛДСП",
        sku: "OFF-ANC-TMT-L16-12012075-V3",
      },
    ],
  },
  // Стол офисный | series: ONIX | source sheet section: workplace
  {
    id: "225",
    slug: "stol-ofisnyy-onix-225",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["onix"],
    images: [],
    nameKey: "products.catalog.items.225.name",
    descriptionKey: "products.catalog.items.225.description",
    shortDescriptionKey: "products.catalog.items.225.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ONI-TBL-L16-23980112",
    sizes: ["2392*800*1120", "2792*800*1120", "2392*1675*1120", "2792*1675*1120"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "225-1",
        size: "2392*800*1120",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-23980112-V1",
      },
      {
        id: "225-2",
        size: "2792*800*1120",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-23980112-V2",
      },
      {
        id: "225-3",
        size: "2392*1675*1120",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-23980112-V3",
      },
      {
        id: "225-4",
        size: "2792*1675*1120",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-23980112-V4",
      },
    ],
  },
  // Модульный стол | series: ONIX | source sheet section: workplace
  {
    id: "226",
    slug: "modulnyy-stol-onix-226",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["onix"],
    images: [],
    nameKey: "products.catalog.items.226.name",
    descriptionKey: "products.catalog.items.226.description",
    shortDescriptionKey: "products.catalog.items.226.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ONI-TBL-L16-787275",
    sizes: ["780*720*750", "780*800*750", "980*720*750", "980*800*750", "1180*720*750", "1180*800*750", "1380*720*750", "1380*800*750", "1580*720*750", "1580*800*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "226-1",
        size: "780*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V1",
      },
      {
        id: "226-2",
        size: "780*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V2",
      },
      {
        id: "226-3",
        size: "980*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V3",
      },
      {
        id: "226-4",
        size: "980*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V4",
      },
      {
        id: "226-5",
        size: "1180*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V5",
      },
      {
        id: "226-6",
        size: "1180*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V6",
      },
      {
        id: "226-7",
        size: "1380*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V7",
      },
      {
        id: "226-8",
        size: "1380*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V8",
      },
      {
        id: "226-9",
        size: "1580*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V9",
      },
      {
        id: "226-10",
        size: "1580*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBL-L16-787275-V10",
      },
    ],
  },
  // Модульная тумба (приставная) | series: ONIX | source sheet section: workplace
  {
    id: "227",
    slug: "modulnaya-tumba-pristavnaya-onix-227",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["onix"],
    images: [],
    nameKey: "products.catalog.items.227.name",
    descriptionKey: "products.catalog.items.227.description",
    shortDescriptionKey: "products.catalog.items.227.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ONI-TBA-L16-4372112",
    sizes: ["432*720*1120", "432*800*1120", "432*720*750", "432*800*750", "432*1475*750", "432*1635*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "227-1",
        size: "432*720*1120",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V1",
      },
      {
        id: "227-2",
        size: "432*800*1120",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V2",
      },
      {
        id: "227-3",
        size: "432*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V3",
      },
      {
        id: "227-4",
        size: "432*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V4",
      },
      {
        id: "227-5",
        size: "432*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V5",
      },
      {
        id: "227-6",
        size: "432*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V6",
      },
      {
        id: "227-7",
        size: "432*720*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V7",
      },
      {
        id: "227-8",
        size: "432*800*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V8",
      },
      {
        id: "227-9",
        size: "432*1475*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V9",
      },
      {
        id: "227-10",
        size: "432*1635*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V10",
      },
      {
        id: "227-11",
        size: "432*1475*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V11",
      },
      {
        id: "227-12",
        size: "432*1635*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V12",
      },
      {
        id: "227-13",
        size: "432*1475*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V13",
      },
      {
        id: "227-14",
        size: "432*1635*750",
        material: "ЛДСП",
        sku: "OFF-ONI-TBA-L16-4372112-V14",
      },
    ],
  },
  // Стол комбинированный | series: LOFTIS | source sheet section: workplace
  {
    id: "228",
    slug: "stol-kombinirovannyy-loftis-228",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["loftis"],
    images: [],
    nameKey: "products.catalog.items.228.name",
    descriptionKey: "products.catalog.items.228.description",
    shortDescriptionKey: "products.catalog.items.228.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LOF-TBL-L16-15684151",
    sizes: ["1560*842*1517", "1042*600*1500", "1160*500*930"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "228-1",
        size: "1560*842*1517",
        material: "ЛДСП",
        sku: "OFF-LOF-TBL-L16-15684151-V1",
      },
      {
        id: "228-2",
        size: "1042*600*1500",
        material: "ЛДСП",
        sku: "OFF-LOF-TBL-L16-15684151-V2",
      },
      {
        id: "228-3",
        size: "1160*500*930",
        material: "ЛДСП",
        sku: "OFF-LOF-TBL-L16-15684151-V3",
      },
    ],
  },
  // Стол рабочий | series: LOFTIS | source sheet section: workplace
  {
    id: "229",
    slug: "stol-rabochiy-loftis-229",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["loftis"],
    images: [],
    nameKey: "products.catalog.items.229.name",
    descriptionKey: "products.catalog.items.229.description",
    shortDescriptionKey: "products.catalog.items.229.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LOF-TBL-L16-13616075",
    sizes: ["1360*1606*750", "1560*1606*750", "1760*1606*750"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "229-1",
        size: "1360*1606*750",
        material: "ЛДСП",
        sku: "OFF-LOF-TBL-L16-13616075-V1",
      },
      {
        id: "229-2",
        size: "1560*1606*750",
        material: "ЛДСП",
        sku: "OFF-LOF-TBL-L16-13616075-V2",
      },
      {
        id: "229-3",
        size: "1760*1606*750",
        material: "ЛДСП",
        sku: "OFF-LOF-TBL-L16-13616075-V3",
      },
    ],
  },
  // Рабочая станция | series: AESTHETICS | source sheet section: workplace
  {
    id: "230",
    slug: "rabochaya-stantsiya-aesthetics-230",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["aesthetics"],
    images: [],
    nameKey: "products.catalog.items.230.name",
    descriptionKey: "products.catalog.items.230.description",
    shortDescriptionKey: "products.catalog.items.230.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-AES-TBL-L16-300159152",
    sizes: ["3000*1590*1520", "3000*1790*1520", "3000*1990*1520", "2770*1500*1520", "3170*1500*1520", "3570*1500*1520", "1590*1500*1135", "1790*1500*1135", "1990*1500*1135"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "230-1",
        size: "3000*1590*1520",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V1",
      },
      {
        id: "230-2",
        size: "3000*1790*1520",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V2",
      },
      {
        id: "230-3",
        size: "3000*1990*1520",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V3",
      },
      {
        id: "230-4",
        size: "2770*1500*1520",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V4",
      },
      {
        id: "230-5",
        size: "3170*1500*1520",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V5",
      },
      {
        id: "230-6",
        size: "3570*1500*1520",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V6",
      },
      {
        id: "230-7",
        size: "1590*1500*1135",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V7",
      },
      {
        id: "230-8",
        size: "1790*1500*1135",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V8",
      },
      {
        id: "230-9",
        size: "1990*1500*1135",
        material: "ЛДСП",
        sku: "OFF-AES-TBL-L16-300159152-V9",
      },
    ],
  },
  // Стол рабочий | series: IDEA | source sheet section: workplace
  {
    id: "231",
    slug: "stol-rabochiy-idea-231",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["idea"],
    images: [],
    nameKey: "products.catalog.items.231.name",
    descriptionKey: "products.catalog.items.231.description",
    shortDescriptionKey: "products.catalog.items.231.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-IDE-TBL-L16-1357085",
    sizes: ["1350*700*850", "1320*580*760", "1400*650*760", "1200*470*760"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "231-1",
        size: "1350*700*850",
        material: "ЛДСП",
        sku: "OFF-IDE-TBL-L16-1357085-V1",
      },
      {
        id: "231-2",
        size: "1320*580*760",
        material: "ЛДСП",
        sku: "OFF-IDE-TBL-L16-1357085-V2",
      },
      {
        id: "231-3",
        size: "1400*650*760",
        material: "ЛДСП",
        sku: "OFF-IDE-TBL-L16-1357085-V3",
      },
      {
        id: "231-4",
        size: "1200*470*760",
        material: "ЛДСП",
        sku: "OFF-IDE-TBL-L16-1357085-V4",
      },
    ],
  },
  // Стол рабочий | series: ERGOLINE | source sheet section: workplace
  {
    id: "232",
    slug: "stol-rabochiy-ergoline-232",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["ergoline"],
    images: [],
    nameKey: "products.catalog.items.232.name",
    descriptionKey: "products.catalog.items.232.description",
    shortDescriptionKey: "products.catalog.items.232.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-ERG-TBL-L16-1216982",
    sizes: ["1212*690*822", "1412*690*822", "1612*690*822", "1412*1600*1187", "1612*1600*1187", "2408*1380*1187", "2808*1380*1187", "3208*1380*1187"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "232-1",
        size: "1212*690*822",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V1",
      },
      {
        id: "232-2",
        size: "1412*690*822",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V2",
      },
      {
        id: "232-3",
        size: "1612*690*822",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V3",
      },
      {
        id: "232-4",
        size: "1412*1600*1187",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V4",
      },
      {
        id: "232-5",
        size: "1612*1600*1187",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V5",
      },
      {
        id: "232-6",
        size: "2408*1380*1187",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V6",
      },
      {
        id: "232-7",
        size: "2808*1380*1187",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V7",
      },
      {
        id: "232-8",
        size: "3208*1380*1187",
        material: "ЛДСП",
        sku: "OFF-ERG-TBL-L16-1216982-V8",
      },
    ],
  },
  // Система эргономичных столов | series: ERGOLINE | source sheet section: workplace
  {
    id: "233",
    slug: "sistema-ergonomichnyh-stolov-ergoline-233",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["ergoline"],
    images: [],
    nameKey: "products.catalog.items.233.name",
    descriptionKey: "products.catalog.items.233.description",
    shortDescriptionKey: "products.catalog.items.233.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "2540*2270*1187",
    material: "ЛДСП",
    sku: "OFF-ERG-TBL-L16-254227118",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Стол офисный | series: TESS | source sheet section: workplace
  {
    id: "234",
    slug: "stol-ofisnyy-tess-234",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["tess"],
    images: [],
    nameKey: "products.catalog.items.234.name",
    descriptionKey: "products.catalog.items.234.description",
    shortDescriptionKey: "products.catalog.items.234.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-TES-TBL-L16-124207113",
    sizes: ["1240*2070*1130", "1140*2070*1130", "1640*2070*1130", "1840*2070*1130"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "234-1",
        size: "1240*2070*1130",
        material: "ЛДСП",
        sku: "OFF-TES-TBL-L16-124207113-V1",
      },
      {
        id: "234-2",
        size: "1140*2070*1130",
        material: "ЛДСП",
        sku: "OFF-TES-TBL-L16-124207113-V2",
      },
      {
        id: "234-3",
        size: "1640*2070*1130",
        material: "ЛДСП",
        sku: "OFF-TES-TBL-L16-124207113-V3",
      },
      {
        id: "234-4",
        size: "1840*2070*1130",
        material: "ЛДСП",
        sku: "OFF-TES-TBL-L16-124207113-V4",
      },
    ],
  },
  // Рабочая станция | series: BEATRIX | source sheet section: workplace
  {
    id: "235",
    slug: "rabochaya-stantsiya-beatrix-235",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["beatrix"],
    images: [],
    nameKey: "products.catalog.items.235.name",
    descriptionKey: "products.catalog.items.235.description",
    shortDescriptionKey: "products.catalog.items.235.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-BEA-TBL-L16-28012075",
    sizes: ["2800*1200*750", "2400*1200*1120", "1200*1200*750", "1400*1200*750", "1400*2400*750", "1600*2400*1120", "1600*1200*1120", "1500*1200*1120", "1500*600*1120"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "235-1",
        size: "2800*1200*750",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V1",
      },
      {
        id: "235-2",
        size: "2400*1200*1120",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V2",
      },
      {
        id: "235-3",
        size: "1200*1200*750",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V3",
      },
      {
        id: "235-4",
        size: "1400*1200*750",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V4",
      },
      {
        id: "235-5",
        size: "1400*2400*750",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V5",
      },
      {
        id: "235-6",
        size: "1600*2400*1120",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V6",
      },
      {
        id: "235-7",
        size: "1600*1200*1120",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V7",
      },
      {
        id: "235-8",
        size: "1400*1200*750",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V8",
      },
      {
        id: "235-9",
        size: "1600*1200*1120",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V9",
      },
      {
        id: "235-10",
        size: "1500*1200*1120",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V10",
      },
      {
        id: "235-11",
        size: "1500*600*1120",
        material: "ЛДСП",
        sku: "OFF-BEA-TBL-L16-28012075-V11",
      },
    ],
  },
  // Тумба под принтер | series: DECO RAFT | source sheet section: workplace
  {
    id: "236",
    slug: "tumba-pod-printer-deco-raft-236",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["deco-raft"],
    images: [],
    nameKey: "products.catalog.items.236.name",
    descriptionKey: "products.catalog.items.236.description",
    shortDescriptionKey: "products.catalog.items.236.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DEC-TBA-L16-1-545074",
    sizes: ["540*500*740", "740*500*740"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "236-1",
        size: "540*500*740",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1-545074-V1",
      },
      {
        id: "236-2",
        size: "540*500*740",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1-545074-V2",
      },
      {
        id: "236-3",
        size: "740*500*740",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1-545074-V3",
      },
      {
        id: "236-4",
        size: "740*500*740",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1-545074-V4",
      },
      {
        id: "236-5",
        size: "740*500*740",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1-545074-V5",
      },
    ],
  },
  // Шкаф для документов | series: DECO RAFT | source sheet section: workplace
  {
    id: "237",
    slug: "shkaf-dlya-dokumentov-deco-raft-237",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["deco-raft"],
    images: [],
    nameKey: "products.catalog.items.237.name",
    descriptionKey: "products.catalog.items.237.description",
    shortDescriptionKey: "products.catalog.items.237.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DEC-CBD-L16-1-6040210",
    sizes: ["600*400*2100", "800*400*2100"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "237-1",
        size: "600*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V1",
      },
      {
        id: "237-2",
        size: "600*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V2",
      },
      {
        id: "237-3",
        size: "600*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V3",
      },
      {
        id: "237-4",
        size: "600*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V4",
      },
      {
        id: "237-5",
        size: "800*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V5",
      },
      {
        id: "237-6",
        size: "800*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V6",
      },
      {
        id: "237-7",
        size: "800*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V7",
      },
      {
        id: "237-8",
        size: "800*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-1-6040210-V8",
      },
    ],
  },
  // Шкаф для одежды | series: DECO RAFT | source sheet section: workplace
  {
    id: "238",
    slug: "shkaf-dlya-odezhdy-deco-raft-238",
    categoryId: "office",
    subcategoryId: "office-wardrobes",
    collectionIds: ["deco-raft"],
    images: [],
    nameKey: "products.catalog.items.238.name",
    descriptionKey: "products.catalog.items.238.description",
    shortDescriptionKey: "products.catalog.items.238.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DEC-CBW-L16-6040210",
    sizes: ["600*400*2100", "800*400*2100"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "238-1",
        size: "600*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBW-L16-6040210-V1",
      },
      {
        id: "238-2",
        size: "800*400*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBW-L16-6040210-V2",
      },
    ],
  },
  // Шкаф комбинированный | series: DECO RAFT | source sheet section: workplace
  {
    id: "239",
    slug: "shkaf-kombinirovannyy-deco-raft-239",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["deco-raft"],
    images: [],
    nameKey: "products.catalog.items.239.name",
    descriptionKey: "products.catalog.items.239.description",
    shortDescriptionKey: "products.catalog.items.239.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1200*520*2200",
    material: "ЛДСП",
    sku: "OFF-DEC-CBD-L16-12052220",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Стеллаж | series: DECO RAFT | source sheet section: workplace
  {
    id: "240",
    slug: "stellazh-deco-raft-240",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["deco-raft"],
    images: [],
    nameKey: "products.catalog.items.240.name",
    descriptionKey: "products.catalog.items.240.description",
    shortDescriptionKey: "products.catalog.items.240.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DEC-CBD-L16-11039220",
    sizes: ["1100*390*2200", "1200*300*2100"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "240-1",
        size: "1100*390*2200",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-11039220-V1",
      },
      {
        id: "240-2",
        size: "1200*300*2100",
        material: "ЛДСП",
        sku: "OFF-DEC-CBD-L16-11039220-V2",
      },
    ],
  },
  // Тумба офисная | series: DECO RAFT | source sheet section: workplace
  {
    id: "241",
    slug: "tumba-ofisnaya-deco-raft-241",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["deco-raft"],
    images: [],
    nameKey: "products.catalog.items.241.name",
    descriptionKey: "products.catalog.items.241.description",
    shortDescriptionKey: "products.catalog.items.241.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-DEC-TBA-L16-1203560",
    sizes: ["1200*350*600", "1200*600*600"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "241-1",
        size: "1200*350*600",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1203560-V1",
      },
      {
        id: "241-2",
        size: "1200*600*600",
        material: "ЛДСП",
        sku: "OFF-DEC-TBA-L16-1203560-V2",
      },
    ],
  },
  // Операторский стол | series: OPERATOR | source sheet section: workplace
  {
    id: "242",
    slug: "operatorskiy-stol-operator-242",
    categoryId: "office",
    subcategoryId: "office-desks",
    collectionIds: ["operator"],
    images: [],
    nameKey: "products.catalog.items.242.name",
    descriptionKey: "products.catalog.items.242.description",
    shortDescriptionKey: "products.catalog.items.242.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-OPE-TBL-L16-1-9890120",
    sizes: ["980*900*1200", "1400*1016*1320"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "242-1",
        size: "980*900*1200",
        material: "ЛДСП",
        sku: "OFF-OPE-TBL-L16-1-9890120-V1",
      },
      {
        id: "242-2",
        size: "980*900*1200",
        material: "ЛДСП",
        sku: "OFF-OPE-TBL-L16-1-9890120-V2",
      },
      {
        id: "242-3",
        size: "1400*1016*1320",
        material: "ЛДСП",
        sku: "OFF-OPE-TBL-L16-1-9890120-V3",
      },
    ],
  },
  // Стойка ресепшен | series: LOUNGE | source sheet section: workplace
  {
    id: "243",
    slug: "stoyka-resepshen-lounge-243",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["lounge"],
    images: [],
    nameKey: "products.catalog.items.243.name",
    descriptionKey: "products.catalog.items.243.description",
    shortDescriptionKey: "products.catalog.items.243.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LOU-REC-L16-24375114",
    sizes: ["2432*750*1149", "2344*1765*1149", "2832*901*1161", "4232*901*1149"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "243-1",
        size: "2432*750*1149",
        material: "ЛДСП",
        sku: "OFF-LOU-REC-L16-24375114-V1",
      },
      {
        id: "243-2",
        size: "2344*1765*1149",
        material: "ЛДСП",
        sku: "OFF-LOU-REC-L16-24375114-V2",
      },
      {
        id: "243-3",
        size: "2832*901*1161",
        material: "ЛДСП",
        sku: "OFF-LOU-REC-L16-24375114-V3",
      },
      {
        id: "243-4",
        size: "4232*901*1149",
        material: "ЛДСП",
        sku: "OFF-LOU-REC-L16-24375114-V4",
      },
    ],
  },
  // Тумба приставная | series: LOUNGE | source sheet section: workplace
  {
    id: "244",
    slug: "tumba-pristavnaya-lounge-244",
    categoryId: "office",
    subcategoryId: "office-side-cabinets",
    collectionIds: ["lounge"],
    images: [],
    nameKey: "products.catalog.items.244.name",
    descriptionKey: "products.catalog.items.244.description",
    shortDescriptionKey: "products.catalog.items.244.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-LOU-TBA-L16-385372",
    sizes: ["388*536*725", "416*729*1129", "419*729*1129"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "244-1",
        size: "388*536*725",
        material: "ЛДСП",
        sku: "OFF-LOU-TBA-L16-385372-V1",
      },
      {
        id: "244-2",
        size: "416*729*1129",
        material: "ЛДСП",
        sku: "OFF-LOU-TBA-L16-385372-V2",
      },
      {
        id: "244-3",
        size: "419*729*1129",
        material: "ЛДСП",
        sku: "OFF-LOU-TBA-L16-385372-V3",
      },
    ],
  },
  // Стойка ресепшен | series: PARAMETRIUM | source sheet section: workplace
  {
    id: "245",
    slug: "stoyka-resepshen-parametrium-245",
    categoryId: "office",
    subcategoryId: "office-reception",
    collectionIds: ["parametrium"],
    images: [],
    nameKey: "products.catalog.items.245.name",
    descriptionKey: "products.catalog.items.245.description",
    shortDescriptionKey: "products.catalog.items.245.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-PAR-REC-L16-20080120",
    sizes: ["2000*800*1200", "3500*650*1100", "2000*700*1100"],
    material: "ЛДСП",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "245-1",
        size: "2000*800*1200",
        material: "ЛДСП",
        sku: "OFF-PAR-REC-L16-20080120-V1",
      },
      {
        id: "245-2",
        size: "3500*650*1100",
        material: "ЛДСП",
        sku: "OFF-PAR-REC-L16-20080120-V2",
      },
      {
        id: "245-3",
        size: "2000*700*1100",
        material: "ЛДСП",
        sku: "OFF-PAR-REC-L16-20080120-V3",
      },
    ],
  },
  // Шкаф | series: PARAMETRIUM | source sheet section: workplace
  {
    id: "246",
    slug: "shkaf-parametrium-246",
    categoryId: "office",
    subcategoryId: "office-document-cabinets",
    collectionIds: ["parametrium"],
    images: [],
    nameKey: "products.catalog.items.246.name",
    descriptionKey: "products.catalog.items.246.description",
    shortDescriptionKey: "products.catalog.items.246.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1800*350*350",
    material: "ЛДСП",
    sku: "OFF-PAR-CBD-L16-1803535",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Настенное панно | series: PARAMETRIUM | source sheet section: workplace
  {
    id: "247",
    slug: "nastennoe-panno-parametrium-247",
    categoryId: "office",
    subcategoryId: "office-accessories",
    collectionIds: ["parametrium"],
    images: [],
    nameKey: "products.catalog.items.247.name",
    descriptionKey: "products.catalog.items.247.description",
    shortDescriptionKey: "products.catalog.items.247.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    material: "ЛДСП",
    sku: "OFF-PAR-ACC-L16-000000000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Журнальные столы | series: GAU | source sheet section: coffeetable
  {
    id: "248",
    slug: "zhurnalnye-stoly-gau-248",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["gau"],
    images: [],
    nameKey: "products.catalog.items.248.name",
    descriptionKey: "products.catalog.items.248.description",
    shortDescriptionKey: "products.catalog.items.248.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-GAU-CST-L16-D4545",
    sizes: ["450*450", "650*300", "650*350", "650*400", "850*300", "850*350", "1100*300", "1100*350"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "248-1",
        size: "450*450",
        sku: "OFF-GAU-CST-L16-D4545-V1",
      },
      {
        id: "248-2",
        size: "650*300",
        sku: "OFF-GAU-CST-L16-D4545-V2",
      },
      {
        id: "248-3",
        size: "650*350",
        sku: "OFF-GAU-CST-L16-D4545-V3",
      },
      {
        id: "248-4",
        size: "650*400",
        sku: "OFF-GAU-CST-L16-D4545-V4",
      },
      {
        id: "248-5",
        size: "850*300",
        sku: "OFF-GAU-CST-L16-D4545-V5",
      },
      {
        id: "248-6",
        size: "850*350",
        sku: "OFF-GAU-CST-L16-D4545-V6",
      },
      {
        id: "248-7",
        size: "1100*300",
        sku: "OFF-GAU-CST-L16-D4545-V7",
      },
      {
        id: "248-8",
        size: "1100*350",
        sku: "OFF-GAU-CST-L16-D4545-V8",
      },
    ],
  },
  // Журнальные столы | series: CLICK | source sheet section: coffeetable
  {
    id: "249",
    slug: "zhurnalnye-stoly-click-249",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["click"],
    images: [],
    nameKey: "products.catalog.items.249.name",
    descriptionKey: "products.catalog.items.249.description",
    shortDescriptionKey: "products.catalog.items.249.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-CLK-CST-L16-D10043",
    sizes: ["1000*430", "700*480", "500*540"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "249-1",
        size: "1000*430",
        sku: "OFF-CLK-CST-L16-D10043-V1",
      },
      {
        id: "249-2",
        size: "700*480",
        sku: "OFF-CLK-CST-L16-D10043-V2",
      },
      {
        id: "249-3",
        size: "500*540",
        sku: "OFF-CLK-CST-L16-D10043-V3",
      },
    ],
  },
  // Кофейный столик | series: ZEO | source sheet section: coffeetable
  {
    id: "250",
    slug: "kofeynyy-stolik-zeo-250",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["zeo"],
    images: [],
    nameKey: "products.catalog.items.250.name",
    descriptionKey: "products.catalog.items.250.description",
    shortDescriptionKey: "products.catalog.items.250.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "325*345*450",
    sku: "OFF-ZEO-CST-L16-323445",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Журнальный столик | series: STIAN | source sheet section: coffeetable
  {
    id: "251",
    slug: "zhurnalnyy-stolik-stian-251",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["stian"],
    images: [],
    nameKey: "products.catalog.items.251.name",
    descriptionKey: "products.catalog.items.251.description",
    shortDescriptionKey: "products.catalog.items.251.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "500*500*550",
    sku: "OFF-STI-CST-L16-505055",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Журнальный столик | series: CLICK LITE | source sheet section: coffeetable
  {
    id: "252",
    slug: "zhurnalnyy-stolik-click-lite-252",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["click-lite"],
    images: [],
    nameKey: "products.catalog.items.252.name",
    descriptionKey: "products.catalog.items.252.description",
    shortDescriptionKey: "products.catalog.items.252.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "OFF-CLL-CST-L16-D5054",
    sizes: ["500*540", "700*480", "1000*430"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "252-1",
        size: "500*540",
        sku: "OFF-CLL-CST-L16-D5054-V1",
      },
      {
        id: "252-2",
        size: "700*480",
        sku: "OFF-CLL-CST-L16-D5054-V2",
      },
      {
        id: "252-3",
        size: "1000*430",
        sku: "OFF-CLL-CST-L16-D5054-V3",
      },
    ],
  },
  // Журнальный столик | series: TURN | source sheet section: coffeetable
  {
    id: "253",
    slug: "zhurnalnyy-stolik-turn-253",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["turn"],
    images: [],
    nameKey: "products.catalog.items.253.name",
    descriptionKey: "products.catalog.items.253.description",
    shortDescriptionKey: "products.catalog.items.253.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "620*450",
    sku: "OFF-TUR-CST-L16-D6245",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Журнальный столик | series: DOM | source sheet section: coffeetable
  {
    id: "254",
    slug: "zhurnalnyy-stolik-dom-254",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["dom"],
    images: [],
    nameKey: "products.catalog.items.254.name",
    descriptionKey: "products.catalog.items.254.description",
    shortDescriptionKey: "products.catalog.items.254.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "930*560",
    sku: "OFF-DOM-CST-L16-D9356",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кофейный столик | series: MEINPOSTEN | source sheet section: coffeetable
  {
    id: "255",
    slug: "kofeynyy-stolik-meinposten-255",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["meinposten"],
    images: [],
    nameKey: "products.catalog.items.255.name",
    descriptionKey: "products.catalog.items.255.description",
    shortDescriptionKey: "products.catalog.items.255.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "350*350*500",
    sku: "OFF-MEI-CST-L16-353550",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кофейный столик | series: MOBLE | source sheet section: coffeetable
  {
    id: "256",
    slug: "kofeynyy-stolik-moble-256",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["moble"],
    images: [],
    nameKey: "products.catalog.items.256.name",
    descriptionKey: "products.catalog.items.256.description",
    shortDescriptionKey: "products.catalog.items.256.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "500*450",
    sku: "OFF-MOB-CST-L16-D5045",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кофейный столик | series: COCKTAIL | source sheet section: coffeetable
  {
    id: "257",
    slug: "kofeynyy-stolik-cocktail-257",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["cocktail"],
    images: [],
    nameKey: "products.catalog.items.257.name",
    descriptionKey: "products.catalog.items.257.description",
    shortDescriptionKey: "products.catalog.items.257.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "800*450",
    sku: "OFF-COC-CST-L16-D8045",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Журнальный столик | series: GLOBB | source sheet section: coffeetable
  {
    id: "258",
    slug: "zhurnalnyy-stolik-globb-258",
    categoryId: "office",
    subcategoryId: "office-coffee-tables",
    collectionIds: ["globb"],
    images: [],
    nameKey: "products.catalog.items.258.name",
    descriptionKey: "products.catalog.items.258.description",
    shortDescriptionKey: "products.catalog.items.258.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "630*630*480",
    sku: "OFF-GLO-CST-L16-636348",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать двуспальная | series: MALM | source sheet section: bed
  {
    id: "259",
    slug: "krovat-dvuspalnaya-malm-259",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.259.name",
    descriptionKey: "products.catalog.items.259.description",
    shortDescriptionKey: "products.catalog.items.259.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1960*2090*1000",
    sku: "HOM-MLM-BED-M16-196209100",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать двуспальная с выдв. 2 ящиками | series: MALM | source sheet section: bed
  {
    id: "260",
    slug: "krovat-dvuspalnaya-s-vydv-2-yaschikami-malm-260",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.260.name",
    descriptionKey: "products.catalog.items.260.description",
    shortDescriptionKey: "products.catalog.items.260.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1960*2090*1000",
    sku: "HOM-MLM-BED-M16-196209100-2DR",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать двуспальная с выдв. 4 ящиками | series: MALM | source sheet section: bed
  {
    id: "261",
    slug: "krovat-dvuspalnaya-s-vydv-4-yaschikami-malm-261",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.261.name",
    descriptionKey: "products.catalog.items.261.description",
    shortDescriptionKey: "products.catalog.items.261.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1960*2090*1000",
    sku: "HOM-MLM-BED-M16-196209100-4DR",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать двуспальная с мягк. Обивкой | series: MALM | source sheet section: bed
  {
    id: "262",
    slug: "krovat-dvuspalnaya-s-myagk-obivkoy-malm-262",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.262.name",
    descriptionKey: "products.catalog.items.262.description",
    shortDescriptionKey: "products.catalog.items.262.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1650*2100*1000",
    sku: "HOM-MLM-BED-M16-165210100",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать двуспальная с мягк выдв. 2 ящиками | series: MALM | source sheet section: bed
  {
    id: "263",
    slug: "krovat-dvuspalnaya-s-myagk-vydv-2-yaschikami-malm-263",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.263.name",
    descriptionKey: "products.catalog.items.263.description",
    shortDescriptionKey: "products.catalog.items.263.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "HOM-MLM-BED-M16-165210100-2DR",
    sizes: ["1650*2100*1001", "1570*2120*950"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "263-1",
        size: "1650*2100*1001",
        sku: "HOM-MLM-BED-M16-165210100-2DR-V1",
      },
      {
        id: "263-2",
        size: "1570*2120*950",
        sku: "HOM-MLM-BED-M16-165210100-2DR-V2",
      },
    ],
  },
  // Кровать двуспальная с мягк выдв. 4 ящиками | series: MALM | source sheet section: bed
  {
    id: "264",
    slug: "krovat-dvuspalnaya-s-myagk-vydv-4-yaschikami-malm-264",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.264.name",
    descriptionKey: "products.catalog.items.264.description",
    shortDescriptionKey: "products.catalog.items.264.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "HOM-MLM-BED-M16-165210100-4DR",
    sizes: ["1650*2100*1002", "1570*2120*950"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "264-1",
        size: "1650*2100*1002",
        sku: "HOM-MLM-BED-M16-165210100-4DR-V1",
      },
      {
        id: "264-2",
        size: "1570*2120*950",
        sku: "HOM-MLM-BED-M16-165210100-4DR-V2",
      },
    ],
  },
  // Кровать односпальная | series: MALM | source sheet section: bed
  {
    id: "265",
    slug: "krovat-odnospalnaya-malm-265",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.265.name",
    descriptionKey: "products.catalog.items.265.description",
    shortDescriptionKey: "products.catalog.items.265.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1050*2090*1000",
    sku: "HOM-MLM-BED-M16-105209100",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать односпальаня с выдв. 2 ящиками | series: MALM | source sheet section: bed
  {
    id: "266",
    slug: "krovat-odnospalanya-s-vydv-2-yaschikami-malm-266",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.266.name",
    descriptionKey: "products.catalog.items.266.description",
    shortDescriptionKey: "products.catalog.items.266.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1050*2090*1001",
    sku: "HOM-MLM-BED-M16-105209100-2DR",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать односпальная с выдв. 4 ящиками | series: MALM | source sheet section: bed
  {
    id: "267",
    slug: "krovat-odnospalnaya-s-vydv-4-yaschikami-malm-267",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.267.name",
    descriptionKey: "products.catalog.items.267.description",
    shortDescriptionKey: "products.catalog.items.267.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1050*2090*1002",
    sku: "HOM-MLM-BED-M16-105209100-4DR",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать односпальная с мягк. обивкой | series: MALM | source sheet section: bed
  {
    id: "268",
    slug: "krovat-odnospalnaya-s-myagk-obivkoy-malm-268",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.268.name",
    descriptionKey: "products.catalog.items.268.description",
    shortDescriptionKey: "products.catalog.items.268.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1570*2120*950",
    sku: "HOM-MLM-BED-M16-15721295",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Письменный стол | series: MALM | source sheet section: bed
  {
    id: "269",
    slug: "pismennyy-stol-malm-269",
    categoryId: "home",
    subcategoryId: "home-desks",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.269.name",
    descriptionKey: "products.catalog.items.269.description",
    shortDescriptionKey: "products.catalog.items.269.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1400*650*750",
    sku: "HOM-MLM-TBL-M16-1406575",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Пиьсменный стол с выдв.панелью | series: MALM | source sheet section: bed
  {
    id: "270",
    slug: "pismennyy-stol-s-vydv-panelyu-malm-270",
    categoryId: "home",
    subcategoryId: "home-desks",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.270.name",
    descriptionKey: "products.catalog.items.270.description",
    shortDescriptionKey: "products.catalog.items.270.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1400*650(400)*750",
    sku: "HOM-MLM-TBL-M16-1406575-PNL",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Туалетный столик | series: MALM | source sheet section: bed
  {
    id: "271",
    slug: "tualetnyy-stolik-malm-271",
    categoryId: "home",
    subcategoryId: "home-desks",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.271.name",
    descriptionKey: "products.catalog.items.271.description",
    shortDescriptionKey: "products.catalog.items.271.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1200*410*775",
    sku: "HOM-MLM-TBL-M16-1204177",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Тумба прикроватная | series: MALM | source sheet section: bed
  {
    id: "272",
    slug: "tumba-prikrovatnaya-malm-272",
    categoryId: "home",
    subcategoryId: "home-side-cabinets",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.272.name",
    descriptionKey: "products.catalog.items.272.description",
    shortDescriptionKey: "products.catalog.items.272.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "HOM-MLM-TBA-M16-1-404855",
    size: "400*480*550",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "272-1",
        size: "400*480*550",
        sku: "HOM-MLM-TBA-M16-1-404855-V1",
      },
      {
        id: "272-2",
        size: "400*480*550",
        sku: "HOM-MLM-TBA-M16-1-404855-V2",
      },
      {
        id: "272-3",
        size: "400*480*550",
        sku: "HOM-MLM-TBA-M16-1-404855-V3",
      },
    ],
  },
  // Комод | series: MALM | source sheet section: bed
  {
    id: "273",
    slug: "komod-malm-273",
    categoryId: "home",
    subcategoryId: "home-chests",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.273.name",
    descriptionKey: "products.catalog.items.273.description",
    shortDescriptionKey: "products.catalog.items.273.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "HOM-MLM-COM-M16-804878",
    sizes: ["803*480*780", "803*480*1000", "803*480*1230"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "273-1",
        size: "803*480*780",
        sku: "HOM-MLM-COM-M16-804878-V1",
      },
      {
        id: "273-2",
        size: "803*480*1000",
        sku: "HOM-MLM-COM-M16-804878-V2",
      },
      {
        id: "273-3",
        size: "803*480*1230",
        sku: "HOM-MLM-COM-M16-804878-V3",
      },
    ],
  },
  // Шкаф для одежды | series: MALM | source sheet section: bed
  {
    id: "274",
    slug: "shkaf-dlya-odezhdy-malm-274",
    categoryId: "home",
    subcategoryId: "home-wardrobes",
    collectionIds: ["malm"],
    images: [],
    nameKey: "products.catalog.items.274.name",
    descriptionKey: "products.catalog.items.274.description",
    shortDescriptionKey: "products.catalog.items.274.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "HOM-MLM-CBW-M16-6057181",
    sizes: ["600*570*1810", "1070*570*1810", "1000*600*2010", "1105*880*2012", "1050*570*2000"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "274-1",
        size: "600*570*1810",
        sku: "HOM-MLM-CBW-M16-6057181-V1",
      },
      {
        id: "274-2",
        size: "1070*570*1810",
        sku: "HOM-MLM-CBW-M16-6057181-V2",
      },
      {
        id: "274-3",
        size: "1000*600*2010",
        sku: "HOM-MLM-CBW-M16-6057181-V3",
      },
      {
        id: "274-4",
        size: "1105*880*2012",
        sku: "HOM-MLM-CBW-M16-6057181-V4",
      },
      {
        id: "274-5",
        size: "1050*570*2000",
        sku: "HOM-MLM-CBW-M16-6057181-V5",
      },
    ],
  },
  // Кровать монтессори | series: COZY | source sheet section: bed
  {
    id: "275",
    slug: "krovat-montessori-cozy-275",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["cozy"],
    images: [],
    nameKey: "products.catalog.items.275.name",
    descriptionKey: "products.catalog.items.275.description",
    shortDescriptionKey: "products.catalog.items.275.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "2070*1180*1920",
    sku: "KDS-COZ-BED-M16-207118192",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Шкаф для одежды | series: COZY | source sheet section: bed
  {
    id: "276",
    slug: "shkaf-dlya-odezhdy-cozy-276",
    categoryId: "home",
    subcategoryId: "home-wardrobes",
    collectionIds: ["cozy"],
    images: [],
    nameKey: "products.catalog.items.276.name",
    descriptionKey: "products.catalog.items.276.description",
    shortDescriptionKey: "products.catalog.items.276.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1440*570*2070",
    sku: "KDS-COZ-CBW-M16-14457207",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Комод | series: COZY | source sheet section: bed
  {
    id: "277",
    slug: "komod-cozy-277",
    categoryId: "home",
    subcategoryId: "home-chests",
    collectionIds: ["cozy"],
    images: [],
    nameKey: "products.catalog.items.277.name",
    descriptionKey: "products.catalog.items.277.description",
    shortDescriptionKey: "products.catalog.items.277.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "844*495*921",
    sku: "KDS-COZ-COM-M16-844992",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Зеркало | series: COZY | source sheet section: bed
  {
    id: "278",
    slug: "zerkalo-cozy-278",
    categoryId: "home",
    subcategoryId: "home-accessories",
    collectionIds: ["cozy"],
    images: [],
    nameKey: "products.catalog.items.278.name",
    descriptionKey: "products.catalog.items.278.description",
    shortDescriptionKey: "products.catalog.items.278.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "720*150*768",
    sku: "KDS-COZ-ACC-M16-721577",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Стол рабочий | series: COZY | source sheet section: bed
  {
    id: "279",
    slug: "stol-rabochiy-cozy-279",
    categoryId: "home",
    subcategoryId: "home-desks",
    collectionIds: ["cozy"],
    images: [],
    nameKey: "products.catalog.items.279.name",
    descriptionKey: "products.catalog.items.279.description",
    shortDescriptionKey: "products.catalog.items.279.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "KDS-COZ-TBL-M16-9355101",
    sizes: ["936*550*1010", "1200*625*1720"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "279-1",
        size: "936*550*1010",
        sku: "KDS-COZ-TBL-M16-9355101-V1",
      },
      {
        id: "279-2",
        size: "1200*625*1720",
        sku: "KDS-COZ-TBL-M16-9355101-V2",
      },
    ],
  },
  // Кровать односпальная | series: FIONA | source sheet section: bed
  {
    id: "280",
    slug: "krovat-odnospalnaya-fiona-280",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["fiona"],
    images: [],
    nameKey: "products.catalog.items.280.name",
    descriptionKey: "products.catalog.items.280.description",
    shortDescriptionKey: "products.catalog.items.280.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "KDS-FIO-BED-M16-200120120",
    sizes: ["2000*1200*1200", "2000*1000*1200", "2200*1600*1200"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "280-1",
        size: "2000*1200*1200",
        sku: "KDS-FIO-BED-M16-200120120-V1",
      },
      {
        id: "280-2",
        size: "2000*1000*1200",
        sku: "KDS-FIO-BED-M16-200120120-V2",
      },
      {
        id: "280-3",
        size: "2200*1600*1200",
        sku: "KDS-FIO-BED-M16-200120120-V3",
      },
      {
        id: "280-4",
        size: "2200*1600*1200",
        sku: "KDS-FIO-BED-M16-200120120-V4",
      },
    ],
  },
  // Тумба прикроватная | series: FIONA | source sheet section: bed
  {
    id: "281",
    slug: "tumba-prikrovatnaya-fiona-281",
    categoryId: "home",
    subcategoryId: "home-side-cabinets",
    collectionIds: ["fiona"],
    images: [],
    nameKey: "products.catalog.items.281.name",
    descriptionKey: "products.catalog.items.281.description",
    shortDescriptionKey: "products.catalog.items.281.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "465*465*420",
    sku: "KDS-FIO-TBA-M16-464642",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Рабочая зона | series: FIONA | source sheet section: bed
  {
    id: "282",
    slug: "rabochaya-zona-fiona-282",
    categoryId: "home",
    subcategoryId: "home-desks",
    collectionIds: ["fiona"],
    images: [],
    nameKey: "products.catalog.items.282.name",
    descriptionKey: "products.catalog.items.282.description",
    shortDescriptionKey: "products.catalog.items.282.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1160*630*755",
    sku: "KDS-FIO-TBL-M16-1166375",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Комод | series: FIONA | source sheet section: bed
  {
    id: "283",
    slug: "komod-fiona-283",
    categoryId: "home",
    subcategoryId: "home-chests",
    collectionIds: ["fiona"],
    images: [],
    nameKey: "products.catalog.items.283.name",
    descriptionKey: "products.catalog.items.283.description",
    shortDescriptionKey: "products.catalog.items.283.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "905*465*1015",
    sku: "KDS-FIO-COM-M16-9046101",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Шкаф | series: FIONA | source sheet section: bed
  {
    id: "284",
    slug: "shkaf-fiona-284",
    categoryId: "home",
    subcategoryId: "home-wardrobes",
    collectionIds: ["fiona"],
    images: [],
    nameKey: "products.catalog.items.284.name",
    descriptionKey: "products.catalog.items.284.description",
    shortDescriptionKey: "products.catalog.items.284.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "KDS-FIO-CBW-M16-6030176",
    sizes: ["600*300*1760", "1350*505*2015"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "284-1",
        size: "600*300*1760",
        sku: "KDS-FIO-CBW-M16-6030176-V1",
      },
      {
        id: "284-2",
        size: "1350*505*2015",
        sku: "KDS-FIO-CBW-M16-6030176-V2",
      },
    ],
  },
  // Кровать монтессори | series: DILIA | source sheet section: bed
  {
    id: "285",
    slug: "krovat-montessori-dilia-285",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["dilia"],
    images: [],
    nameKey: "products.catalog.items.285.name",
    descriptionKey: "products.catalog.items.285.description",
    shortDescriptionKey: "products.catalog.items.285.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "2150*1100*1910",
    sku: "KDS-DIL-BED-M16-215110191",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Комод | series: DILIA | source sheet section: bed
  {
    id: "286",
    slug: "komod-dilia-286",
    categoryId: "home",
    subcategoryId: "home-chests",
    collectionIds: ["dilia"],
    images: [],
    nameKey: "products.catalog.items.286.name",
    descriptionKey: "products.catalog.items.286.description",
    shortDescriptionKey: "products.catalog.items.286.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "905*465*1015",
    sku: "KDS-DIL-COM-M16-9046101",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Шкаф | series: DILIA | source sheet section: bed
  {
    id: "287",
    slug: "shkaf-dilia-287",
    categoryId: "home",
    subcategoryId: "home-wardrobes",
    collectionIds: ["dilia"],
    images: [],
    nameKey: "products.catalog.items.287.name",
    descriptionKey: "products.catalog.items.287.description",
    shortDescriptionKey: "products.catalog.items.287.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1350*505*2015",
    sku: "KDS-DIL-CBW-M16-13550201",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать монтессори | series: MIA | source sheet section: bed
  {
    id: "288",
    slug: "krovat-montessori-mia-288",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["mia"],
    images: [],
    nameKey: "products.catalog.items.288.name",
    descriptionKey: "products.catalog.items.288.description",
    shortDescriptionKey: "products.catalog.items.288.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "2093*1096*1910",
    sku: "KDS-MIA-BED-M16-209109191",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Комод | series: MIA | source sheet section: bed
  {
    id: "289",
    slug: "komod-mia-289",
    categoryId: "home",
    subcategoryId: "home-chests",
    collectionIds: ["mia"],
    images: [],
    nameKey: "products.catalog.items.289.name",
    descriptionKey: "products.catalog.items.289.description",
    shortDescriptionKey: "products.catalog.items.289.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "KDS-MIA-COM-M16-904688",
    sizes: ["906*460*887", "906*490*880"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "289-1",
        size: "906*460*887",
        sku: "KDS-MIA-COM-M16-904688-V1",
      },
      {
        id: "289-2",
        size: "906*490*880",
        sku: "KDS-MIA-COM-M16-904688-V2",
      },
    ],
  },
  // Шкаф | series: MIA | source sheet section: bed
  {
    id: "290",
    slug: "shkaf-mia-290",
    categoryId: "home",
    subcategoryId: "home-wardrobes",
    collectionIds: ["mia"],
    images: [],
    nameKey: "products.catalog.items.290.name",
    descriptionKey: "products.catalog.items.290.description",
    shortDescriptionKey: "products.catalog.items.290.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1347*570*2003",
    sku: "KDS-MIA-CBW-M16-13457200",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать | series: SWEET | source sheet section: bed
  {
    id: "291",
    slug: "krovat-sweet-291",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["sweet"],
    images: [],
    nameKey: "products.catalog.items.291.name",
    descriptionKey: "products.catalog.items.291.description",
    shortDescriptionKey: "products.catalog.items.291.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "KDS-SWE-BED-M16-1959680",
    sizes: ["1950*960*800", "850*560*960"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "291-1",
        size: "1950*960*800",
        sku: "KDS-SWE-BED-M16-1959680-V1",
      },
      {
        id: "291-2",
        size: "850*560*960",
        sku: "KDS-SWE-BED-M16-1959680-V2",
      },
    ],
  },
  // Комод | series: SWEET | source sheet section: bed
  {
    id: "292",
    slug: "komod-sweet-292",
    categoryId: "home",
    subcategoryId: "home-chests",
    collectionIds: ["sweet"],
    images: [],
    nameKey: "products.catalog.items.292.name",
    descriptionKey: "products.catalog.items.292.description",
    shortDescriptionKey: "products.catalog.items.292.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1000*470*900",
    sku: "KDS-SWE-COM-M16-1004790",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Органайзер для комода | series: SWEET | source sheet section: bed
  {
    id: "293",
    slug: "organayzer-dlya-komoda-sweet-293",
    categoryId: "home",
    subcategoryId: "home-accessories",
    collectionIds: ["sweet"],
    images: [],
    nameKey: "products.catalog.items.293.name",
    descriptionKey: "products.catalog.items.293.description",
    shortDescriptionKey: "products.catalog.items.293.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1000*635*120",
    sku: "KDS-SWE-ACC-M16-1006312",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Шкаф | series: SWEET | source sheet section: bed
  {
    id: "294",
    slug: "shkaf-sweet-294",
    categoryId: "home",
    subcategoryId: "home-wardrobes",
    collectionIds: ["sweet"],
    images: [],
    nameKey: "products.catalog.items.294.name",
    descriptionKey: "products.catalog.items.294.description",
    shortDescriptionKey: "products.catalog.items.294.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1350*505*1940",
    sku: "KDS-SWE-CBW-M16-13550194",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
  // Кровать | series: LEGO | source sheet section: bed
  {
    id: "295",
    slug: "krovat-lego-295",
    categoryId: "home",
    subcategoryId: "home-beds",
    collectionIds: ["lego"],
    images: [],
    nameKey: "products.catalog.items.295.name",
    descriptionKey: "products.catalog.items.295.description",
    shortDescriptionKey: "products.catalog.items.295.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    sku: "KDS-LEG-BED-M16-1-208200190",
    sizes: ["2080*2000*1900", "2080*960*1900", "2080*1000*1900"],
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "295-1",
        size: "2080*2000*1900",
        sku: "KDS-LEG-BED-M16-1-208200190-V1",
      },
      {
        id: "295-2",
        size: "2080*2000*1900",
        sku: "KDS-LEG-BED-M16-1-208200190-V2",
      },
      {
        id: "295-3",
        size: "2080*960*1900",
        sku: "KDS-LEG-BED-M16-1-208200190-V3",
      },
      {
        id: "295-4",
        size: "2080*1000*1900",
        sku: "KDS-LEG-BED-M16-1-208200190-V4",
      },
    ],
  },
  // Шкаф кухонный | source sheet section: kitchen
  {
    id: "296",
    slug: "shkaf-kuhonnyy-296",
    categoryId: "kitchen",
    subcategoryId: "kitchen-document-cabinets",
    images: [],
    nameKey: "products.catalog.items.296.name",
    descriptionKey: "products.catalog.items.296.description",
    shortDescriptionKey: "products.catalog.items.296.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "1030*600*2000",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
    variants: [
      {
        id: "296-1",
        size: "1030*600*2000",
      },
      {
        id: "296-2",
        size: "1030*600*2000",
      },
      {
        id: "296-3",
        size: "1030*600*2000",
      },
    ],
  },
  // Шкаф для кофемашины | source sheet section: kitchen
  {
    id: "297",
    slug: "shkaf-dlya-kofemashiny-297",
    categoryId: "kitchen",
    subcategoryId: "kitchen-document-cabinets",
    images: [],
    nameKey: "products.catalog.items.297.name",
    descriptionKey: "products.catalog.items.297.description",
    shortDescriptionKey: "products.catalog.items.297.shortDescription",
    basePrice: 0, // TODO: price not present in source spreadsheet
    size: "900*640*2200",
    ikpuCode: "",
    packageCode: "",
    vatPercent: 12,
  },
];

// ============ CATEGORIES ============
export function getCategories(): CatalogCategory[] {
  return [...categories];
}

export function getCategoryById(id: string): CatalogCategory | undefined {
  return categories.find((c) => c.id === id);
}

export function getCategoryBySlug(slug: string): CatalogCategory | undefined {
  return categories.find((c) => c.slug === slug);
}

// ============ COLLECTIONS ============
export function getCollections(): CatalogCollection[] {
  return [...collections];
}

export function getCollectionById(id: string): CatalogCollection | undefined {
  return collections.find((c) => c.id === id);
}

export function getCollectionBySlug(
  slug: string,
): CatalogCollection | undefined {
  return collections.find((c) => c.slug === slug);
}

// ============ SUBCATEGORIES ============
export function getSubcategories(): CatalogSubcategory[] {
  return [...subcategories];
}

export function getSubcategory(id: string): CatalogSubcategory | undefined {
  return subcategories.find((s) => s.id === id);
}

export function getSubcategoryBySlug(
  slug: string,
): CatalogSubcategory | undefined {
  return subcategories.find((s) => s.slug === slug);
}

export function getSubcategoriesByCategory(
  categoryId: string,
): CatalogSubcategory[] {
  return subcategories.filter((s) => s.categoryId === categoryId);
}

// ============ PRODUCTS ============
export function getProducts(filters?: {
  categoryId?: string;
  collectionId?: string;
}): CatalogProduct[] {
  let result = [...products];

  if (filters?.categoryId) {
    result = result.filter((p) => p.categoryId === filters.categoryId);
  }

  if (filters?.collectionId) {
    result = result.filter((p) =>
      (p.collectionIds ?? []).includes(filters.collectionId as string),
    );
  }

  return result;
}

export function getProductById(id: string): CatalogProduct | undefined {
  return products.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categoryId: string): CatalogProduct[] {
  return products.filter((p) => p.categoryId === categoryId);
}

export function getProductsByCollection(
  collectionId: string,
): CatalogProduct[] {
  return products.filter((p) => (p.collectionIds ?? []).includes(collectionId));
}

export function getVariant(
  productId: string,
  variantId: string,
): ProductVariant | undefined {
  const product = getProductById(productId);
  return product?.variants?.find((v) => v.id === variantId);
}

// ============ PRICING ============
export function getDiscountedPrice(
  basePrice: number,
  discount?: number,
): number {
  if (!discount || discount <= 0) return basePrice;
  return Math.round(basePrice * (1 - discount / 100));
}

export function getVariantPrice(
  variant: ProductVariant,
  basePrice?: number,
  discount?: number,
): number {
  const price = variant.price ?? basePrice ?? 0;
  return getDiscountedPrice(price, discount);
}

export function calculateTax(price: number, vatPercent: number = 12): number {
  return Math.round((price * vatPercent) / 100);
}

// ============ SEARCH ============
export function searchProducts(query: string): CatalogProduct[] {
  const lowerQuery = query.toLowerCase();
  return products.filter(
    (product) =>
      product.slug.toLowerCase().includes(lowerQuery) ||
      product.nameKey.toLowerCase().includes(lowerQuery),
  );
}
