"use client";
import { decimal, localeFrom, translator } from "../lib/i18n";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { destination, money, type Room } from "../lib/listings";

const north = 16.09, south = 16.05, west = 108.14, east = 108.21;
const pos = (lat: number, lng: number) => ({
  top: 100 * (north - lat) / (north - south) + "%",
  left: 100 * (lng - west) / (east - west) + "%",
});

export default function RoomMap({ listings, query, pick }: {
  listings: Room[]; query: string; pick: (value: string) => void;
}) {
  const parameters = new URLSearchParams(query);
  const locale = localeFrom(parameters.get("lang"));
  const t = translator(locale);
  const origin = destination(parameters);
  return <aside className="map-panel" aria-label={t("Room map")}>
    <div className="map-heading"><div><strong>{t("Đà Nẵng")}</strong><small>{t("Approximate room locations")}</small></div><MapPin aria-hidden="true" size={20}/></div>
    <div className="map">
      <svg className="map-art" viewBox="0 0 600 550" preserveAspectRatio="none" aria-hidden="true">
        <rect width="600" height="550" fill="#edf0e6"/>
        <path d="M0 17 Q170 80 255 53 T600 100 V0 H0Z" fill="#bcded9"/>
        <path d="M0 420 Q100 350 165 430 T300 550 H0Z" fill="#d4e3cd"/>
        <path d="M420 550 Q405 475 480 425 T600 330 V550Z" fill="#dce7d5"/>
        <g fill="none" stroke="#f9faf5" strokeWidth="8">
          {[0,1,2,3,4,5,6,7,8].map(i => <path key={i} d={`M${i*82-75} -10 Q${i*82-25} 240 ${i*82+88} 570`}/>)}
          {[0,1,2,3,4,5,6,7].map(i => <path key={i} d={`M-15 ${i*66+77} Q322 ${i*66+158} 620 ${i*66+115}`}/>)}
        </g>
        <path d="M-10 320 Q180 235 315 305 T610 380 M130 60 Q250 223 250 550" fill="none" stroke="#d5b987" strokeWidth="5"/>
        <path d="M-10 320 Q180 235 315 305 T610 380 M130 60 Q250 223 250 550" fill="none" stroke="#fff1c8" strokeWidth="3"/>
      </svg>
      <span className="map-label" style={{top:"9%",left:"53%"}}>{t("Đà Nẵng Bay")}</span>
      <span className="map-label" style={{top:"20%",left:"21%"}}>Liên Chiểu</span>
      <span className="map-label" style={{top:"80%",left:"65%"}}>Thanh Khê</span>
      <button className="map-target" type="button" aria-label={t("Choose a location on the diagram")} onClick={event => {
        if (event.detail === 0) { pick("16.07,108.175"); return; }
        const box = event.currentTarget.getBoundingClientRect();
        const lat = north - (event.clientY - box.top) / box.height * (north - south);
        const lng = west + (event.clientX - box.left) / box.width * (east - west);
        pick(lat.toFixed(5) + "," + lng.toFixed(5));
      }}/>
      {origin && <span className="origin" style={pos(origin.lat, origin.lng)} title={t(origin.name)} aria-label={t(origin.name)}>◆</span>}
      {listings.map(room => room.coordinates && <Link className="pin" key={room.id} href={"/room/" + room.id + (query ? "?" + query : "")} style={pos(room.coordinates.lat,room.coordinates.lng)} aria-label={t(room.title) + ", " + money(room.rent, locale)}>
        {room.rent === null ? t("Unknown") : t("{amount}m ₫", { amount: decimal(locale, room.rent / 1000000) })}
      </Link>)}
    </div>
    <div className="map-footer">{t("Demo diagram · Select a point to measure straight-line distance")}</div>
  </aside>;
}
