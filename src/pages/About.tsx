// src/pages/About.tsx — the factory: its photo, four figures, the way of a piece of furniture through
// it, what a cabinet is made of. The workshops are folded.
import exploded from "@/assets/scene/exploded-cabinet.webp";
import factory from "@/assets/scene/factory.webp";
import cnc from "@/assets/scene/step-cnc.webp";
import design from "@/assets/scene/step-design.webp";
import edge from "@/assets/scene/step-edge.webp";
import install from "@/assets/scene/step-install.webp";
import { Figures } from "@/components/common/Figures";
import { Fold } from "@/components/common/Fold";
import { PlanForm } from "@/components/home/PlanForm";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { OBJECTS, WORKSHOPS } from "@/data/companyInfo";
import { localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";
import { loadFirst } from "@/lib/utils";
import "./home.css";
import "./info.css";

const FACTS = ["area", "people", "projects", "days"] as const;
const STEPS = [
  { id: "design", image: design },
  { id: "cnc", image: cnc },
  { id: "edge", image: edge },
  { id: "install", image: install },
] as const;
const PARTS = ["body", "doors", "back", "feet"] as const;

export default function About() {
  const { t, language } = useLanguage();

  return (
    <Layout over>
      <SEO {...pageSeo("/about", t)} />

      <section className="photo-head">
        <img src={factory} alt={t("factory.photoAlt")} {...loadFirst} />
        <div className="mk-container photo-head__text">
          <h1 className="mk-h1">{t("home.factoryTitle")}</h1>
          <p>{t("about.lead")}</p>
        </div>
      </section>

      <div className="mk-container mk-section">
        <Figures
          items={FACTS.map((id) => ({
            id,
            before: t(`factory.facts.${id}.before`),
            figure: t(`factory.facts.${id}.figure`),
            after: t(`factory.facts.${id}.after`),
            text: t(`factory.facts.${id}.text`),
          }))}
        />
      </div>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="mk-visually-hidden">
          {t("factory.title")}
        </h2>
        <ol>
          {STEPS.map(({ id, image }) => (
            <li key={id}>
              <img src={image} alt={t(`factory.steps.${id}.alt`)} loading="lazy" />
              <h3 className="mk-h3">{t(`factory.steps.${id}.title`)}</h3>
              <p>{t(`factory.steps.${id}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mk-container mk-section built">
        <img src={exploded} alt={t("construction.alt")} loading="lazy" width={1503} height={2357} />
        <div>
          <h2 className="mk-h2">{t("construction.title")}</h2>
          <dl>
            {PARTS.map((id) => (
              <div key={id}>
                <dt className="mk-h3">{t(`construction.${id}.title`)}</dt>
                <dd>{t(`construction.${id}.text`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="production" className="mk-container folds">
        <h2 className="mk-h2">{t("about.workshopsTitle")}</h2>
        <div>
          {WORKSHOPS.map((item) => (
            <Fold key={item.id} title={localized(item.title, language)}>
              <p>{localized(item.description, language)}</p>
            </Fold>
          ))}
          <Fold title={t("about.objectsTitle")}>
            <ul className="mk-list">
              {OBJECTS.map((item) => (
                <li key={item.ru}>{localized(item, language)}</li>
              ))}
            </ul>
            <p>{t("about.workshopsText")}</p>
          </Fold>
        </div>
      </section>

      <PlanForm />
    </Layout>
  );
}
