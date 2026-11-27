import { localeFrom, translator } from "../../../lib/i18n";
import { LanguagePicker } from "../../language-picker";
import Link from "next/link";
import { notFound } from "next/navigation";
import { money, rooms } from "../../../lib/listings";

export default async function DemoSource({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const room = rooms.find(item => item.id === id);
  if (!room) notFound();
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }
  const locale = localeFrom(query.get("lang"));
  const t = translator(locale);
  return <main id="main" className="shell detail">
    <div className="detail-nav"><Link className="back" href={"/room/" + id + (query.size ? "?" + query : "")}>{t("Back to room details")}</Link><LanguagePicker locale={locale} /></div>
    <p className="demo">{t("Demo fixture source")}</p>
    <h1>{t(room.title)}</h1>
    <p>{t(room.description)}</p><p>{money(room.rent, locale)} {t("/ month")}</p>
    <p>{t("This fictional post is provided for testing. Availability is unknown.")}</p>
  </main>;
}
