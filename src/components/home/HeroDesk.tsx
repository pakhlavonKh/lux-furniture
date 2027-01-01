// src/components/home/HeroDesk.tsx — the first screen: a desk that is pulled to the width the
// customer needs. The number above it is exactly as wide as the desk.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import deskAw from "@/assets/scene/desk-aw.webp";
import deskOo from "@/assets/scene/desk-oo.webp";
import deskSw from "@/assets/scene/desk-sw.webp";
import deskWh from "@/assets/scene/desk-wh.webp";
import deskWo from "@/assets/scene/desk-wo.webp";
import elephant from "@/assets/scene/elephant.webp";
import { BigNumber } from "@/components/scene/BigNumber";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useProducts } from "@/hooks/useCatalog";
import { useElementWidth } from "@/hooks/useElementWidth";
import { usePlural } from "@/hooks/usePlural";
import { useSeriesCount } from "@/hooks/useSeriesCount";
import { activeVariants } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { CATALOG_PATH } from "@/lib/catalogUrl";
import { DECORS, useDecor, type DecorId } from "@/lib/decor";
import { requestItem } from "@/lib/requestItem";
import { parseSize } from "@/lib/shots";

const PICTURES: Record<DecorId, string> = { wo: deskWo, aw: deskAw, wh: deskWh, sw: deskSw, oo: deskOo };
/** The desk of the picture: "Стол офисный ALTO". */
const DESK = "stol-ofisnyy-alto-31";
const DEPTH = 900;
const HEIGHT = 750;
const USUAL = 1600;
const NARROWEST = 1200;
const WIDEST = 2400;
const WIDEST_PHONE = 1800;

/** What stays unstretched at each end of the picture, px of the file and mm. */
const EDGE = 352;
const EDGE_MM = EDGE / 0.95;
/** The picture around the desk, mm: margins at the sides, all of it, the desk above its foot. */
const SIDE = 120;
const PICTURE_HEIGHT = 1118;
const DESK_TOP = 908;
const PICTURE_TOP = 948;

/** The elephant of the logo stands on the desk for scale: 170 mm high. */
const ELEPHANT = { width: 410.5, height: 282.1, left: -60, bottom: -80, scale: 0.72, from: 190, on: 775 };

/** Once, a moment after the page opens, the desk stretches and comes back: so it is seen to be pulled. */
function useNudge(active: boolean, onStep: (width: number, moving: boolean) => void) {
  const step = useRef(onStep);
  step.current = onStep;
  useEffect(() => {
    if (!active || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const timer = window.setTimeout(() => {
      const start = performance.now();
      const move = (now: number) => {
        const progress = Math.min(1, (now - start) / 1700);
        const wave = (1 - Math.cos(2 * Math.PI * progress)) / 2;
        step.current(progress < 1 ? USUAL + Math.round(wave * 32) * 10 : USUAL, progress < 1);
        if (progress < 1) frame = requestAnimationFrame(move);
      };
      frame = requestAnimationFrame(move);
    }, 1500);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [active]);
}

export function HeroDesk() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const plural = usePlural();
  const seriesCount = useSeriesCount();
  const decor = useDecor();
  const { data } = useProducts();
  const [stage, stageWidth] = useElementWidth<HTMLDivElement>(1440);
  const [picked, setPicked] = useState(USUAL);
  const [touched, setTouched] = useState(false);
  const [moving, setMoving] = useState(false);

  useNudge(!touched, (width, isMoving) => {
    setPicked(width);
    setMoving(isMoving);
  });

  // Pictures of the other decors arrive after the first one: they change without a blank.
  const [ready, setReady] = useState<DecorId[]>([]);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(DECORS.map((d) => d.id)), 2500);
    return () => window.clearTimeout(timer);
  }, []);
  const layers = DECORS.filter((d) => d.id === decor.id || ready.includes(d.id));

  const phone = stageWidth < 700;
  const widest = phone ? WIDEST_PHONE : WIDEST;
  const width = Math.min(picked, widest);
  const scale = Math.min((stageWidth - 40) / (widest + 240), phone ? 1 : Math.max(0.3, stageWidth * 0.000271), 0.44);

  const deskWidth = width * scale;
  const left = stageWidth / 2 - deskWidth / 2;
  const digits = 406 * scale;
  const base = 26 + digits + 40 + DESK_TOP * scale;
  const line = 26 + digits + 10;

  const product = data?.products.find((p) => p.slug === DESK);
  const variants = product ? activeVariants(product) : [];
  const serial = variants.find((v) => parseSize(v.size)?.width === width);
  const isSerial = !moving && (serial ? true : !product && [1600, 1800, 2000].includes(width));

  const toRequest = () => {
    const variant = serial ?? variants[0];
    if (!product || !variant) {
      navigate(CATALOG_PATH);
      return;
    }
    addToCart(
      requestItem(product, variant, language, {
        selection: {
          ...decor.selection,
          ...(!serial && { width: String(width), depth: String(DEPTH), height: String(HEIGHT) }),
        },
      })
    );
    navigate("/cart");
  };

  return (
    <section className="mk-scene hero">
      <div className="mk-container hero__head">
        <h1 className="mk-h1">{t("home.title")}</h1>
        <p className="hero__lead">{t("home.lead", { series: plural("home.seriesNumber", seriesCount) })}</p>
      </div>

      <div ref={stage} className="hero__stage" style={{ height: base + 90 * scale }}>
        <BigNumber value={width} length={deskWidth} size={digits} style={{ left, top: 18 }} />
        <span className="dimline dimline--across" style={{ left, top: line, width: deskWidth }} />
        <span className="dimline dimline--up" style={{ left, top: line - 12, height: 42 }} />
        <span className="dimline dimline--up" style={{ left: left + deskWidth - 2, top: line - 12, height: 42 }} />

        {layers.map((d) => (
          <span
            key={d.id}
            className="hero__desk"
            {...(d.id === decor.id
              ? { role: "img", "aria-label": t("home.deskAlt", { decor: t(`decor.${d.id}`), width }) }
              : { "aria-hidden": true })}
            style={{
              // Whole pixels: a stretched border picture shows seams between fractions.
              left: Math.round(left - SIDE * scale),
              top: Math.round(base - PICTURE_TOP * scale),
              width: Math.round(deskWidth + 2 * SIDE * scale),
              height: Math.round(PICTURE_HEIGHT * scale),
              borderWidth: `0 ${Math.round(EDGE_MM * scale)}px`,
              borderImage: `url("${PICTURES[d.id]}") 0 ${EDGE} fill / 0 ${Math.round(EDGE_MM * scale)}px / 0 stretch`,
              opacity: d.id === decor.id ? 1 : 0,
            }}
          />
        ))}

        <img
          src={elephant}
          alt={t("home.elephantAlt")}
          className="hero__elephant"
          style={{
            left: left + (ELEPHANT.from + ELEPHANT.left * ELEPHANT.scale) * scale,
            top: base - (ELEPHANT.on + (ELEPHANT.height + ELEPHANT.bottom) * ELEPHANT.scale) * scale,
            width: ELEPHANT.width * ELEPHANT.scale * scale,
          }}
        />

        {!phone && !touched && (
          <span className="hero__hint" aria-hidden="true" style={{ left: left + deskWidth + 44, top: line - 13 }}>
            {t("home.pull")}
          </span>
        )}
        <input
          type="range"
          className="grip"
          min={NARROWEST}
          max={widest}
          step={50}
          value={width}
          onChange={(e) => {
            setTouched(true);
            setMoving(false);
            setPicked(Number(e.target.value));
          }}
          aria-label={t("home.deskWidth")}
          style={{
            left: stageWidth / 2 + (NARROWEST / 2) * scale - 32,
            top: line - 31,
            width: ((widest - NARROWEST) / 2) * scale + 64,
          }}
        />
      </div>

      <div className="mk-container hero__bar">
        <DecorPicker />
        <p className="hero__status">
          <b>{t("home.deskName", { decor: t(`decor.${decor.id}`) })}</b>
          <br />
          <span className="mk-num">
            {width} × {DEPTH} × {HEIGHT}
          </span>{" "}
          · {t(isSerial ? "home.serialSize" : "home.ownSize")}
        </p>
        <div className="hero__actions">
          <button type="button" className="mk-btn mk-btn--scene" onClick={toRequest}>
            {t("home.requestDesk")}
          </button>
          <Link to={CATALOG_PATH} className="mk-btn mk-btn--scene-line">
            {t("nav.catalog")}
          </Link>
        </div>
      </div>
    </section>
  );
}
