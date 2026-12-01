// src/components/home/News.tsx — news published in the admin panel.
import { useLanguage } from "@/contexts/useLanguageHook";
import { useNews } from "@/hooks/useCatalog";
import { localized } from "@/lib/catalog";
import { resolveMediaUrl } from "@/lib/api";

const DATE_LOCALES = { ru: "ru-RU", uz: "uz-UZ", en: "en-GB" } as const;

export function News() {
  const { language, t } = useLanguage();
  const { data: news = [] } = useNews();

  // Nothing published (or the API is down) → no section, never placeholder news.
  if (news.length === 0) return null;

  return (
    <section className="news-section">
      <div className="container-luxury">
        <h2 className="section-title">{t("news.title")}</h2>
        <div className="hscroll">
          {news.map((item, index) => {
            const image = resolveMediaUrl(item.image?.url);
            return (
              <article key={item._id || item.id || index} className="news-card hscroll__item hscroll__item--wide">
                {image && <img src={image} alt={item.image?.alt || ""} className="news-image" loading="lazy" />}
                <div className="news-content">
                  {item.publishedAt && (
                    <time className="news-date" dateTime={item.publishedAt}>
                      {new Date(item.publishedAt).toLocaleDateString(DATE_LOCALES[language], {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  )}
                  <h3 className="news-title">{localized(item.title, language)}</h3>
                  <p className="news-description">{localized(item.description, language)}</p>
                  {localized(item.content, language) && (
                    <p className="news-extra">{localized(item.content, language)}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
