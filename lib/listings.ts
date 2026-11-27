import { localeFrom, translator, type Locale } from "./i18n.ts";
import { inCoverage, locations } from "./locations.ts";

export const types = ["Private room", "Studio", "Shared room"] as const;
export const amenities = ["Wi-Fi", "Air conditioning", "Kitchen", "Laundry"] as const;
export const campuses = [
  { name: "UEd · University of Da Nang", district: "Liên Chiểu", lat: 16.0664, lng: 108.1554 },
  { name: "DUT · University of Da Nang", district: "Liên Chiểu", lat: 16.0754, lng: 108.1537 },
  { name: "Duy Tân University", district: "Thanh Khê", lat: 16.0629, lng: 108.2030 },
] as const;

type FixtureRoom = {
  id: string; title: string; address: string; district: string; campus: number;
  rent: number | null; area: number | null; type: typeof types[number];
  amenities: (typeof amenities[number])[]; lat: number; lng: number; photo: number;
  deposit: number | null; charges: string | null; checked: string; description: string;
};

export const rooms: FixtureRoom[] = [
  { id:"me-suot", title:"Bright room near UEd", address:"Mẹ Suốt, Hòa Khánh Nam", district:"Liên Chiểu", campus:0, rent:2800000, area:22, type:"Private room", amenities:["Wi-Fi","Air conditioning"], lat:16.0638,lng:108.1571,photo:0,deposit:2800000,charges:null,checked:"2026-11-26",description:"A furnished room with a desk and a window, near the University of Education campus." },
  { id:"nguyen-luong-bang", title:"Studio on Nguyễn Lương Bằng", address:"Nguyễn Lương Bằng, Hòa Khánh Bắc", district:"Liên Chiểu", campus:1, rent:3600000, area:28, type:"Studio", amenities:["Kitchen","Air conditioning"],lat:16.0766,lng:108.1504,photo:1,deposit:null,charges:"Electricity billed separately. Rate unknown.",checked:"2026-11-25",description:"A compact studio with a private kitchenette and space for a study table." },
  { id:"ton-duc-thang", title:"Shared room near campus", address:"Tôn Đức Thắng, Hòa Khánh Nam", district:"Liên Chiểu",campus:0,rent:1700000,area:24,type:"Shared room",amenities:["Wi-Fi","Laundry"],lat:16.0692,lng:108.1618,photo:3,deposit:850000,charges:null,checked:"2026-11-24",description:"A bed in a shared room with access to a washing machine." },
  { id:"ha-huy-tap",title:"Private room off Hà Huy Tập",address:"Hà Huy Tập, Thanh Khê",district:"Thanh Khê",campus:2,rent:3100000,area:25,type:"Private room",amenities:["Wi-Fi","Kitchen"],lat:16.0642,lng:108.1842,photo:2,deposit:null,charges:null,checked:"2026-11-23",description:"A private room off Hà Huy Tập with access to a shared kitchen." },
];

export type Coordinates = { lat: number; lng: number };
export type Room = Omit<FixtureRoom, "address" | "district" | "campus" | "type" | "amenities" | "lat" | "lng" | "photo" | "checked" | "description"> & {
  address: string | null; district: string | null; campus: number | null; type: string | null; amenities: string[];
  coordinates: Coordinates | null; image: string | null; description: string | null;
  sourceName: string; demo: boolean; sourceUrl: string;
  precision: string; availability: string; confidence: string;
  published: string | null; discovered: string; checked: string; seen: string;
};

export const demoCatalog: Room[] = rooms.map(({ lat, lng, photo, ...room }) => ({
  ...room,
  coordinates: { lat, lng },
  image: "/rooms/" + photo + ".jpg",
  sourceName: "RentFinder demo fixtures",
  demo: true,
  sourceUrl: "/sample-source/" + room.id,
  precision: "Approximate",
  availability: "Unknown",
  confidence: "Sample data",
  published: null,
  discovered: room.checked,
  seen: room.checked,
}));

export const normalize = (value: string) => value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").trim();
export const money = (amount: number | null, locale: Locale = "en") =>
  amount === null ? translator(locale)("Unknown") : new Intl.NumberFormat(locale === "en" ? "vi" : locale).format(amount) + " ₫";

export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat-a.lat)*rad/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lng-a.lng)*rad/2)**2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function destination(p: URLSearchParams) {
  const point = p.get("point")?.split(",").map(Number);
  if (point?.length === 2 && inCoverage(point[0], point[1])) {
    return { lat: point[0], lng: point[1], name: "Selected map location" };
  }
  const location = locations.find(place => place.id === p.get("location"));
  if (location) return location;
  const campus = p.get("campus");
  return campus !== null && /^[0-2]$/.test(campus) ? campuses[Number(campus)] : undefined;
}

export function searchRooms(p: URLSearchParams, catalog: Room[] = demoCatalog) {
  const t = translator(localeFrom(p.get("lang")));
  const terms = normalize(p.get("q") ?? "").split(/\s+/).filter(Boolean);
  const min = numericFilter(p, "min");
  const max = numericFilter(p, "max");
  const radius = numericFilter(p, "radius");
  const origin = destination(p);
  const result = catalog.filter(room => {
    const campusName = room.campus === null ? null : campuses[room.campus]?.name;
    const places = [room.title, room.address, room.district, campusName, "Đà Nẵng", "Vietnam"].filter((place): place is string => Boolean(place));
    const haystack = normalize([...places, ...places.map(place => t(place))].join(" "));
    return terms.every(term => haystack.includes(term))
      && (min === null || (room.rent !== null && room.rent >= min))
      && (max === null || (room.rent !== null && room.rent <= max))
      && (!p.get("type") || room.type === p.get("type"))
      && (!p.get("amenity") || room.amenities.some(amenity => amenity === p.get("amenity")))
      && (!origin || radius === null || (room.coordinates !== null && distance(origin, room.coordinates) <= radius));
  });
  switch (p.get("sort")) {
    case "price": return result.sort((a,b) => (a.rent ?? Infinity) - (b.rent ?? Infinity));
    case "newest": return result.sort((a,b) => (b.published ?? b.checked).localeCompare(a.published ?? a.checked));
    case "distance": return origin ? result.sort((a,b) => {
      const left = a.coordinates ? distance(origin, a.coordinates) : Infinity;
      const right = b.coordinates ? distance(origin, b.coordinates) : Infinity;
      return left === right ? 0 : left - right;
    }) : result;
    default: return result;
  }
}

function numericFilter(p: URLSearchParams, key: string) {
  const value = p.get(key);
  return value && /^\d+(\.\d+)?$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null;
}
