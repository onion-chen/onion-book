export type ProjectionKind = 'gk3' | 'gk6' | 'utm';

export interface ZoneInfo {
  zone: number;
  centralMeridian: number;
}

export interface ProjectedPoint extends ZoneInfo {
  north: number;
  east: number;
}

export interface GeoPoint {
  lon: number;
  lat: number;
}

export interface BatchRow extends ProjectedPoint {
  line: number;
  lon: number;
  lat: number;
}

export interface BatchError {
  line: number;
  message: string;
}

const A = 6378137;
const F = 1 / 298.257223563;
const E2 = F * (2 - F);
const EP2 = E2 / (1 - E2);
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export function normalizeLon(lon: number): number {
  return ((lon + 180) % 360 + 360) % 360 - 180;
}

export function zoneInfo(lon: number, kind: ProjectionKind): ZoneInfo {
  const value = normalizeLon(lon);
  if (kind === 'utm') {
    const zone = Math.min(60, Math.max(1, Math.floor((value + 180) / 6) + 1));
    return { zone, centralMeridian: -180 + (zone - 1) * 6 + 3 };
  }
  const east = (value + 360) % 360;
  if (kind === 'gk6') {
    const zone = Math.min(60, Math.max(1, Math.floor(east / 6) + 1));
    return { zone, centralMeridian: normalizeLon(6 * zone - 3) };
  }
  const zone = Math.min(120, Math.max(1, Math.floor((east + 1.5) / 3)));
  return { zone, centralMeridian: normalizeLon(3 * zone) };
}

function meridianArc(phi: number): number {
  return A * (
    (1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256) * phi
    - (3 * E2 / 8 + 3 * E2 ** 2 / 32 + 45 * E2 ** 3 / 1024) * Math.sin(2 * phi)
    + (15 * E2 ** 2 / 256 + 45 * E2 ** 3 / 1024) * Math.sin(4 * phi)
    - (35 * E2 ** 3 / 3072) * Math.sin(6 * phi)
  );
}

export function project(lon: number, lat: number, kind: ProjectionKind): ProjectedPoint {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) throw new Error('经纬度必须是数字');
  if (lat <= -90 || lat >= 90) throw new Error('纬度需在 -90° 到 90° 之间');
  if (kind === 'utm' && (lat < -80 || lat > 84)) throw new Error('UTM 适用纬度范围为 -80° 到 84°');
  const { zone, centralMeridian } = zoneInfo(lon, kind);
  const k0 = kind === 'utm' ? 0.9996 : 1;
  const phi = lat * RAD;
  const dLam = normalizeLon(lon - centralMeridian) * RAD;
  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const tanPhi = Math.tan(phi);
  const n = A / Math.sqrt(1 - E2 * sinPhi ** 2);
  const t = tanPhi ** 2;
  const c = EP2 * cosPhi ** 2;
  const a = cosPhi * dLam;
  const m = meridianArc(phi);
  const north = k0 * (
    m + n * tanPhi * (
      a ** 2 / 2
      + (5 - t + 9 * c + 4 * c ** 2) * a ** 4 / 24
      + (61 - 58 * t + t ** 2 + 600 * c - 330 * EP2) * a ** 6 / 720
    )
  );
  const east = k0 * n * (
    a
    + (1 - t + c) * a ** 3 / 6
    + (5 - 18 * t + t ** 2 + 72 * c - 58 * EP2) * a ** 5 / 120
  ) + 500000;
  return { zone, centralMeridian, north, east };
}

export function unproject(north: number, east: number, kind: ProjectionKind, zone: number): GeoPoint {
  if (!Number.isFinite(north) || !Number.isFinite(east)) throw new Error('坐标必须是数字');
  if (!Number.isInteger(zone) || zone < 1 || zone > (kind === 'gk3' ? 120 : 60)) {
    throw new Error('带号超出范围');
  }
  const centralMeridian = kind === 'utm'
    ? -180 + (zone - 1) * 6 + 3
    : normalizeLon(kind === 'gk6' ? 6 * zone - 3 : 3 * zone);
  const k0 = kind === 'utm' ? 0.9996 : 1;
  const easting = east >= 1000000 && Math.floor(east / 1000000) === zone ? east - zone * 1000000 : east;
  const m = north / k0;
  const mu = m / (A * (1 - E2 / 4 - 3 * E2 ** 2 / 64 - 5 * E2 ** 3 / 256));
  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
  const phi1 = mu
    + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu)
    + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu)
    + (151 * e1 ** 3 / 96) * Math.sin(6 * mu)
    + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
  const c1 = EP2 * Math.cos(phi1) ** 2;
  const t1 = Math.tan(phi1) ** 2;
  const n1 = A / Math.sqrt(1 - E2 * Math.sin(phi1) ** 2);
  const r1 = A * (1 - E2) / (1 - E2 * Math.sin(phi1) ** 2) ** 1.5;
  const d = (easting - 500000) / (n1 * k0);
  const lat = phi1 - (n1 * Math.tan(phi1) / r1) * (
    d ** 2 / 2
    - (5 + 3 * t1 + 10 * c1 - 4 * c1 ** 2 - 9 * EP2) * d ** 4 / 24
    + (61 + 90 * t1 + 298 * c1 + 45 * t1 ** 2 - 252 * EP2 - 3 * c1 ** 2) * d ** 6 / 720
  );
  const lon = centralMeridian + (
    d
    - (1 + 2 * t1 + c1) * d ** 3 / 6
    + (5 - 2 * c1 + 28 * t1 - 3 * c1 ** 2 + 8 * EP2 + 24 * t1 ** 2) * d ** 5 / 120
  ) / Math.cos(phi1) * DEG;
  return { lon: normalizeLon(lon), lat: lat * DEG };
}

export function parseAngle(text: string): number | null {
  const input = text.trim();
  if (!input) return null;
  const dir = /^[NSEW]/i.test(input) ? input[0].toUpperCase() : /[NSEW]$/i.test(input) ? input.at(-1)!.toUpperCase() : '';
  const numbers = input.match(/-?\d+(?:\.\d+)?/g);
  if (!numbers || numbers.length === 0 || numbers.length > 3) return null;
  const [deg, min = 0, sec = 0] = numbers.map(Number);
  if (![deg, min, sec].every(Number.isFinite)) return null;
  if (Math.abs(min) >= 60 || Math.abs(sec) >= 60) return null;
  let value = Math.abs(deg) + Math.abs(min) / 60 + Math.abs(sec) / 3600;
  if (deg < 0) value = -value;
  if (dir === 'S' || dir === 'W') value = -Math.abs(value);
  if (dir === 'N' || dir === 'E') value = Math.abs(value);
  return Number.isFinite(value) ? value : null;
}

export function formatDms(value: number, kind: 'lat' | 'lon'): string {
  const dir = kind === 'lat' ? (value < 0 ? 'S' : 'N') : (value < 0 ? 'W' : 'E');
  const total = Math.round(Math.abs(value) * 3600);
  const deg = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return `${deg}°${String(min).padStart(2, '0')}′${String(sec).padStart(2, '0')}″${dir}`;
}

export function batchConvert(text: string, kind: ProjectionKind): { rows: BatchRow[]; errors: BatchError[] } {
  const rows: BatchRow[] = [];
  const errors: BatchError[] = [];
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    const value = raw.trim();
    if (!value || value.startsWith('#')) return;
    if (/经度|lon|latitude/i.test(value) && !/\d/.test(value)) return;
    const parts = value.split(/[,;\s]+/);
    if (parts.length < 2) {
      errors.push({ line, message: '每行需要经度与纬度两个值' });
      return;
    }
    const lon = parseAngle(parts[0]);
    const lat = parseAngle(parts[1]);
    if (lon === null || lat === null) {
      errors.push({ line, message: '经纬度无法解析' });
      return;
    }
    try {
      const point = project(lon, lat, kind);
      rows.push({ line, lon, lat, ...point });
    } catch (error) {
      errors.push({ line, message: (error as Error).message });
    }
  });
  return { rows, errors };
}
