// src/components/home/PlanForm.tsx — a telephone number and a plan: the shortest way to a price.
import { RequestForm } from "@/components/common/RequestForm";
import { useLanguage } from "@/contexts/useLanguageHook";

export function PlanForm() {
  const { t } = useLanguage();
  return (
    <section id="business" className="mk-container mk-section plan">
      <div>
        <h2 className="mk-h2">{t("home.planTitle")}</h2>
        <p className="plan__text">{t("home.planText")}</p>
      </div>
      <RequestForm subject="design-consultation" withName={false} message={false} withFile submitLabel={t("home.sendPlan")} />
    </section>
  );
}
