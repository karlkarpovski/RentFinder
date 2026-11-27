export type ParseResult = { value: number | null; confidence: "explicit" | "ambiguous" | "missing" };

function numberInVietnamese(raw: string) {
  if (/^\d{1,3}(\.\d{3})+$/.test(raw)) return Number(raw.replaceAll(".", ""));
  if (/^\d+([.,]\d+)?$/.test(raw)) return Number(raw.replace(",", "."));
  return NaN;
}

export function parseRent(original: string | null): ParseResult {
  if (!original?.trim()) return { value: null, confidence: "missing" };
  const input = original.trim().toLowerCase().replace(/\s+/g, " ");
  const match = /^(\d[\d.,]*)\s*(triệu|tr|k|nghìn|ngàn|vnd|vnđ|đ|₫)?\s*(?:\/\s*(?:tháng|thang)|mỗi tháng)?$/.exec(input);
  if (!match) return { value: null, confidence: "ambiguous" };
  const scale = /^(triệu|tr)$/.test(match[2]) ? 1_000_000 : /^(k|nghìn|ngàn)$/.test(match[2]) ? 1000 : 1;
  const value = numberInVietnamese(match[1]) * scale;
  if (!Number.isSafeInteger(value) || value <= 0 || value > 2_147_483_647 || (scale === 1 && value < 1000)) {
    return { value: null, confidence: "ambiguous" };
  }
  return { value, confidence: "explicit" };
}

export function parseArea(original: string | null): ParseResult {
  if (!original?.trim()) return { value: null, confidence: "missing" };
  const match = /^(\d+(?:[.,]\d{1,2})?)\s*(?:m²|m2|m\^2)$/i.exec(original.trim());
  const value = match ? Number(match[1].replace(",", ".")) : 0;
  return value > 0 ? { value, confidence: "explicit" } : { value: null, confidence: "ambiguous" };
}

export function plainText(value: string) {
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
}

export function freshness(lastSeen: Date, now: Date, staleAfterDays: number, availability: "UNKNOWN" | "AVAILABLE" | "UNAVAILABLE" | "STALE") {
  return availability !== "UNAVAILABLE" && now.getTime() - lastSeen.getTime() >= staleAfterDays * 86_400_000
    ? "STALE" : availability;
}

type DuplicateFields = {
  canonicalUrl: string; normalizedTitle: string; normalizedDistrict: string | null;
  monthlyRent: number | null; area: number | null; roomType: string | null;
};

export function duplicateMatch(a: DuplicateFields, b: DuplicateFields) {
  if (a.canonicalUrl === b.canonicalUrl) return { confidence: 1, reason: "Canonical URL" };
  if (a.normalizedTitle === b.normalizedTitle && a.normalizedDistrict && a.normalizedDistrict === b.normalizedDistrict
    && a.monthlyRent !== null && a.monthlyRent === b.monthlyRent && a.area !== null && a.area === b.area
    && a.roomType && a.roomType === b.roomType) {
    return { confidence: 0.75, reason: "Title, district, rent, area and room type" };
  }
  return null;
}
