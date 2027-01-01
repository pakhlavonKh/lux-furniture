// src/pages/Contact.tsx — the telephone as large as it gets, then messengers, addresses and the form.
import { useSearchParams } from "react-router-dom";
import { RequestForm } from "@/components/common/RequestForm";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import { CONFIRMED_SHOWROOMS } from "@/data/companyInfo";
import { localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";
import {
  INSTAGRAM,
  MORE_PHONES,
  SHOP_EMAIL,
  SHOP_PHONE,
  SHOP_PHONE_LABEL,
  TELEGRAM_CHANNEL,
  TELEGRAM_MANAGER,
} from "@/lib/site";
import "./info.css";

export default function Contact() {
  const { t, language } = useLanguage();
  const [params] = useSearchParams();
  const outside = { target: "_blank", rel: "noreferrer", className: "mk-link" } as const;

  // Links like /contact?name=…&product=… ask about one model.
  const asked = params.get("name")?.slice(0, 200);
  const slug = params.get("product")?.replace(/[^\w-]/g, "");

  return (
    <Layout>
      <SEO {...pageSeo("/contact", t)} />
      <section className="mk-container mk-head">
        <h1 className="mk-visually-hidden">{t("nav.contact")}</h1>
        <a href={`tel:${SHOP_PHONE}`} className="mk-h1 phone">
          {SHOP_PHONE_LABEL}
        </a>
        <p className="mk-head__text">{t("footer.hours")}</p>
      </section>

      <div className="mk-container halves">
        <div className="places">
          <p className="words">
            <a href={TELEGRAM_MANAGER} {...outside}>
              {t("footer.telegramManager")}
            </a>
            <a href={TELEGRAM_CHANNEL} {...outside}>
              {t("footer.telegramChannel")}
            </a>
            <a href={INSTAGRAM} {...outside}>
              Instagram
            </a>
            <a href={`mailto:${SHOP_EMAIL}`} className="mk-link">
              {SHOP_EMAIL}
            </a>
            {MORE_PHONES.map(({ phone, label }) => (
              <a key={phone} href={`tel:${phone}`} className="mk-link">
                {label}
              </a>
            ))}
          </p>
          <dl>
            <div>
              <dt className="mk-h3">{t("contact.productionOfficeTitle")}</dt>
              <dd>{t("contact.mainOfficeAddress")}</dd>
            </div>
            {CONFIRMED_SHOWROOMS.map((room) => (
              <div key={room.id}>
                <dt className="mk-h3">{t("contact.showroomIn", { city: localized(room.city, language) })}</dt>
                <dd>
                  {localized(room.address, language)}
                  <br />
                  {localized(room.hours, language)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <section id="request" aria-labelledby="request-title" className="halves__card">
          <h2 id="request-title" className="mk-h2 mk-h2--small">
            {t("contact.formTitle")}
          </h2>
          {asked && <p className="request-context">{asked}</p>}
          <RequestForm
            subject={asked ? "product-inquiry" : "other"}
            context={asked && [asked, slug && `${window.location.origin}/product/${slug}`].filter(Boolean).join("\n")}
            message="required"
            withFile
          />
        </section>
      </div>
    </Layout>
  );
}
