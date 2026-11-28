import indiaData from "./indiaData.json" with { type: "json" };

export interface GeoPoint {
  x: number;
  y: number;
}

export interface TraditionPin {
  id: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  x: number;
  y: number;
}

export interface IndiaIsland {
  cx: number;
  cy: number;
  r: number;
}

export interface IndiaMapGeometry {
  viewBox: string;
  mainlandPath: string;
  islands: readonly IndiaIsland[];
}

export const INDIA_VIEWBOX = { width: 360, height: 400 } as const;

const LON_MIN = 67.2;
const LON_MAX = 98.4;
const LAT_MIN = 6.2;
const LAT_MAX = 37.8;
const COS_22 = Math.cos((22 * Math.PI) / 180);

const SPAN_LON = (LON_MAX - LON_MIN) * COS_22;
const SPAN_LAT = LAT_MAX - LAT_MIN;
const PAD_X = 24;
const PAD_Y = 20;
const SCALE = Math.min(
  (INDIA_VIEWBOX.width - PAD_X * 2) / SPAN_LON,
  (INDIA_VIEWBOX.height - PAD_Y * 2) / SPAN_LAT
);
const OFFSET_X = (INDIA_VIEWBOX.width - SPAN_LON * SCALE) / 2;
const OFFSET_Y = (INDIA_VIEWBOX.height - SPAN_LAT * SCALE) / 2;

export function projectLatLon(lat: number, lon: number): GeoPoint {
  const x = OFFSET_X + (lon - LON_MIN) * COS_22 * SCALE;
  const y = OFFSET_Y + (LAT_MAX - lat) * SCALE;
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
  };
}

const ORIGIN_COORDS: readonly Omit<TraditionPin, "x" | "y">[] = [
  { id: "kuchipudi", city: "Kuchipudi", state: "Andhra Pradesh", lat: 16.25, lon: 80.92 },
  { id: "bharatanatyam", city: "Thanjavur", state: "Tamil Nadu", lat: 10.79, lon: 79.14 },
  { id: "kathak", city: "Lucknow", state: "Uttar Pradesh", lat: 26.85, lon: 80.95 },
  { id: "odissi", city: "Bhubaneswar", state: "Odisha", lat: 20.27, lon: 85.84 },
  { id: "kathakali", city: "Thrissur", state: "Kerala", lat: 10.52, lon: 76.21 },
  { id: "mohiniyattam", city: "Thiruvananthapuram", state: "Kerala", lat: 8.52, lon: 76.94 },
  { id: "manipuri", city: "Imphal", state: "Manipur", lat: 24.82, lon: 93.94 },
  { id: "sattriya", city: "Majuli", state: "Assam", lat: 26.95, lon: 94.17 },
];

export function getTraditionPins(): TraditionPin[] {
  const rawCoords = indiaData.INDIA_COORDINATES as Record<string, { x: number; y: number }>;
  return ORIGIN_COORDS.map((item) => {
    const projected = projectLatLon(item.lat, item.lon);
    const calibrated = rawCoords[item.id];
    return {
      ...item,
      x: calibrated ? calibrated.x : projected.x,
      y: calibrated ? calibrated.y : projected.y,
    };
  });
}

export function getIndiaMapGeometry(): IndiaMapGeometry {
  return {
    viewBox: `0 0 ${INDIA_VIEWBOX.width} ${INDIA_VIEWBOX.height}`,
    mainlandPath: indiaData.INDIA_MAINLAND_PATH,
    islands: indiaData.INDIA_ISLANDS,
  };
}
