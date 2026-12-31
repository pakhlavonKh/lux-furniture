type Translate = (key: string) => string;

/** Name of a product category; one that the site does not know is shown as it is stored. */
export function categoryLabel(t: Translate, category?: string): string {
  const key = `categories.${category}`;
  const label = t(key);
  return label === key ? category || "" : label;
}
