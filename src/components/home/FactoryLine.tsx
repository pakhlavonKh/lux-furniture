// src/components/home/FactoryLine.tsx — the shop's own production in one picture and one sentence.
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import factory from "@/assets/scene/factory.webp";
import { useLanguage } from "@/contexts/useLanguageHook";

export function FactoryLine() {
  const { t } = useLanguage();
  return (
    <section className="mk-container">
      <Link to="/about" className="tile tile--factory">
        <img src={factory} alt="" loading="lazy" />
        <span className="tile__foot">
          <span>
            <h2 className="mk-h2">{t("home.factoryTitle")}</h2>
            <span className="tile__line">{t("home.factoryText")}</span>
          </span>
          <span className="tile__arrow">
            <ArrowUpRight size={26} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </section>
  );
}
