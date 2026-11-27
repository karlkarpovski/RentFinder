"use client";

import { useSearchParams } from "next/navigation";
import { localeFrom, translator } from "../lib/i18n";
import { LanguagePicker } from "./language-picker";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const locale = localeFrom(useSearchParams()?.get("lang"));
  const t = translator(locale);
  return <main id="main" className="shell detail"><LanguagePicker locale={locale}/><h1>{t("Rooms could not load")}</h1><button onClick={reset}>{t("Try again")}</button></main>;
}
