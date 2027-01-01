import { fitWall, nextOfSameSize, type WallPiece } from "./wall";

const piece = (slug: string, width: number, height = 2000): WallPiece => ({
  slug,
  sku: slug,
  size: `${width}*400*${height}`,
  width,
  depth: 400,
  height,
});

describe("furniture for a given place", () => {
  it("fills the wall as far as the widths allow, with the fewest cabinets", () => {
    const cabinets = [piece("a", 450), piece("b", 800), piece("c", 900)];
    // 900 + 900 + 900 leaves 50 mm; any other set leaves more or takes more cabinets.
    const fit = fitWall(cabinets, 2750, 2100, true);
    expect(fit.row.map((p) => p.width)).toEqual([900, 900, 900]);
    expect(fit).toMatchObject({ restWidth: 50, restHeight: 100 });
    expect(fitWall(cabinets, 1250, 2100, true).row.map((p) => p.width)).toEqual([800, 450]);
  });

  it("takes the tallest cabinets that go under the ceiling", () => {
    const cabinets = [piece("low", 800, 1200), piece("high", 800, 2000)];
    expect(fitWall(cabinets, 1600, 2000, true).row.map((p) => p.slug)).toEqual(["high", "high"]);
    expect(fitWall(cabinets, 1600, 1999, true)).toMatchObject({ restHeight: 799 });
    expect(fitWall(cabinets, 1600, 1000, true).row).toEqual([]);
  });

  it("shows models of one size in turn", () => {
    const cabinets = [piece("a", 800), piece("b", 800)];
    expect(fitWall(cabinets, 2400, 2100, true).row.map((p) => p.slug)).toEqual(["a", "b", "a"]);
    expect(nextOfSameSize(cabinets, cabinets[1])).toBe(cabinets[0]);
    expect(nextOfSameSize([cabinets[0]], cabinets[0])).toBe(cabinets[0]);
  });

  it("chooses one desk: the widest that fits", () => {
    const desks = [piece("a", 1600, 750), piece("b", 1800, 750), piece("c", 2000, 750)];
    expect(fitWall(desks, 1900, 2100, false)).toMatchObject({ row: [desks[1]], restWidth: 100 });
    expect(fitWall(desks, 1500, 2100, false)).toMatchObject({ row: [], restWidth: 1500 });
  });
});
