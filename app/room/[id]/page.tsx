import { decimal, localeFrom, translator } from "../../../lib/i18n";
import { LanguagePicker } from "../../language-picker";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { destination, distance, money } from "../../../lib/listings";
import Report from "./report";

import { databaseConfigured, getRoom } from "../../../lib/catalog";

export default async function RoomPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string,string|string[]|undefined>>;
}) {
  const { id } = await params;
  const listing = await getRoom(id);
  if (!listing) notFound();
  const query = new URLSearchParams();
  for (const [key,value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key,value);
  }
  const locale = localeFrom(query.get("lang"));
  const t = translator(locale);
  const origin = destination(query);
  const data = [
    ["Monthly rent", money(listing.rent, locale)],
    ["Deposit", money(listing.deposit, locale)],
    ["Room size", listing.area === null ? "Unknown" : listing.area + " m²"],
    ["Additional charges", listing.charges ?? "Unknown"],
    ["Amenities", listing.amenities.map(item => t(item)).join(", ") || "Unknown"],
    ["Availability", listing.availability],
    ["Address precision", listing.precision],
    ["Original publication", listing.published ?? "Unknown"],
    ["First discovered", listing.discovered],
    ["Last checked", listing.checked],
    ["Last seen", listing.seen],
    ["Source", listing.sourceName],
    ["Extraction confidence", listing.confidence],
  ];
  const sourceUrl = listing.demo ? listing.sourceUrl + (query.size ? "?" + query : "") : URL.parse(listing.sourceUrl);
  const publicSource = typeof sourceUrl === "string" ? sourceUrl : sourceUrl?.protocol === "https:" ? sourceUrl.href : null;
  return <main id="main" className="shell detail">
    <div className="detail-nav"><Link className="back" href={query.size ? "/?" + query : "/"}><ArrowLeft size={18} aria-hidden="true"/> {t("Back to rooms")}</Link><LanguagePicker locale={locale} /></div>
    <h1>{t(listing.title)}</h1>
    <p className="address"><MapPin size={17} aria-hidden="true"/> {[listing.address, listing.district].filter(Boolean).join(", ") || t("Unknown")}</p>
    {origin && listing.coordinates && <p>{t("{distance} km straight line from {name}", { distance: decimal(locale, distance(origin, listing.coordinates)), name: t(origin.name) })}</p>}
    <div className="detail-grid">
      {listing.image && <figure><div className="detail-photo"><Image src={listing.image} sizes="(max-width: 760px) 100vw, 55vw" fill alt={t("Illustrative interior for this sample listing")} unoptimized/></div><figcaption>{t("Illustrative photo · Demo listing")}</figcaption></figure>}
      <section className="detail-card"><h2>{t("Room details")}</h2>{listing.description && <p>{t(listing.description)}</p>}
        <dl>{data.map(([label,value]) => <div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}</dl>
        {publicSource && <a className="primary" href={publicSource} target="_blank" rel="noopener noreferrer">{t(listing.demo ? "Open demo source" : "Open original post")} <ArrowUpRight size={16} aria-hidden="true"/></a>}
        <Report id={listing.id} locale={locale} persistent={databaseConfigured()}/>
      </section>
    </div>
  </main>;
}
