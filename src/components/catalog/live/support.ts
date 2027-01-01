// src/components/catalog/live/support.ts — whether the live room is worth loading here. Apart from the
// room itself: this is asked before the 3D library is there.

let answer: boolean | undefined;

/** Can this browser draw the room by its graphics card? Who saves traffic gets the drawing as well. */
export function canDrawLive(): boolean {
  if (answer !== undefined) return answer;
  if (typeof WebGL2RenderingContext === "undefined") return (answer = false);
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return (answer = false);
  try {
    const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return (answer = Boolean(context));
  } catch {
    return (answer = false);
  }
}
