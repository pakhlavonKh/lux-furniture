// src/lib/hyphens.ts — where the longest Russian words may be split at the end of a line. Browsers
// hyphenate only the languages they have a dictionary for, and without it a word that does not fit into
// a narrow card is torn anywhere.

const V = "аеёиоуыэюя";
const C = "бвгджзклмнпрстфхцчшщ";
const ANY = `${V}${C}йъь`;
/** The end of every match is a place for a hyphen. */
const PLACES = [
  `[йъь](?=[${ANY}]{2})`,
  `[${V}](?=[${V}][${ANY}])`,
  `[${V}][${C}](?=[${C}][${V}])`,
  `[${C}][${V}](?=[${C}][${V}])`,
  `[${V}][${C}](?=[${C}]{2}[${V}])`,
  `[${V}][${C}]{2}(?=[${C}]{2}[${V}])`,
].map((rule) => new RegExp(rule, "gi"));

/** Shorter words fit into the narrowest card. */
const LONG_WORD = new RegExp(`[${ANY}]{14,}`, "gi");
/** Letters that stay together at both ends. */
const LEAST = 4;

/** "металлокаркасе" → the same word with soft hyphens: they are seen only where the line ends. */
export function withSoftHyphens(text: string): string {
  return text.replace(LONG_WORD, (word) => {
    const places = new Set(PLACES.flatMap((rule) => [...word.matchAll(rule)].map((m) => m.index! + m[0].length)));
    return [...word]
      .map((letter, i) => (places.has(i) && i >= LEAST && word.length - i >= LEAST ? `\u00ad${letter}` : letter))
      .join("");
  });
}
