// src/hooks/useModalFocus.ts — what a dialog owes to the keyboard and to the page behind it.
import { useEffect, useRef, type RefObject } from "react";
import { lockPageScroll } from "@/lib/scrollLock";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * While the dialog is open: the page behind does not scroll, focus moves inside and stays there,
 * Escape closes. Afterwards focus returns to the button that opened it.
 */
export function useModalFocus(isOpen: boolean, dialogRef: RefObject<HTMLElement>, onClose: () => void) {
  // The handler changes on every render of the parent; that must not move the focus again.
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const opener = document.activeElement as HTMLElement | null;
    const items = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((el) => el.offsetParent !== null);

    const unlock = lockPageScroll();

    // On a phone focusing a field would open the keyboard over the dialog before it is read.
    const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
    const firstField = isTouch ? null : dialog?.querySelector<HTMLElement>("input, textarea");
    (firstField ?? items()[0])?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close.current();
        return;
      }
      if (e.key !== "Tab") return;
      const list = items();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      const inside = dialog?.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlock();
      opener?.focus?.({ preventScroll: true });
    };
  }, [isOpen, dialogRef]);
}
