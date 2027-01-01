// src/lib/fitNumber.ts — a dimension set exactly as wide as the thing it measures: the width axis of
// Science Gothic follows the millimetres, so a desk pulled wider pulls its number with it.

export const NUMBER_FONT = "Science Gothic Variable";

/** Side bearings of the digits 0–9 in 1/1000 em, at the widths 50, 100 and 200: left ×3, right ×3. */
const BEARINGS = [
  [31, 94, 141, 28, 90, 140],
  [0, 31, 63, 36, 96, 181],
  [31, 94, 141, 21, 67, 122],
  [31, 94, 141, 36, 83, 148],
  [0, 16, 16, 17, 58, 88],
  [0, 47, 109, 3, 47, 111],
  [16, 63, 109, 23, 62, 107],
  [0, 31, 47, 3, 4, 6],
  [31, 78, 125, 22, 72, 124],
  [16, 63, 125, 30, 72, 134],
];

const MIN = 50;
const MAX = 200;

/** Empty space between the edge of the digit and the edge of its box, in em. */
export function bearing(digit: string, side: "left" | "right", stretch: number): number {
  const row = BEARINGS[Number(digit)] ?? BEARINGS[0];
  const i = side === "left" ? 0 : 3;
  const value =
    stretch < 100
      ? row[i] + ((row[i + 1] - row[i]) * (stretch - MIN)) / (100 - MIN)
      : row[i + 1] + ((row[i + 2] - row[i + 1]) * (stretch - 100)) / (MAX - 100);
  return value / 1000;
}

/** Makes the digits of the node exactly `target` pixels wide. The node must be centred in its box. */
export function fitNumber(node: HTMLElement | null, target: number): void {
  const text = node?.textContent?.trim();
  if (!node || !text || !(target > 0) || typeof document === "undefined") return;

  const size = parseFloat(getComputedStyle(node).fontSize);
  const probe = document.createElement("span");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;letter-spacing:0;font:700 ${size}px '${NUMBER_FONT}'`;
  probe.textContent = text;
  document.body.appendChild(probe);

  const left = (w: number) => bearing(text[0], "left", w) * size;
  const right = (w: number) => bearing(text[text.length - 1], "right", w) * size;
  const inkWidth = (w: number) => {
    probe.style.fontStretch = `${w}%`;
    return probe.getBoundingClientRect().width - left(w) - right(w);
  };

  let low = MIN;
  let high = MAX;
  for (let i = 0; i < 8; i += 1) {
    const middle = (low + high) / 2;
    if (inkWidth(middle) < target) low = middle;
    else high = middle;
  }
  // The axis ends at 50 and 200%: the last few per cent are taken by scaling.
  const scale = Math.max(0.7, Math.min(1.6, target / (inkWidth(low) || target)));
  probe.remove();

  node.style.fontStretch = `${low}%`;
  node.style.transform = `translateX(${((right(low) - left(low)) / 2) * scale}px) scaleX(${scale})`;
}
