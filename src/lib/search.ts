// src/lib/search.ts — catalogue search. Every word of the query must be found in the product, in
// any of the three languages, in either alphabet and in any word form: "столы", "stol", "альто",
// "шкаф 850" and an article number all work.
import { getNestedTranslation, getTranslations, type Language } from "@/contexts/LanguageContext";
import { typeOfSubcategory } from "@/data/furnitureTypes";
import type { ProductData } from "@/lib/api";
import { getCollectionMeta } from "@/lib/catalog";

const LANGUAGES: readonly Language[] = ["ru", "uz", "en"];

/** Series names as people write them in Cyrillic, where the sound differs from the letters. */
const SERIES_ALIASES: Record<string, string> = {
  ueclid: "евклид эвклид",
  genesis: "генезис",
  drive: "драйв",
  "art-vision": "арт вижн",
  "new-line": "нью лайн",
  line: "лайн",
};

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "j", з: "z", и: "i", й: "y", к: "k",
  л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
  ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h",
};

/** One spelling for both alphabets, so that "венге" = "wenge" and "альто" = "ALTO". */
const toLatin = (word: string) =>
  word
    .replace(/[а-яёўқғҳ]/g, (letter) => CYRILLIC[letter] ?? "")
    .replace(/zh/g, "j")
    .replace(/kh/g, "h")
    .replace(/w/g, "v")
    .replace(/c(?!h)/g, "k");

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/['‘’ʻʼ`]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

const RU_ENDINGS =
  /(?:иями|ями|ами|ого|его|ому|ему|ыми|ими|ией|иям|иях|ов|ев|ей|ий|ый|ой|ая|яя|ое|ее|ые|ие|ую|юю|ою|ею|ам|ям|ах|ях|ом|ем|ым|им|ых|их|а|е|и|й|о|у|ы|ь|ю|я)$/;
const LATIN_ENDINGS = /(?:larni|lari|lar|es|s|i)$/;
const STOP_WORDS = new Set(["для", "с", "со", "на", "в", "во", "из", "и", "к", "по", "for", "with", "and", "the", "of", "uchun", "va", "bilan"]);

/** "столы", "стола", "столов" → "стол"; "stollar" → "stol". Short words are left alone. */
function stem(word: string): string {
  const cut = word.replace(/[а-яё]/.test(word) ? RU_ENDINGS : LATIN_ENDINGS, "");
  return toLatin(cut.length >= 3 ? cut : word);
}

interface IndexedProduct {
  product: ProductData;
  /** Name, series, article numbers, sizes. */
  own: string[];
  /** Kind of furniture and materials: found too, but listed after the exact names. */
  related: string[];
}

export interface SearchIndex {
  entries: IndexedProduct[];
  /** Words of the series names. They have no word forms: "альто" is not a kind of "альт". */
  seriesWords: Set<string>;
}

const translate = (key: string) =>
  LANGUAGES.map((language) => getNestedTranslation(getTranslations(language), key, "")).join(" ");

/** @param seriesNames names of the series added in the admin panel, by series id */
export function buildSearchIndex(products: ProductData[], seriesNames?: Map<string, string>): SearchIndex {
  const toIndex = (parts: (string | undefined)[]) => [
    ...new Set(words(parts.filter(Boolean).join(" ")).map(toLatin)),
  ];
  const seriesWords = new Set<string>();

  const entries = products.map((product) => {
    const series = product.collections ?? [];
    const type = typeOfSubcategory(product.subcategory);
    const variants = product.variants ?? [];
    const seriesNamesOf = toIndex(
      series.flatMap((id) => {
        const meta = getCollectionMeta(id);
        const name = seriesNames?.get(id) ?? (meta ? translate(meta.nameKey) : "");
        // "artvision" and "newline" are typed as often as "art vision" and "new line".
        return [id, id.replace(/-/g, ""), name, SERIES_ALIASES[id]];
      })
    );
    seriesNamesOf.forEach((word) => seriesWords.add(word));
    return {
      product,
      own: [
        ...seriesNamesOf,
        ...toIndex([
          ...LANGUAGES.map((language) => product.name?.[language]),
          ...variants.flatMap((v) => [v.sku, v.size, v.color]),
        ]),
      ],
      related: toIndex([
        type && translate(`furnitureTypes.${type.id}`),
        product.subcategory && translate(`subcategories.${product.subcategory}`),
        ...variants.map((v) => v.material),
      ]),
    };
  });
  return { entries, seriesWords };
}

/** Products that contain every word of the query, the closest ones first. */
export function searchProducts(index: SearchIndex, query: string): ProductData[] {
  const all = words(query);
  const meaningful = all.filter((word) => !STOP_WORDS.has(word));
  const parts = (meaningful.length > 0 ? meaningful : all).map((word) =>
    index.seriesWords.has(toLatin(word)) ? toLatin(word) : stem(word)
  );
  if (parts.length === 0) return index.entries.map((entry) => entry.product);

  const found: { product: ProductData; score: number }[] = [];
  for (const { product, own, related } of index.entries) {
    let score = 0;
    const matches = parts.every((part) => {
      if (own.some((word) => word.startsWith(part))) score += 2;
      else if (related.some((word) => word.startsWith(part))) score += 1;
      // The middle of a long word or number: "1609075" typed without its beginning.
      else if (part.length < 4 || !own.some((word) => word.includes(part))) return false;
      return true;
    });
    if (matches) found.push({ product, score });
  }
  return found.sort((a, b) => b.score - a.score).map((entry) => entry.product);
}
