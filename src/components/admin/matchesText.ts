/**
 * Search in the admin lists. A phone is found however it is typed: "90 123" matches
 * "+998901234567".
 */
export function matchesText(query: string, values: (string | null | undefined)[]): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const digits = needle.replace(/\D/g, "");
  const isNumber = digits.length >= 3 && /^[\d\s()+-]+$/.test(needle);
  return values.some((value) => {
    if (!value) return false;
    return (
      value.toLowerCase().includes(needle) ||
      (isNumber && value.replace(/\D/g, "").includes(digits))
    );
  });
}
