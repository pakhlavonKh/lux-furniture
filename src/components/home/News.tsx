// src/components/home/News.tsx — news published in the admin panel.
import { useState } from "react";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useNews } from "@/hooks/useCatalog";
import { resolveMediaUrl } from "@/lib/api";
import { localized } from "@/lib/catalog";
import { DATE_LOCALES } from "@/lib/format";

const SHOWN = 3;

export function News() {
  const { language, t } = useLanguage();
  const { data: news = [] } = useNews();

  const [all, setAll] = useState(false);

  // Nothing published (or the API is down) → no section, never placeholder news.
  if (news.length === 0) return null;

  return (
    <section className="mk-container news">
      <h2 className="mk-h2 mk-section__head">{t("news.title")}</h2>
      <div className="news__list">
        {(all ? news : news.slice(0, SHOWN)).map((item, index) => {
          const image = resolveMediaUrl(item.image?.url);
          return (
            <article key={item._id || item.id || index}>
              {image && <img src={image} alt={item.image?.alt || ""} className="news__image" loading="lazy" />}
              {item.publishedAt && (
                <time className="news__date" dateTime={item.publishedAt}>
                  {new Date(item.publishedAt).toLocaleDateString(DATE_LOCALES[language], {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
              )}
              <h3 className="mk-h3">{localized(item.title, language)}</h3>
              <p className="news__text">{localized(item.description, language)}</p>
              {localized(item.content, language) && (
                <p className="news__text">{localized(item.content, language)}</p>
              )}
            </article>
          );
        })}
      </div>
      {!all && news.length > SHOWN && (
        <button type="button" className="mk-btn mk-btn--outline news__more" onClick={() => setAll(true)}>
          {t("news.more")}
        </button>
      )}
    </section>
  );
}
