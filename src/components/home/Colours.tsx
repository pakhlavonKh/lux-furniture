// src/components/home/Colours.tsx — one and the same room in five decors. The choice goes along to
// every picture of the site.
import { useEffect, useRef, useState } from "react";
import { DecorPicker } from "@/components/scene/DecorPicker";
import { useLanguage } from "@/contexts/useLanguageHook";
import { DECORS, useDecor, type DecorId } from "@/lib/decor";

const FILES = import.meta.glob<string>("@/assets/rooms/decor-*.webp", { eager: true, query: "?url", import: "default" });
const url = (id: DecorId, tall = false) => FILES[`/src/assets/rooms/decor-${id}${tall ? "-tall" : ""}.webp`];

export function Colours() {
  const { t } = useLanguage();
  const decor = useDecor();
  const ref = useRef<HTMLElement>(null);
  /** The other decors arrive when the section comes near: they change without a blank. */
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "600px" });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="colours">
      {DECORS.filter((d) => d.id === decor.id || near).map((d) => (
        <picture key={d.id} className="colours__room" data-shown={d.id === decor.id}>
          <source media="(max-aspect-ratio: 1/1)" srcSet={url(d.id, true)} />
          <img src={url(d.id)} alt={d.id === decor.id ? t(`decor.${d.id}`) : ""} loading="lazy" />
        </picture>
      ))}
      <div className="mk-container colours__text">
        <h2 className="mk-h2">{t("home.coloursTitle")}</h2>
        <DecorPicker />
      </div>
    </section>
  );
}
