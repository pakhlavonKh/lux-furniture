import { withSoftHyphens } from "@/lib/hyphens";

const shown = (text: string) => withSoftHyphens(text).replace(/\u00ad/g, "-");

describe("soft hyphens", () => {
  it("split the longest words by syllables and leave the others alone", () => {
    expect(shown("Стол рабочий GENESIS (на металлокаркасе)")).toBe("Стол рабочий GENESIS (на метал-ло-кар-касе)");
    expect(shown("Шкаф комбинированный")).toBe("Шкаф комби-ни-ро-ванный");
    expect(shown("Стол для переговоров (двухсторонний)")).toBe("Стол для переговоров (двухсторонний)");
  });
});
