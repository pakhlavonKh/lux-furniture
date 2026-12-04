// src/components/common/LanguageUrlSync.tsx — Keeps ?lang=<code> synchronized at the end of the URL.
import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/useLanguageHook";
import { parseLanguage, withLangAtEnd } from "@/lib/languageUrl";

export function LanguageUrlSync() {
  const { language, setLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const lastLangRef = useRef(language);
  const lastSearchRef = useRef(location.search);

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const urlLang = parseLanguage(sp.get("lang"));
    const langChanged = language !== lastLangRef.current;
    const searchChanged = location.search !== lastSearchRef.current;

    // External URL change (back/forward or pasted ?lang= link) updates language state
    if (searchChanged && !langChanged && urlLang && urlLang !== language) {
      lastLangRef.current = urlLang;
      lastSearchRef.current = location.search;
      setLanguage(urlLang);
      return;
    }

    const expectedSearchStr = withLangAtEnd(location.search, language);
    const expectedSearch = expectedSearchStr ? `?${expectedSearchStr}` : "";

    lastLangRef.current = language;
    lastSearchRef.current = expectedSearch;

    if (expectedSearch !== location.search) {
      navigate(
        {
          pathname: location.pathname,
          search: expectedSearch,
          hash: location.hash,
        },
        { replace: true, preventScrollReset: true }
      );
    }
  }, [language, location.pathname, location.search, location.hash, navigate, setLanguage]);

  return null;
}
