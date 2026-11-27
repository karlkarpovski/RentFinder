export const coverage = { south: 16.025, north: 16.13, west: 108.13, east: 108.27 };
export const cityCenter = { lat: 16.067, lng: 108.19 };

export const locations = [
  { id: "me-suot", name: "Mẹ Suốt, Hòa Khánh Nam", lat: 16.0638, lng: 108.1571 },
  { id: "nguyen-luong-bang", name: "Nguyễn Lương Bằng, Hòa Khánh Bắc", lat: 16.0766, lng: 108.1504 },
  { id: "ton-duc-thang", name: "Tôn Đức Thắng, Liên Chiểu", lat: 16.0692, lng: 108.1618 },
  { id: "ha-huy-tap", name: "Hà Huy Tập, Thanh Khê", lat: 16.0642, lng: 108.1842 },
  { id: "lien-chieu", name: "Liên Chiểu", lat: 16.073, lng: 108.151 },
  { id: "thanh-khe", name: "Thanh Khê", lat: 16.065, lng: 108.193 },
] as const;

export function inCoverage(lat: number, lng: number) {
  return lat >= coverage.south && lat <= coverage.north && lng >= coverage.west && lng <= coverage.east;
}
