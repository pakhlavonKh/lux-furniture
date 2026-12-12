// src/data/seriesMedia.ts
// Local verified frontend image registry built from existing assets in src/assets.
// Backend-uploaded product images (product.images from API) always take priority;
// these mappings supply series covers, production/project photos, and representative
// previews when the API is unavailable or product-level photos are pending upload.

import factoryPhoto from "@/assets/factory.webp";
import craftsmanshipPhoto from "@/assets/craftsmanship.jpg";
import heroLivingPhoto from "@/assets/hero-living-room.jpg";

import altoCover from "@/assets/collections/alto.webp";
import artVisionCover from "@/assets/collections/art-vision.webp";
import driveCover from "@/assets/collections/drive.webp";
import genesisCover from "@/assets/collections/genesis.webp";
import metarCover from "@/assets/collections/metar.webp";
import negoziatoreCover from "@/assets/collections/negoziatore.webp";

import altoDesk from "@/assets/alto/stol-dlya-rukovoditelya-alto-ast-169-venge-magiya-dub-boford.webp";
import altoConference from "@/assets/alto/stoly-dlya-peregovorov-alto-act-1212-venge-magiya-dub-boford.webp";
import altoCoffee from "@/assets/alto/stol-zhurnalnyj-alto-act-105-venge-magiya-dub-boford.webp";
import altoPedestal from "@/assets/alto/tumba-mobilnaya-alto-amc-3d-dub-boford.webp";
import altoCabinet from "@/assets/alto/shkaf-dlya-dokumentov-alto-ahc-857-dub-boford-venge-magiya.webp";

import artVisionScene from "@/assets/artVision/ArtVision13.webp";
import artVisionDesk from "@/assets/artVision/Art2_0000.webp";
import artVisionPedestal from "@/assets/artVision/Art_0002.webp";
import artVisionExtension from "@/assets/artVision/Art_0003.webp";
import artVisionShelf from "@/assets/artVision/Art_0008.webp";

import genesisDesk from "@/assets/genesis/stol-pismennyj-genesis-operativ-jno118-seryy-kamen.webp";
import genesisBench from "@/assets/genesis/stol-bench-dvojnoj-pryamoj-genesis-operativ-jno140-seryy-kamen.webp";
import genesisPedestal from "@/assets/genesis/tumba-dlya-dokumentov-genesis-operative-jno921u727-seryj-kamen.webp";
import genesisCabinet from "@/assets/genesis/shkaf-dlya-dokumentov-genesis-operative-jno939u727-seryj-kamen.webp";

import driveOvalDesk from "@/assets/drive/Drive Design.webp";
import driveSet from "@/assets/drive/Drive Premium Operative.webp";
import driveExtension from "@/assets/drive/Drive_0003.webp";

import metarLegDetail from "@/assets/metar/15609_001.webp";
import vestaTable from "@/assets/vesta/stol-peregovorov-na-10-chelovek-z-104-dub-galifaks-belyj-beton-chikago.webp";
import altagammaTable from "@/assets/altagama/stol-dlya-peregovorov-altagamma-shpon-supbig-164085-2758.webp";
import goliathTable from "@/assets/goliath/318f47db22df2ade1fbf7f5dd3677307.webp";
import negoziatoreModule from "@/assets/negoziatore/Gemini_Generated_Image_qa7293qa7293qa72 (1).webp";

export const SITE_MEDIA = {
  factory: factoryPhoto,
  craftsmanship: craftsmanshipPhoto,
  heroHome: heroLivingPhoto,
  heroOffice: driveCover,
  heroExecutive: altoCover,
  storageCabinet: altoCabinet,
  artVisionScene,
  driveSet,
  altagammaTable,
  vestaTable,
  goliathTable,
};

/** Representative cover imagery per furniture series slug. */
export const SERIES_COVERS: Record<string, string> = {
  alto: altoCover,
  "art-vision": artVisionCover,
  drive: driveCover,
  genesis: genesisCover,
  metar: metarCover,
  negoziatore: negoziatoreCover,
  vesta: vestaTable,
  altagamma: altagammaTable,
  goliath: goliathTable,
};

/** Representative product-type thumbnails for the top category strip. */
export const PRODUCT_TYPE_COVERS: Record<string, string> = {
  desks: altoDesk,
  extensions: artVisionExtension,
  pedestals: altoPedestal,
  conference: altoConference,
  cabinets: altoCabinet,
  wardrobes: genesisCabinet,
  "coffee-tables": altoCoffee,
  reception: negoziatoreModule,
  sets: altoCover,
  beds: heroLivingPhoto,
  accessories: metarLegDetail,
};

/** Multi-angle series gallery photos for series detail pages. */
export const SERIES_GALLERIES: Record<string, string[]> = {
  alto: [altoCover, altoDesk, altoConference, altoCabinet, altoPedestal],
  "art-vision": [artVisionCover, artVisionScene, artVisionDesk, artVisionPedestal, artVisionShelf],
  drive: [driveCover, driveSet, driveOvalDesk, driveExtension],
  genesis: [genesisCover, genesisDesk, genesisBench, genesisPedestal, genesisCabinet],
  metar: [metarCover, metarLegDetail],
  negoziatore: [negoziatoreCover, negoziatoreModule],
  vesta: [vestaTable],
  altagamma: [altagammaTable],
  goliath: [goliathTable],
};

/**
 * Representative product-type previews grouped by series + subcategory.
 * Used as a fallback ONLY when a product has no uploaded images from the backend API.
 */
const SERIES_SUBCATEGORY_PREVIEWS: Record<string, Record<string, string[]>> = {
  alto: {
    "office-desks": [altoDesk, altoCover],
    "office-side-cabinets": [altoPedestal, altoDesk],
    "office-conference-tables": [altoConference, altoCover],
    "office-coffee-tables": [altoCoffee],
    "office-mobile-cabinets": [altoPedestal],
    "office-document-cabinets": [altoCabinet],
    "office-wardrobes": [altoCabinet],
    "office-sets": [altoCover, altoDesk, altoCabinet],
    default: [altoDesk, altoCover],
  },
  "art-vision": {
    "office-desks": [artVisionDesk, artVisionCover],
    "office-side-cabinets": [artVisionExtension, artVisionPedestal],
    "office-mobile-cabinets": [artVisionPedestal],
    "office-document-cabinets": [artVisionShelf, artVisionScene],
    "office-wardrobes": [artVisionShelf],
    default: [artVisionDesk, artVisionCover],
  },
  genesis: {
    "office-desks": [genesisDesk, genesisBench, genesisCover],
    "office-side-cabinets": [genesisPedestal, genesisDesk],
    "office-mobile-cabinets": [genesisPedestal],
    "office-document-cabinets": [genesisCabinet],
    "office-wardrobes": [genesisCabinet],
    "office-sets": [genesisCover, genesisBench],
    default: [genesisDesk, genesisCover],
  },
  drive: {
    "office-desks": [driveOvalDesk, driveSet, driveCover],
    "office-side-cabinets": [driveExtension],
    "office-conference-tables": [driveSet, driveCover],
    "office-mobile-cabinets": [driveSet],
    "office-document-cabinets": [driveSet],
    default: [driveSet, driveCover],
  },
  metar: {
    "office-desks": [metarCover, metarLegDetail],
    "office-side-cabinets": [metarLegDetail, metarCover],
    default: [metarCover, metarLegDetail],
  },
  negoziatore: {
    "office-conference-tables": [negoziatoreModule, negoziatoreCover],
    default: [negoziatoreModule, negoziatoreCover],
  },
  vesta: {
    default: [vestaTable],
  },
  altagamma: {
    default: [altagammaTable],
  },
  goliath: {
    default: [goliathTable],
  },
};

export function getSeriesCover(slug?: string): string | undefined {
  return slug ? SERIES_COVERS[slug] : undefined;
}

export function getSeriesGallery(slug?: string): string[] {
  if (!slug) return [];
  return SERIES_GALLERIES[slug] || (SERIES_COVERS[slug] ? [SERIES_COVERS[slug]] : []);
}

export function getFallbackProductImages(seriesSlug?: string, subcategoryId?: string): string[] {
  if (!seriesSlug) return [];
  const map = SERIES_SUBCATEGORY_PREVIEWS[seriesSlug];
  if (!map) return SERIES_COVERS[seriesSlug] ? [SERIES_COVERS[seriesSlug]] : [];
  if (subcategoryId && map[subcategoryId]?.length) return map[subcategoryId];
  return map.default || [];
}
