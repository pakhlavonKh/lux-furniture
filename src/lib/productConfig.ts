// src/lib/productConfig.ts — what the customer chose on top of a catalogue variant: the decor, own
// dimensions and a comment. The choice is kept as ids and numbers, so the cart reads correctly in
// any language, and becomes Russian text in the order, like the product names there.
import {
  getNestedTranslation,
  getTranslations,
  type Language,
} from "@/contexts/LanguageContext";
import { PRIMARY_LAMINATE_SWATCHES } from "@/data/catalogueConfig";

export type ColorMode = "single" | "combined" | "custom";

export interface ProductSelection {
  colorMode: ColorMode;
  /** Swatch ids (PRIMARY_LAMINATE_SWATCHES). */
  primary?: string;
  secondary?: string;
  /** Free text: any of the ~200 decors made to order. */
  customColor?: string;
  /** Own dimensions, mm. */
  width?: string;
  depth?: string;
  height?: string;
  note?: string;
}

/** The choice as the API stores it with the order line. */
export interface OrderConfiguration {
  color?: string;
  customSize?: string;
  note?: string;
  selection?: ProductSelection;
  /** Set by the server: the catalogue price is not final for this line. */
  priceToConfirm?: boolean;
}

const COLOR_MODES: readonly ColorMode[] = ["single", "combined", "custom"];
const DIMENSIONS = [
  ["width", "product.customWidth"],
  ["depth", "product.customDepth"],
  ["height", "product.customHeight"],
] as const;

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";

/** Millimetres as typed: digits only, up to 5 of them. */
export const millimetres = (value: unknown) => String(value ?? "").replace(/\D/g, "").slice(0, 5);

const swatch = (id?: string) => PRIMARY_LAMINATE_SWATCHES.find((s) => s.id === id);

const translate = (language: Language, key: string) =>
  getNestedTranslation(getTranslations(language), key, key);

/**
 * Drops everything that does not belong to the choice (a second decor of a one-colour desk, empty
 * fields, junk from storage) and keeps a fixed key order, so equal choices are equal strings.
 */
export function cleanSelection(raw: unknown): ProductSelection | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const src = raw as Record<string, unknown>;
  const colorMode = COLOR_MODES.find((mode) => mode === src.colorMode);
  if (!colorMode) return undefined;

  const selection: ProductSelection = { colorMode };
  const set = (key: Exclude<keyof ProductSelection, "colorMode">, value: string) => {
    if (value) selection[key] = value;
  };
  if (colorMode === "custom") {
    set("customColor", text(src.customColor, 150));
  } else {
    set("primary", swatch(src.primary as string)?.id ?? "");
    if (colorMode === "combined") set("secondary", swatch(src.secondary as string)?.id ?? "");
  }
  for (const [key] of DIMENSIONS) set(key, millimetres(src[key]));
  set("note", text(src.note, 300));
  return selection;
}

/** "Белый платинум (W980)" / "Комбинированный: … + …" / "Другой цвет …: Дуб Сонома" */
export function colorLabel(selection: ProductSelection | undefined, language: Language): string {
  if (!selection) return "";
  if (selection.colorMode === "custom") {
    const option = translate(language, "product.customColorOption");
    return selection.customColor ? `${option}: ${selection.customColor}` : option;
  }
  const names = [selection.primary, selection.colorMode === "combined" ? selection.secondary : undefined]
    .map(swatch)
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => `${s.name[language] || s.name.ru} (${s.code})`)
    .join(" + ");
  return selection.colorMode === "combined" && names
    ? `${translate(language, "product.colorModeCombined")}: ${names}`
    : names;
}

/** "2400 × 1200 × 760 мм"; when a side is missing each number says which side it is. */
export function customSizeLabel(selection: ProductSelection | undefined, language: Language): string {
  const given = DIMENSIONS.filter(([key]) => selection?.[key]);
  if (!selection || given.length === 0) return "";
  if (given.length === DIMENSIONS.length) {
    return `${given.map(([key]) => selection[key]).join(" × ")} ${translate(language, "common.mm")}`;
  }
  return given.map(([key, label]) => `${translate(language, label)}: ${selection[key]}`).join(", ");
}

/**
 * Everything chosen in one line, for the cart and the checkout summary.
 * @param color another name of the colour: short ones are in the locales ("венге + дуб")
 */
export function selectionLabel(
  selection: ProductSelection | undefined,
  language: Language,
  color = colorLabel(selection, language)
): string {
  const size = customSizeLabel(selection, language);
  return [
    color,
    size && `${translate(language, "product.customSize")}: ${size}`,
    selection?.note,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Own dimensions, a special decor or a request: the manager confirms the price. */
export function needsPriceConfirmation(selection: ProductSelection | undefined): boolean {
  return Boolean(
    selection &&
      (selection.colorMode === "custom" ||
        selection.note ||
        DIMENSIONS.some(([key]) => selection[key]))
  );
}

/** The choice as it is sent with the order. */
export function orderConfiguration(selection: ProductSelection | undefined): OrderConfiguration | undefined {
  if (!selection) return undefined;
  return {
    color: colorLabel(selection, "ru") || undefined,
    customSize: customSizeLabel(selection, "ru") || undefined,
    note: selection.note,
    selection,
  };
}
