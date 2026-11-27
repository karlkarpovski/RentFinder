"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { decimal, localeFrom, translator } from "../lib/i18n";
import { destination, money, type Room } from "../lib/listings";
import { cityCenter, inCoverage } from "../lib/locations";
import type { TileProvider } from "../lib/maps";

const InteractiveMap = dynamic(() => import("./leaflet-map"), { ssr: false });

export default function RoomMap({ listings, query, pick, provider }: {
  listings: Room[]; query: string; pick: (value: string) => void; provider: TileProvider;
}) {
  const parameters = new URLSearchParams(query);
  const locale = localeFrom(parameters.get("lang"));
  const t = translator(locale);
  const origin = destination(parameters);
  const panel = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pins = listings.flatMap(room => {
    if (!room.coordinates || !inCoverage(room.coordinates.lat, room.coordinates.lng)) return [];
    return [{
      ...room.coordinates,
      id: room.id,
      href: "/room/" + room.id + (query ? "?" + query : ""),
      label: t(room.title) + ", " + money(room.rent, locale),
      caption: room.rent === null ? t("Unknown") : t("{amount}m ₫", { amount: decimal(locale, room.rent / 1000000) }),
    }];
  });

  return <aside ref={panel} className="map-panel" aria-label={t("Room map")}>
    <div className="map-heading"><div><strong>{t("Đà Nẵng")}</strong><small>{t("Approximate room locations")}</small></div><MapPin aria-hidden="true" size={20}/></div>
    {visible ? <InteractiveMap provider={provider} pins={pins} origin={origin} pick={pick} label={t("Room map")}/> : <div className="interactive-map" />}
    <div className="map-footer">
      <p>{t("Choose a map point to measure straight-line distance.")}</p>
      <button type="button" onClick={() => pick(cityCenter.lat + "," + cityCenter.lng)}>{t("Use city centre")}</button>
    </div>
  </aside>;
}
