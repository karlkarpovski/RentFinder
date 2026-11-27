"use client";

import { useEffect, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { decimal, localeFrom, resultCount, translator } from "../lib/i18n";
import { SubmitLink } from "./submit-link";
import { LocationPicker } from "./location-picker";
import type { TileProvider } from "../lib/maps";
import { LanguagePicker } from "./language-picker";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Bookmark, Building2, Columns2, House, List, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { amenities, campuses, destination, distance, money, searchRooms, types, type Room } from "../lib/listings";

const RoomMap = dynamic(() => import("./room-map"), { loading: () => <MapLoading /> });
const fields = ["q","min","max","type","amenity","radius"];

function MapLoading() {
  const t = translator(localeFrom(useSearchParams().get("lang")));
  return <aside className="empty">{t("Loading the room map…")}</aside>;
}

function useSavedRooms() {
  const [saved, setSaved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem("rentfinder:saved") ?? "[]");
      if (Array.isArray(ids)) setSaved(ids.filter((id): id is string => typeof id === "string"));
    } catch {}
    setReady(true);
  }, []);

  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem("rentfinder:saved", JSON.stringify(next)); } catch {}
  }
  return { saved, ready, toggle };
}

export default function Discovery({ catalog, submissionEnabled, mapProvider }: { catalog: Room[]; submissionEnabled: boolean; mapProvider: TileProvider }) {
  const query = useSearchParams().toString();
  const p = new URLSearchParams(query);
  const formQuery = new URLSearchParams(query);
  formQuery.delete("lang");
  const locale = localeFrom(p.get("lang"));
  const t = translator(locale);
  const price = (amount: number | null) => money(amount, locale);
  const roomUrl = (id: string) => "/room/" + id + (query ? "?" + query : "");
  const page = p.get("view") === "saved" ? "saved" : "discover";
  const mobile = p.get("layout") === "map" ? "map" : "list";
  const { saved, ready, toggle } = useSavedRooms();
  const savedRooms = catalog.filter(room => saved.includes(room.id));
  const [compare, setCompare] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [filters, setFilters] = useState(false);
  const origin = destination(p);
  const listings = page === "saved" ? savedRooms : searchRooms(p, catalog);
  const canMeasure = Boolean(origin && catalog.some(room => room.coordinates));

  function change(values: Record<string,string>, reset = false) {
    const next = new URLSearchParams(reset ? "" : query);
    if (reset && p.has("lang")) next.set("lang", locale);
    Object.entries(values).forEach(([key,value]) => value ? next.set(key,value) : next.delete(key));
    const suffix = next.toString();
    window.history.pushState(null, "", suffix ? "?" + suffix : "/");
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    function value(key: string) { return String(form.get(key) ?? "").trim(); }
    const changes = Object.fromEntries(fields.filter(key => form.has(key)).map(key => [key,value(key)]));
    change(changes);
  }

  function toggleComparison(id: string) {
    setCompare(previous => previous.includes(id) ? previous.filter(item => item !== id) : previous.length < 3 ? [...previous,id] : previous);
  }

  return <>
    <header className="top"><div className="top-inner">
      <a className="brand" href={p.has("lang") ? "/?lang=" + locale : "/"}><span><House size={20} aria-hidden="true"/></span>RentFinder</a>
      <nav aria-label={t("Primary")}>
        <button aria-current={page === "discover" ? "page" : undefined} onClick={() => {change({view:""});setComparing(false);}}>{t("Discover")}</button>
        <button aria-current={page === "saved" ? "page" : undefined} onClick={() => {change({view:"saved"});setComparing(false);}}><Bookmark size={17} aria-hidden="true"/> {t("Saved")}{savedRooms.length ? " (" + savedRooms.length + ")" : ""}</button>
      </nav>
      <LanguagePicker locale={locale} />
    </div></header>
    <main id="main" className="shell">
      <section className="intro" aria-labelledby="page-title">
        <div className="intro-line"><div><h1 id="page-title">{t(page === "saved" ? "Saved rooms" : "Find a room near campus")}</h1>
          <p>{t(page === "saved" ? "Your shortlist on this device." : "Search student rentals across Đà Nẵng.")}</p></div>
          {catalog.length > 0 && catalog.every(room => room.demo) && <span className="demo">{t("Demo listings")}</span>}</div>
        {page === "discover" && <form key={formQuery.toString()} onSubmit={applyFilters} className="search-form">
          <div className="search-row">
            <label className="searchbox"><Search size={21} aria-hidden="true"/><span className="sr-only">{t("Neighbourhood, university or street")}</span><input name="q" defaultValue={p.get("q") ?? ""} placeholder={t("Neighbourhood, university or street")}/></label>
            <button className="primary" type="submit">{t("Search")}</button>
            <button type="button" className="filter-toggle" aria-expanded={filters} aria-controls="more-filters" onClick={() => setFilters(!filters)}><SlidersHorizontal size={18} aria-hidden="true"/> {t("Filters")}</button>
          </div>
          <div className="campus-row"><Building2 size={17} aria-hidden="true"/><span>{t("Distance from")}</span>
            {campuses.map((campus,i) => <button key={campus.name} type="button" aria-pressed={origin?.name === campus.name} onClick={() => change({campus:origin?.name === campus.name ? "" : String(i),point:"",location:""})}>{t(campus.name).split(" · ")[0]}</button>)}
            {(p.has("point") || p.has("location")) && <button type="button" onClick={() => change({point:"",location:""})}>{t("Clear map location")}</button>}
          </div>
          <div className="filters" id="more-filters" hidden={!filters}>
            <label>{t("Minimum rent (₫)")}<input name="min" type="number" min="0" defaultValue={p.get("min") ?? ""}/></label>
            <label>{t("Maximum rent (₫)")}<input name="max" type="number" min="0" defaultValue={p.get("max") ?? ""}/></label>
            <label>{t("Room type")}<select name="type" defaultValue={p.get("type") ?? ""}><option value="">{t("Any type")}</option>{types.map(type => <option key={type} value={type}>{t(type)}</option>)}</select></label>
            <label>{t("Amenity")}<select name="amenity" defaultValue={p.get("amenity") ?? ""}><option value="">{t("Any amenity")}</option>{amenities.map(amenity => <option key={amenity} value={amenity}>{t(amenity)}</option>)}</select></label>
            <label>{t("Radius (km)")}<input name="radius" title={canMeasure ? undefined : t("Select a campus or map point first")} disabled={!canMeasure} type="number" min="0" step="0.1" defaultValue={p.get("radius") ?? ""}/></label>
            <button className="primary" type="submit">{t("Apply filters")}</button>
          </div>
        </form>}
        {page === "discover" && <LocationPicker locale={locale} select={location => change({ location, campus:"", point:"" })}/>}
        {submissionEnabled && page === "discover" && <SubmitLink locale={locale}/>}
      </section>
      <div className="results-bar">
        <div><h2 aria-live="polite">{resultCount(locale, listings.length, page === "saved")}</h2>
        {origin && page === "discover" && <small>{t("From {name}", { name: t(origin.name) })}</small>}</div>
        <div className="result-actions">
          {page === "discover" && <label className="sort"><span>{t("Sort by")}</span><select value={p.get("sort") ?? ""} onChange={event => change({sort:event.target.value})}>
            <option value="">{t("Relevance")}</option><option value="newest">{t("Newest checked")}</option><option value="price">{t("Lowest price")}</option><option value="distance" disabled={!canMeasure}>{t("Distance")}</option>
          </select></label>}
          <button type="button" aria-pressed={comparing} disabled={!compare.length} onClick={() => setComparing(!comparing)}><Columns2 size={17} aria-hidden="true"/> {t("Compare")} ({compare.length}/3)</button>
        </div>
      </div>
      {comparing && compare.length > 0 && <section className="comparison" aria-label={t("Room comparison")}><table><caption>{t("Compare selected rooms")}</caption><thead><tr><th scope="col">{t("Details")}</th>{compare.map(id => <th scope="col" key={id}>{t(catalog.find(room => room.id === id)!.title)}</th>)}</tr></thead>
        <tbody>{[
          ["Monthly rent", (room: Room) => price(room.rent)],
          ["Additional charges", (room: Room) => t(room.charges ?? "Unknown")],
          ["Deposit", (room: Room) => price(room.deposit)],
          ["Room size", (room: Room) => room.area === null ? t("Unknown") : room.area + " m²"],
          ["Amenities", (room: Room) => room.amenities.map(item => t(item)).join(", ") || t("Unknown")],
        ].map(([label, render]) => <tr key={label as string}><th scope="row">{t(label as string)}</th>{compare.map(id => <td key={id}>{(render as (room: Room) => string)(catalog.find(room => room.id === id)!)}</td>)}</tr>)}</tbody></table></section>}
      {page === "discover" && <div className="mobile-tabs" aria-label={t("Results view")}>
        <button type="button" aria-pressed={mobile === "list"} onClick={() => change({layout:""})}><List size={17} aria-hidden="true"/> {t("List")}</button>
        <button type="button" aria-pressed={mobile === "map"} onClick={() => change({layout:"map"})}><MapPin size={17} aria-hidden="true"/> {t("Map")}</button>
      </div>}
      <div className={`results ${page} show-${mobile}`}>
        <section className="room-list" aria-label={t("Room results")}>
          {!listings.length && <div className="empty"><strong>{t(page === "saved" ? (ready ? "No rooms saved yet" : "Loading saved rooms…") : "No rooms match your search")}</strong>
            {page === "discover" && <button type="button" onClick={() => change({},true)}>{t("Clear search and filters")}</button>}</div>}
          {listings.map((room,index) => <article className="room" key={room.id}>
            <Link className="room-photo" href={roomUrl(room.id)} aria-label={t("View {title}", { title: t(room.title) })}>{room.image && <Image src={room.image} fill sizes="(max-width: 560px) 100vw, 240px" alt="" loading={index === 0 ? "eager" : "lazy"} unoptimized/>}</Link>
            <div className="room-body">
              <div className="room-top"><span>{t(room.type ?? "Unknown")} · {room.area === null ? t("Area unknown") : room.area + " m²"}</span><button type="button" className="save" aria-label={t(saved.includes(room.id) ? "Unsave {title}" : "Save {title}", { title: t(room.title) })} aria-pressed={saved.includes(room.id)} onClick={() => toggle(room.id)}><Bookmark size={18} aria-hidden="true"/></button></div>
              <h3><Link href={roomUrl(room.id)}>{t(room.title)} <ArrowUpRight size={15} aria-hidden="true"/></Link></h3>
              <p className="address"><MapPin size={14} aria-hidden="true"/> {room.address ?? room.district ?? t("Unknown")}</p>
              <p className="price">{price(room.rent)} <small>{t(room.rent === null ? "monthly rent" : "/ month")}</small></p>
              {origin && room.coordinates && <small>{t("{distance} km straight line", { distance: decimal(locale, distance(origin, room.coordinates)) })}</small>}
              <div className="room-footer"><small>{t("{source} · Checked {date}", { source: t(room.sourceName), date: room.checked })}</small><label><input type="checkbox" checked={compare.includes(room.id)} disabled={compare.length === 3 && !compare.includes(room.id)} onChange={() => toggleComparison(room.id)}/> {t("Compare")}<span className="sr-only"> {t(room.title)}</span></label></div>
            </div>
          </article>)}
        </section>
        {page === "discover" && <RoomMap listings={listings} query={query} provider={mapProvider} pick={point => change({point,campus:"",location:""})}/>}
      </div>
    </main>
  </>;
}
