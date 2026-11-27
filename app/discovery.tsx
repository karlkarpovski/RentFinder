"use client";

import { useEffect, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Bookmark, Building2, Columns2, House, List, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { amenities, campuses, destination, distance, money, rooms, searchRooms, types } from "../lib/listings";

const RoomMap = dynamic(() => import("./room-map"), { loading: () => <aside className="empty">Loading the room map…</aside> });
const fields = ["q","min","max","type","amenity","radius","campus","sort"];

function useSavedRooms() {
  const [saved, setSaved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem("rentfinder:saved") ?? "[]");
      if (Array.isArray(ids)) setSaved(rooms.filter(room => ids.includes(room.id)).map(room => room.id));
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

export default function Discovery() {
  const query = useSearchParams().toString();
  const p = new URLSearchParams(query);
  const page = p.get("view") === "saved" ? "saved" : "discover";
  const mobile = p.get("layout") === "map" ? "map" : "list";
  const { saved, ready, toggle } = useSavedRooms();
  const [compare, setCompare] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [filters, setFilters] = useState(false);
  const origin = destination(p);
  const listings = page === "saved" ? rooms.filter(room => saved.includes(room.id)) : searchRooms(p);

  function change(values: Record<string,string>, reset = false) {
    const next = new URLSearchParams(reset ? "" : query);
    Object.entries(values).forEach(([key,value]) => value ? next.set(key,value) : next.delete(key));
    const suffix = next.toString();
    window.history.pushState(null, "", suffix ? "?" + suffix : "/");
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    function value(key: string) { return String(form.get(key) ?? "").trim(); }
    const changes = Object.fromEntries(fields.filter(key => form.has(key)).map(key => [key,value(key)]));
    if (form.has("campus") && changes.campus !== (p.get("campus") ?? "")) changes.point = "";
    change(changes);
  }

  function toggleComparison(id: string) {
    setCompare(previous => previous.includes(id) ? previous.filter(item => item !== id) : previous.length < 3 ? [...previous,id] : previous);
  }

  return <>
    <header className="top"><div className="top-inner">
      <a className="brand" href="/"><span><House size={20} aria-hidden="true"/></span>RentFinder</a>
      <nav aria-label="Primary">
        <button aria-current={page === "discover" ? "page" : undefined} onClick={() => {change({view:""});setComparing(false);}}>Discover</button>
        <button aria-current={page === "saved" ? "page" : undefined} onClick={() => {change({view:"saved"});setComparing(false);}}><Bookmark size={17} aria-hidden="true"/> Saved{saved.length ? " (" + saved.length + ")" : ""}</button>
      </nav>
      <span className="city"><MapPin size={15} aria-hidden="true"/> Đà Nẵng, Việt Nam</span>
    </div></header>
    <main id="main" className="shell">
      <section className="intro" aria-labelledby="page-title">
        <div className="intro-line"><div><h1 id="page-title">{page === "saved" ? "Saved rooms" : "Find a room near campus"}</h1>
          <p>{page === "saved" ? "Your shortlist on this device." : "Search student rentals across Đà Nẵng."}</p></div>
          <span className="demo">Demo listings</span></div>
        {page === "discover" && <form key={query} onSubmit={applyFilters} className="search-form">
          <div className="search-row">
            <label className="searchbox"><Search size={21} aria-hidden="true"/><span className="sr-only">Neighbourhood, university or street</span><input name="q" defaultValue={p.get("q") ?? ""} placeholder="Neighbourhood, university or street"/></label>
            <button className="primary" type="submit">Search</button>
            <button type="button" className="filter-toggle" aria-expanded={filters} aria-controls="more-filters" onClick={() => setFilters(!filters)}><SlidersHorizontal size={18} aria-hidden="true"/> Filters</button>
          </div>
          <div className="campus-row"><Building2 size={17} aria-hidden="true"/><span>Distance from</span>
            {campuses.map((campus,i) => <button key={campus.name} type="button" aria-pressed={origin?.name === campus.name} onClick={() => change({campus:origin?.name === campus.name ? "" : String(i),point:""})}>{campus.name.split(" · ")[0]}</button>)}
            {p.has("point") && <button type="button" onClick={() => change({point:""})}>Clear map location</button>}
          </div>
          <div className="filters" id="more-filters" hidden={!filters}>
            <label>Minimum rent (₫)<input name="min" type="number" min="0" defaultValue={p.get("min") ?? ""}/></label>
            <label>Maximum rent (₫)<input name="max" type="number" min="0" defaultValue={p.get("max") ?? ""}/></label>
            <label>Room type<select name="type" defaultValue={p.get("type") ?? ""}><option value="">Any type</option>{types.map(type => <option key={type}>{type}</option>)}</select></label>
            <label>Amenity<select name="amenity" defaultValue={p.get("amenity") ?? ""}><option value="">Any amenity</option>{amenities.map(amenity => <option key={amenity}>{amenity}</option>)}</select></label>
            <label>Radius (km)<input name="radius" title={origin ? undefined : "Select a campus or map point first"} disabled={!origin} type="number" min="0" step="0.1" defaultValue={p.get("radius") ?? ""}/></label>
            <button className="primary" type="submit">Apply filters</button>
          </div>
        </form>}
      </section>
      <div className="results-bar">
        <div><h2 aria-live="polite">{listings.length} {listings.length === 1 ? "room" : "rooms"}{page === "saved" ? " saved" : " found"}</h2>
        {origin && page === "discover" && <small>From {origin.name}</small>}</div>
        <div className="result-actions">
          {page === "discover" && <label className="sort"><span>Sort by</span><select value={p.get("sort") ?? ""} onChange={event => change({sort:event.target.value})}>
            <option value="">Relevance</option><option value="newest">Newest checked</option><option value="price">Lowest price</option><option value="distance" disabled={!origin}>Distance</option>
          </select></label>}
          <button type="button" aria-pressed={comparing} disabled={!compare.length} onClick={() => setComparing(!comparing)}><Columns2 size={17} aria-hidden="true"/> Compare ({compare.length}/3)</button>
        </div>
      </div>
      {comparing && compare.length > 0 && <section className="comparison" aria-label="Room comparison"><table><caption>Compare selected rooms</caption><thead><tr><th scope="col">Details</th>{compare.map(id => <th scope="col" key={id}>{rooms.find(room => room.id === id)?.title}</th>)}</tr></thead>
        <tbody>{[
          ["Monthly rent", (room: typeof rooms[number]) => money(room.rent)],
          ["Additional charges", (room: typeof rooms[number]) => room.charges ?? "Unknown"],
          ["Deposit", (room: typeof rooms[number]) => money(room.deposit)],
          ["Room size", (room: typeof rooms[number]) => room.area === null ? "Unknown" : room.area + " m²"],
          ["Amenities", (room: typeof rooms[number]) => room.amenities.join(", ") || "Unknown"],
        ].map(([label, render]) => <tr key={label as string}><th scope="row">{label as string}</th>{compare.map(id => <td key={id}>{(render as (room: typeof rooms[number]) => string)(rooms.find(room => room.id === id)!)}</td>)}</tr>)}</tbody></table></section>}
      {page === "discover" && <div className="mobile-tabs" aria-label="Results view">
        <button type="button" aria-pressed={mobile === "list"} onClick={() => change({layout:""})}><List size={17} aria-hidden="true"/> List</button>
        <button type="button" aria-pressed={mobile === "map"} onClick={() => change({layout:"map"})}><MapPin size={17} aria-hidden="true"/> Map</button>
      </div>}
      <div className={`results ${page} show-${mobile}`}>
        <section className="room-list" aria-label="Room results">
          {!listings.length && <div className="empty"><strong>{page === "saved" ? (ready ? "No rooms saved yet" : "Loading saved rooms…") : "No rooms match your search"}</strong>
            {page === "discover" && <button type="button" onClick={() => change({},true)}>Clear search and filters</button>}</div>}
          {listings.map((room,index) => <article className="room" key={room.id}>
            <Link className="room-photo" href={`/room/${room.id}?${query}`} aria-label={"View " + room.title}><Image src={`/rooms/${room.photo}.jpg`} fill sizes="(max-width: 560px) 100vw, 240px" alt="" loading={index === 0 ? "eager" : "lazy"} unoptimized/></Link>
            <div className="room-body">
              <div className="room-top"><span>{room.type} · {room.area === null ? "Area unknown" : room.area + " m²"}</span><button type="button" className="save" aria-label={(saved.includes(room.id) ? "Unsave " : "Save ") + room.title} aria-pressed={saved.includes(room.id)} onClick={() => toggle(room.id)}><Bookmark size={18} aria-hidden="true"/></button></div>
              <h3><Link href={`/room/${room.id}?${query}`}>{room.title} <ArrowUpRight size={15} aria-hidden="true"/></Link></h3>
              <p className="address"><MapPin size={14} aria-hidden="true"/> {room.address}</p>
              <p className="price">{money(room.rent)} <small>{room.rent === null ? "monthly rent" : "/ month"}</small></p>
              {origin && <small>{distance(origin,room).toFixed(1)} km straight line</small>}
              <div className="room-footer"><small>Demo fixture · Checked {room.checked}</small><label><input type="checkbox" checked={compare.includes(room.id)} disabled={compare.length === 3 && !compare.includes(room.id)} onChange={() => toggleComparison(room.id)}/> Compare<span className="sr-only"> {room.title}</span></label></div>
            </div>
          </article>)}
        </section>
        {page === "discover" && <RoomMap listings={listings} query={query} pick={point => change({point,campus:""})}/>}
      </div>
    </main>
  </>;
}
