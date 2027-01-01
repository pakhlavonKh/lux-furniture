// src/components/catalog/MeetingTables.tsx — what the tables for meetings have in common. The printed
// catalogue gives these figures once for all of their series.
import { Figures } from "@/components/common/Figures";
import { Fold } from "@/components/common/Fold";
import { useLanguage } from "@/contexts/useLanguageHook";

const FIGURES = ["length", "seats", "load"] as const;
const POINTS = ["base", "cables", "feet", "made"] as const;

export function MeetingTables() {
  const { t } = useLanguage();
  return (
    <section className="mk-container meeting">
      <h2 className="mk-h2 mk-h2--small">{t("meetingTables.title")}</h2>
      <Figures
        items={FIGURES.map((id) => ({
          id,
          before: t(`meetingTables.${id}.before`),
          figure: t(`meetingTables.${id}.figure`),
          after: t(`meetingTables.${id}.after`),
          text: t(`meetingTables.${id}.text`),
        }))}
      />
      <div className="meeting__more">
        <Fold title={t("meetingTables.more")}>
          <ul className="mk-list">
            {POINTS.map((id) => (
              <li key={id}>{t(`meetingTables.points.${id}`)}</li>
            ))}
          </ul>
        </Fold>
      </div>
    </section>
  );
}
