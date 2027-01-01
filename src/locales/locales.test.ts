// The three dictionaries hold the same texts with the same gaps to fill in.
import en from "./en.json";
import ru from "./ru.json";
import uz from "./uz.json";

const PLURAL = new Set(["one", "few", "many", "other"]);

function flatten(node: object, path = ""): Record<string, string> {
  return Object.entries(node).reduce<Record<string, string>>((all, [key, value]) => {
    const name = path ? `${path}.${key}` : key;
    return typeof value === "string" ? { ...all, [name]: value } : { ...all, ...flatten(value, name) };
  }, {});
}

/** Uzbek and English have fewer plural forms than Russian. */
const keys = (texts: Record<string, string>) =>
  new Set(Object.keys(texts).map((key) => (PLURAL.has(key.split(".").pop()!) ? key.replace(/\.\w+$/, ".*") : key)));
const gaps = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();

const russian = flatten(ru);

describe.each([
  ["uz", flatten(uz)],
  ["en", flatten(en)],
])("%s", (_, texts) => {
  it("has every text", () => {
    const own = keys(texts);
    expect([...keys(russian)].filter((key) => !own.has(key))).toEqual([]);
  });

  it("fills in the same values", () => {
    const wrong = Object.keys(texts).filter((key) => russian[key] !== undefined && gaps(russian[key]) !== gaps(texts[key]));
    expect(wrong).toEqual([]);
  });
});
