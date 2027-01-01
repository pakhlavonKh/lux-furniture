// src/pages/Delivery.tsx — where to, how to pay, the guarantee and the showrooms: four lines to open
// next to a photo of the shop's own fitters.
import install from "@/assets/scene/step-install.webp";
import { Fold } from "@/components/common/Fold";
import { PageHead } from "@/components/common/PageHead";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/contexts/useLanguageHook";
import {
  CONFIRMED_SHOWROOMS,
  SUPPORTED_PAYMENT_METHODS,
  UZBEKISTAN_DELIVERY_REGIONS,
  WARRANTY_MONTHS,
} from "@/data/companyInfo";
import { localized } from "@/lib/catalog";
import { pageSeo } from "@/lib/seo";
import "./info.css";

export default function Delivery() {
  const { t, language } = useLanguage();

  return (
    <Layout>
      <SEO {...pageSeo("/delivery", t)} />
      <PageHead title={t("nav.delivery")} text={t("deliveryPage.regionsText")} />

      <div className="mk-container halves">
        <div>
          <Fold id="delivery" title={t("deliveryPage.regionsTitle")}>
            <ul className="words">
              {UZBEKISTAN_DELIVERY_REGIONS.map((region) => (
                <li key={region.id}>{localized(region.name, language)}</li>
              ))}
            </ul>
          </Fold>
          <Fold id="payment" title={t("deliveryPage.paymentTitle")}>
            <dl className="mk-rows">
              {SUPPORTED_PAYMENT_METHODS.map((method) => (
                <div key={method.id}>
                  <dt>{localized(method.title, language)}</dt>
                  <dd>{localized(method.description, language)}</dd>
                </div>
              ))}
            </dl>
          </Fold>
          <Fold id="warranty" title={t("deliveryPage.warrantyTitle")}>
            <p>{t("deliveryPage.warrantyDesc", { months: WARRANTY_MONTHS })}</p>
          </Fold>
          <Fold id="showrooms" title={t("footer.showrooms")}>
            <dl className="mk-rows">
              {CONFIRMED_SHOWROOMS.map((room) => (
                <div key={room.id}>
                  <dt>{localized(room.city, language)}</dt>
                  <dd>
                    {localized(room.address, language)}
                    <br />
                    {localized(room.hours, language)}
                  </dd>
                </div>
              ))}
            </dl>
          </Fold>
        </div>
        <img src={install} alt={t("factory.steps.install.alt")} className="halves__photo" />
      </div>
    </Layout>
  );
}
