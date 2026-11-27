"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Globe } from "lucide-react";
import { languages, localeFrom, translator, type Locale } from "../lib/i18n";

export function LanguagePicker({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const query = useSearchParams();
  const router = useRouter();
  const t = translator(locale);

  return <label className="language-picker">
    <Globe size={17} aria-hidden="true"/>
    <span className="sr-only">{t("Language")}</span>
    <select value={locale} onChange={event => {
      const next = new URLSearchParams(query.toString());
      next.set("lang", localeFrom(event.target.value));
      router.replace(pathname + "?" + next + window.location.hash, { scroll: false });
    }}>
      {Object.entries(languages).map(([code, label]) => <option key={code} value={code} lang={code}>{label}</option>)}
    </select>
  </label>;
}

export function LocalizedSkip() {
  const locale = localeFrom(useSearchParams().get("lang"));
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return <a className="skip" href="#main">{translator(locale)("Skip to content")}</a>;
}
