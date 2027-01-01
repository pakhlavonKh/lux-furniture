// src/pages/Contact.tsx — telephone first, then messengers, addresses and the request form.
import { useSearchParams } from "react-router-dom";
import { PageHead } from "@/components/common/PageHead";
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
      <PageHead title={t("nav.contact")} text={t("contact.description")} />

      <div className="mk-container info">
        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("contact.phoneTitle")}</h2>
          <div>
            <p className="info__big">
              <a href={`tel:${SHOP_PHONE}`}>{SHOP_PHONE_LABEL}</a>
              {MORE_PHONES.map(({ phone, label }) => (
                <span key={phone}>
                  <br />
                  <a href={`tel:${phone}`}>{label}</a>
                </span>
              ))}
            </p>
            <p className="info__text" style={{ marginTop: 12 }}>
              {t("contact.hoursWeekdays")}
              <br />
              {t("contact.hoursSaturday")}
              <br />
              {t("contact.hoursSunday")}
            </p>
          </div>
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("footer.write")}</h2>
          <p className="info__words">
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
          </p>
        </section>

        <section className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("contact.where")}</h2>
          <dl className="info__list info__list--two">
            <div>
              <dt className="mk-h3">{t("contact.productionOfficeTitle")}</dt>
              <dd>{t("contact.mainOfficeAddress")}</dd>
            </div>
            {CONFIRMED_SHOWROOMS.map((room) => (
              <div key={room.id}>
                <dt className="mk-h3">{t("contact.showroomIn", { city: localized(room.city, language) })}</dt>
                <dd>{localized(room.address, language)}</dd>
                <dd>{localized(room.hours, language)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="request" className="info__part">
          <h2 className="mk-h2 mk-h2--small">{t("contact.formTitle")}</h2>
          <div>
            {asked && <p className="request-context">{asked}</p>}
            <RequestForm
              subject={asked ? "product-inquiry" : "other"}
              context={asked && [asked, slug && `${window.location.origin}/product/${slug}`].filter(Boolean).join("\n")}
              message="required"
              withFile
            />
          </div>
        </section>
      </div>
    </Layout>
  );
}
