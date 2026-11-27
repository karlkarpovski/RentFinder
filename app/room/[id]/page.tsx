import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { destination, distance, money, rooms } from "../../../lib/listings";
import Report from "./report";

export function generateStaticParams() { return rooms.map(({id}) => ({id})); }

export default async function RoomPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string,string|string[]|undefined>>;
}) {
  const { id } = await params;
  const listing = rooms.find(item => item.id === id);
  if (!listing) notFound();
  const query = new URLSearchParams();
  for (const [key,value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key,value);
  }
  const origin = destination(query);
  const data = [
    ["Monthly rent", money(listing.rent)],
    ["Deposit", money(listing.deposit)],
    ["Room size", listing.area === null ? "Unknown" : listing.area + " m²"],
    ["Additional charges", listing.charges ?? "Unknown"],
    ["Amenities", listing.amenities.join(", ") || "Unknown"],
    ["Availability", "Unknown"],
    ["Address precision", "Approximate"],
    ["Original publication", "Unknown"],
    ["First discovered", listing.checked],
    ["Last checked", listing.checked],
    ["Last seen", listing.checked],
    ["Source", "RentFinder demo fixtures"],
    ["Extraction confidence", "Sample data"],
  ];
  return <main id="main" className="shell detail">
    <Link className="back" href={query.size ? "/?" + query : "/"}><ArrowLeft size={18} aria-hidden="true"/> Back to rooms</Link>
    <h1>{listing.title}</h1>
    <p className="address"><MapPin size={17} aria-hidden="true"/> {listing.address}, {listing.district}</p>
    {origin && <p>{distance(origin,listing).toFixed(1)} km straight line from {origin.name}</p>}
    <div className="detail-grid">
      <figure><div className="detail-photo"><Image src={`/rooms/${listing.photo}.jpg`} sizes="(max-width: 760px) 100vw, 55vw" fill alt="Illustrative interior for this sample listing" unoptimized/></div><figcaption>Illustrative photo · Demo listing</figcaption></figure>
      <section className="detail-card"><h2>Room details</h2><p>{listing.description}</p>
        <dl>{data.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <Link className="primary" href={`/sample-source/${listing.id}`} target="_blank" rel="noopener">Open demo source <ArrowUpRight size={16} aria-hidden="true"/></Link>
        <Report id={listing.id}/>
      </section>
    </div>
  </main>;
}
