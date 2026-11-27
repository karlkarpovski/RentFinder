"use client";

import { useEffect, useRef } from "react";
import { circleMarker, divIcon, layerGroup, map, marker, tileLayer, type Map } from "leaflet";
import "leaflet/dist/leaflet.css";
import { cityCenter, coverage, inCoverage } from "../lib/locations";
import type { Coordinates } from "../lib/listings";
import type { TileProvider } from "../lib/maps";

type Pin = Coordinates & { id: string; label: string; caption: string; href: string };

export default function LeafletMap({ provider, pins, origin, pick, label }: {
  provider: TileProvider; pins: Pin[]; origin: Coordinates | undefined;
  pick: (value: string) => void; label: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const currentPick = useRef(pick);
  useEffect(() => { currentPick.current = pick; }, [pick]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const instance = map(element, {
      minZoom: 11, maxZoom: 19, maxBounds: [[coverage.south, coverage.west], [coverage.north, coverage.east]],
      attributionControl: false, scrollWheelZoom: false, zoomAnimation: false,
    }).setView(cityCenter, 13);
    mapRef.current = instance;
    tileLayer(provider.url, { maxNativeZoom: 19, updateWhenIdle: true, referrerPolicy: "strict-origin-when-cross-origin" }).addTo(instance);
    instance.on("click", ({ latlng }) => {
      if (inCoverage(latlng.lat, latlng.lng)) currentPick.current(latlng.lat.toFixed(5) + "," + latlng.lng.toFixed(5));
    });
    const resize = new ResizeObserver(() => instance.invalidateSize({ pan: false }));
    resize.observe(element);
    return () => { resize.disconnect(); instance.remove(); mapRef.current = null; };
  }, [provider.url]);

  useEffect(() => {
    const instance = mapRef.current;
    if (!instance) return;
    const layer = layerGroup().addTo(instance);
    for (const pin of pins) {
      const caption = document.createElement("span");
      caption.textContent = pin.caption;
      const link = document.createElement("a");
      link.href = pin.href;
      link.textContent = pin.label;
      marker(pin, { title: pin.label, alt: pin.label, icon: divIcon({ className: "leaflet-room-pin", html: caption, iconSize: [68, 28], iconAnchor: [34, 14] }) })
        .bindPopup(link).addTo(layer);
    }
    if (origin) circleMarker(origin, { radius: 8, color: "#fff", fillColor: "#174c81", fillOpacity: 1, weight: 3, interactive: false }).addTo(layer);
    return () => { layer.remove(); };
  }, [pins, origin, provider.url]);

  useEffect(() => {
    if (origin) mapRef.current?.panTo(origin, { animate: false });
  }, [origin?.lat, origin?.lng]);

  return <div className="interactive-map-wrap">
    <div ref={container} className="interactive-map" role="region" aria-label={label}/>
    <a className="attribution" href={provider.attributionUrl} target="_blank" rel="noreferrer">{provider.name}</a>
  </div>;
}
