// src/components/home/Factory.tsx — the shop's own production: photos of its workshops and four facts.
import factory from "@/assets/scene/factory.webp";
import cnc from "@/assets/scene/step-cnc.webp";
import design from "@/assets/scene/step-design.webp";
import edge from "@/assets/scene/step-edge.webp";
import install from "@/assets/scene/step-install.webp";
import { useLanguage } from "@/contexts/useLanguageHook";

const FACTS = ["area", "people", "projects", "days"] as const;
const STEPS = [
  { id: "design", image: design },
  { id: "cnc", image: cnc },
  { id: "edge", image: edge },
  { id: "install", image: install },
] as const;

/** Four figures about the factory. */
export function FactoryFacts() {
  const { t } = useLanguage();
  return (
    <dl className="mk-container factory__facts">
      {FACTS.map((id) => (
        <div key={id}>
          <dt className="mk-visually-hidden">{t(`factory.facts.${id}.text`)}</dt>
          <dd>
            <span className="factory__figure">
              {t(`factory.facts.${id}.before`)}
              <b className="mk-num">{t(`factory.facts.${id}.figure`)}</b>
              {t(`factory.facts.${id}.after`)}
            </span>
            <span aria-hidden="true">{t(`factory.facts.${id}.text`)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** From the drawing to the assembly: four photos with a line about each step. */
export function FactorySteps() {
  const { t } = useLanguage();
  return (
    <ol className="factory__steps">
      {STEPS.map(({ id, image }) => (
        <li key={id}>
          <img src={image} alt={t(`factory.steps.${id}.alt`)} loading="lazy" />
          <h3 className="mk-h3">{t(`factory.steps.${id}.title`)}</h3>
          <p>{t(`factory.steps.${id}.text`)}</p>
        </li>
      ))}
    </ol>
  );
}

export function Factory() {
  const { t } = useLanguage();
  return (
    <section id="factory" className="factory">
      <div className="factory__view">
        <img src={factory} alt={t("factory.photoAlt")} loading="lazy" />
        <h2 className="mk-container factory__title">{t("factory.title")}</h2>
      </div>
      <FactoryFacts />
      <FactorySteps />
    </section>
  );
}
