// src/components/home/Hero.tsx — the first screen: a desk in a room. The visitor pulls it, the desk of
// the picture grows and the headline ends with its width.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { useElementSize } from "@/hooks/useElementSize";
import { activeVariants } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { decorById } from "@/lib/decor";
import { requestItem } from "@/lib/requestItem";
import { parseSize } from "@/lib/shots";
import { loadFirst } from "@/lib/utils";

/** One picture for every width of the desk: hero/<desktop|phone>-<mm>.webp. */
const FILES = import.meta.glob<string>("@/assets/hero/*.webp", { eager: true, query: "?url", import: "default" });
const url = (kind: string, width: number) => FILES[`/src/assets/hero/${kind}-${width}.webp`];

/** The desk of the pictures: "Стол офисный ALTO" in oak. */
const DESK = "stol-ofisnyy-alto-31";
const DEPTH = 900;
const HEIGHT = 750;
const STEP = 50;

/** Where the desk stands in the picture (parts of its width and height), and how long it gets, mm. */
const FRAMES = {
  desktop: { width: 1920, height: 1080, left: 0.14412, perMm: 0.00020934, top: 0.71087, focus: 0.3, min: 1200, max: 2400, start: 1600 },
  phone: { width: 900, height: 1950, left: 0.1807, perMm: 0.00040935, top: 0.75031, focus: 0.5, min: 1000, max: 1800, start: 1300 },
} as const;
type Kind = keyof typeof FRAMES;

/** How much the desk grows by itself, mm. */
const NUDGE = 400;

/** Once, a moment after the page opens, the desk grows and comes back: so it is seen to be pulled. */
function useNudge(active: boolean, { start }: { start: number }, onStep: (width: number) => void) {
  const step = useRef(onStep);
  step.current = onStep;
  useEffect(() => {
    if (!active || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const began = performance.now();
    const move = (now: number) => {
      const progress = Math.min(1, (now - began) / 2200);
      const wave = (1 - Math.cos(2 * Math.PI * progress)) / 2;
      step.current(start + Math.round((wave * NUDGE) / STEP) * STEP);
      if (progress < 1) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [active, start]);
}

export function Hero() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { data } = useProducts();
  const [box, room] = useElementSize<HTMLElement>({ width: 1440, height: 900 });
  const [picked, setPicked] = useState<number>();
  const [touched, setTouched] = useState(false);
  /** The pictures it needs to grow have arrived: the desk can move without a blank. */
  const [ready, setReady] = useState(false);

  const kind: Kind = room.width / room.height < 0.85 ? "phone" : "desktop";
  const frame = FRAMES[kind];
  const width = Math.min(frame.max, Math.max(frame.min, picked ?? frame.start));
  const widths = useMemo(
    () => Array.from({ length: (frame.max - frame.min) / STEP + 1 }, (_, i) => frame.min + i * STEP),
    [frame]
  );

  // The first picture is on the screen, the others follow when the page has nothing else to do.
  useEffect(() => {
    setReady(false);
    // Who saves traffic gets the pictures one by one, when the desk is pulled.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let gone = false;
    const load = (list: number[]) =>
      Promise.all(
        list.map((w) => {
          const image = new Image();
          image.src = url(kind, w);
          return image.decode?.().catch(() => undefined);
        })
      );
    const nudged = (w: number) => w >= frame.start && w <= frame.start + NUDGE;
    const timer = window.setTimeout(async () => {
      await load(widths.filter(nudged));
      if (gone) return;
      setReady(true);
      await load(widths.filter((w) => !nudged(w)));
    }, 900);
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, [kind, widths, frame.start]);

  useNudge(ready && !touched, frame, setPicked);

  // The picture covers the screen: the same arithmetic as object-fit does.
  const scale = Math.max(room.width / frame.width, room.height / frame.height);
  const shown = { width: frame.width * scale, height: frame.height * scale };
  const shift = { x: (room.width - shown.width) * frame.focus, y: room.height - shown.height };
  const at = (mm: number) => shift.x + (frame.left + frame.perMm * mm) * shown.width;

  const toRequest = () => {
    const product = data?.products.find((p) => p.slug === DESK);
    const variants = product ? activeVariants(product) : [];
    const serial = variants.find((v) => parseSize(v.size)?.width === width);
    const variant = serial ?? variants[0];
    if (!product || !variant) {
      navigate(CATALOG_PATH);
      return;
    }
    const { selection } = decorById("oo");
    addToCart(
      requestItem(product, variant, language, {
        selection: {
          ...selection,
          ...(!serial && { width: String(width), depth: String(DEPTH), height: String(HEIGHT) }),
        },
      })
    );
    navigate("/cart");
  };

  return (
    <section ref={box} className="hero">
      <picture>
        <source media="(max-aspect-ratio: 85/100)" srcSet={url("phone", kind === "phone" ? width : FRAMES.phone.start)} />
        <img
          src={url("desktop", kind === "desktop" ? width : FRAMES.desktop.start)}
          alt={t("home.deskAlt", { width })}
          className="hero__room"
          {...loadFirst}
          draggable={false}
        />
      </picture>

      <div className="mk-container hero__text">
        <h1 className="mk-h1">
          {t("home.title")}{" "}
          <span className="hero__width">
            {width.toLocaleString("ru-RU")} {t("common.mm")}
          </span>
        </h1>
      </div>

      <input
        type="range"
        className="grip"
        min={frame.min}
        max={frame.max}
        step={STEP}
        value={width}
        onChange={(e) => {
          setTouched(true);
          setPicked(Number(e.target.value));
        }}
        aria-label={t("home.deskWidth")}
        style={{
          left: at(frame.min) - 32,
          top: shift.y + frame.top * shown.height - 20,
          width: at(frame.max) - at(frame.min) + 64,
        }}
      />

      <div className="mk-container hero__actions">
        {/* One button: who has pulled the desk is offered this very desk. */}
        {touched ? (
          <button type="button" className="mk-btn mk-btn--light" onClick={toRequest}>
            {t("home.requestDesk")}
          </button>
        ) : (
          <Link to={CATALOG_PATH} className="mk-btn mk-btn--light">
            {t("home.choose")}
          </Link>
        )}
      </div>
    </section>
  );
}
