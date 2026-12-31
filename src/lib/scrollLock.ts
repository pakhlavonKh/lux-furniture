// src/lib/scrollLock.ts

/**
 * Stops the page behind a dialog or the mobile menu from scrolling; returns the release.
 *
 * The lock goes on <html>: it has an overflow of its own (styles.css), and then the browser ignores
 * "overflow: hidden" on <body>.
 */
export function lockPageScroll(): () => void {
  const root = document.documentElement;
  const { body } = document;
  const { overflow } = root.style;
  const { paddingRight } = body.style;
  const scrollbar = window.innerWidth - root.clientWidth;

  root.style.overflow = "hidden";
  // The page must not jump sideways when its scrollbar disappears.
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

  return () => {
    root.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
  };
}
