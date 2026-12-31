import { useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { useSeo } from "@/hooks/useSeo";
import type { PageSeo } from "@/lib/seo";

export function SEO(props: PageSeo) {
  useSeo(props);
  return null;
}

/** For pages that do not exist: there is nothing to index. */
export function NoIndex() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  useSeo({
    title: `${t("errors.notFound")} | Manaku`,
    description: t("errors.notFoundDesc"),
    url: pathname,
    noindex: true,
  });
  return null;
}
