"use client";

import { useState } from "react";
import { locations } from "../lib/locations";
import { normalize } from "../lib/listings";
import { translator, type Locale } from "../lib/i18n";

export function LocationPicker({ locale, select }: { locale: Locale; select: (id: string) => void }) {
  const t = translator(locale);
  const [query, setQuery] = useState("");
  const matches = locations.filter(place => normalize(query).split(/\s+/).every(term => normalize(place.name).includes(term)));
  return <details className="location-picker">
    <summary>{t("Find a location")}</summary>
    <label>{t("Street or neighbourhood")}<input type="search" value={query} onChange={event => setQuery(event.target.value)} maxLength={100}/></label>
    <div className="location-results">
      {matches.map(place => <button type="button" key={place.id} onClick={() => select(place.id)}>{place.name}</button>)}
      {!matches.length && <small>{t("No matching places in the Đà Nẵng catalog.")}</small>}
    </div>
  </details>;
}
