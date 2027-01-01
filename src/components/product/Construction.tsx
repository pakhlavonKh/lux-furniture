// src/components/product/Construction.tsx — what a cabinet of the ALTO series is made of, as the
// catalogue describes it. The picture is numbered like the list.
import exploded from "@/assets/scene/exploded-cabinet.webp";
import { useLanguage } from "@/contexts/useLanguageHook";

const PARTS = [
  { id: "body", left: 76, top: 53 },
  { id: "doors", left: 42, top: 82 },
  { id: "back", left: 55, top: 37 },
  { id: "feet", left: 59.3, top: 92.5, dark: true },
] as const;

export function Construction() {
  const { t } = useLanguage();
  return (
    <section className="mk-container construction">
      <div className="construction__text">
        <h2 className="mk-h2">{t("construction.title")}</h2>
        <dl className="construction__parts">
          {PARTS.map(({ id }, i) => (
            <div key={id}>
              <dt className="mk-h3">
                <span className="construction__number mk-num">{i + 1}</span>
                {t(`construction.${id}.title`)}
              </dt>
              <dd className="mk-muted">{t(`construction.${id}.text`)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="construction__picture">
        <img src={exploded} alt={t("construction.alt")} loading="lazy" width={1503} height={2357} />
        {PARTS.map(({ id, left, top, ...part }, i) => (
          <span
            key={id}
            aria-hidden="true"
            className={`construction__number construction__number--${"dark" in part ? "dark" : "light"} mk-num`}
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            {i + 1}
          </span>
        ))}
      </div>
    </section>
  );
}
