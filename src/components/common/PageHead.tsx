// src/components/common/PageHead.tsx — title of an information page on the coloured band.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";

interface PageHeadProps {
  title: string;
  text?: string;
  /** Name of the page in the path above the title, when the title is long. */
  crumb?: string;
  /** Path between "Home" and this page. */
  path?: { label: string; href: string }[];
  /** Under the title: a button, a choice. */
  children?: ReactNode;
}

export function PageHead({ title, text, crumb = title, path = [], children }: PageHeadProps) {
  const { t } = useLanguage();
  return (
    <section className="mk-band">
      <div className="mk-container mk-band__inner">
        <div className="mk-band__title">
          <nav className="mk-crumbs" aria-label={t("breadcrumb.label")}>
            <Link to="/">{t("breadcrumb.home")}</Link>
            {path.map((step) => (
              <Link key={step.href} to={step.href}>
                {step.label}
              </Link>
            ))}
            <span aria-current="page">{crumb}</span>
          </nav>
          <h1 className="mk-h1">{title}</h1>
          {children}
        </div>
        {text && <p className="mk-band__text">{text}</p>}
      </div>
    </section>
  );
}
