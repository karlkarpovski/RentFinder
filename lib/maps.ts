export type TileProvider = { url: string; name: string; attributionUrl: string };

export function tileProvider(): TileProvider {
  const url = process.env.MAP_TILE_URL;
  const name = process.env.MAP_TILE_ATTRIBUTION;
  const attributionUrl = process.env.MAP_TILE_ATTRIBUTION_URL;
  if (url && name && attributionUrl) {
    if (!url.startsWith("https://") || !attributionUrl.startsWith("https://") || !["{z}", "{x}", "{y}"].every(key => url.includes(key))) {
      throw new Error("Invalid map tile provider configuration");
    }
    return { url, name, attributionUrl };
  }
  return {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    name: "© OpenStreetMap contributors",
    attributionUrl: "https://www.openstreetmap.org/copyright",
  };
}
