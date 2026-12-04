// src/components/home/Hero.tsx — Classic full-bleed Showcase hero matching original Manaku editorial framing.
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/useLanguageHook";

interface HeroProps {
  heroImage: string;
}

export function Hero({ heroImage }: HeroProps) {
  const { t } = useLanguage();

  return (
    <section className="sh-hero">
      <div className="sh-hero__bg">
        <img src={heroImage} alt={t("hero.artOfLiving")} />
        <div className="sh-hero__scrim" />
      </div>

      <div className="mk-container sh-hero__inner">
        <h1 className="sh-hero__title">{t("hero.artOfLiving")}</h1>
        <p className="sh-hero__subtitle">{t("hero.subtitle")}</p>

        <div className="sh-hero__actions">
          <Link to="/" className="btn-luxury">
            {t("hero.exploreCollection")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>

          <Link to="/series" className="btn-outline-luxury">
            {t("hero.ourStory")}
          </Link>
        </div>
      </div>
    </section>
  );
}
