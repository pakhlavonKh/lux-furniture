// src/lib/cabinetKinds.ts — how a cabinet is closed. The shop writes it into the name: "(ниша,
// 2 двери)", "(стекл. двери)", "стеллаж".
import type { ProductData } from "@/lib/api";

export const CABINET_KINDS = ["niche", "glass", "open", "closed"] as const;
export type CabinetKind = (typeof CABINET_KINDS)[number];

export function cabinetKind(product: Pick<ProductData, "name">): CabinetKind {
  const name = (product.name?.ru ?? "").toLowerCase();
  if (/стек|проф|фасад|зеркал/.test(name)) return "glass";
  if (/стеллаж/.test(name)) return "open";
  if (/ниш|пол(ка|ки|ок)|комбинир/.test(name)) return "niche";
  return "closed";
}
