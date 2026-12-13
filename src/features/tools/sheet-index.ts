export interface Bounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface SheetScale {
  code: 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  label: string;
  lonStep: number;
  latStep: number;
}

export interface SubSheet {
  code: string;
  scale: string;
  bounds: Bounds;
}

export interface SheetResult {
  million: {
    code: string;
    bounds: Bounds;
  };
  sheets: SubSheet[];
}

const ROWS = 'ABCDEFGHIJKLMNOPQRSTUV';

export const SHEET_SCALES: SheetScale[] = [
  { code: 'B', label: '1:50 万', lonStep: 3, latStep: 2 },
  { code: 'C', label: '1:25 万', lonStep: 1.5, latStep: 1 },
  { code: 'D', label: '1:10 万', lonStep: 0.5, latStep: 1 / 3 },
  { code: 'E', label: '1:5 万', lonStep: 0.25, latStep: 1 / 6 },
  { code: 'F', label: '1:2.5 万', lonStep: 0.125, latStep: 1 / 12 },
  { code: 'G', label: '1:1 万', lonStep: 1 / 16, latStep: 1 / 24 },
];

function pad(value: number, length: number): string {
  return String(value).padStart(length, '0');
}

export function sheetIndex(lon: number, lat: number): SheetResult {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) throw new Error('经纬度必须是数字');
  if (lon < -180 || lon >= 180) throw new Error('经度需在 -180° 到 180° 之间');
  if (lat < -88 || lat > 88) throw new Error('纬度需在 -88° 到 88° 之间');
  const column = Math.floor((lon + 180) / 6) + 1;
  const rowIndex = Math.floor(lat / 4);
  const row = ROWS[Math.min(21, Math.max(0, rowIndex))];
  const millionCode = row + pad(column, 2);
  const west = -180 + (column - 1) * 6;
  const south = rowIndex * 4;
  const millionBounds: Bounds = { west, south, east: west + 6, north: south + 4 };
  const sheets = SHEET_SCALES.map((scale) => {
    const subRow = Math.min(
      Math.round(4 / scale.latStep),
      Math.floor((millionBounds.north - lat) / scale.latStep + 1e-10) + 1,
    );
    const subCol = Math.min(
      Math.round(6 / scale.lonStep),
      Math.floor((lon - west) / scale.lonStep + 1e-10) + 1,
    );
    const sheetWest = west + (subCol - 1) * scale.lonStep;
    const sheetNorth = millionBounds.north - (subRow - 1) * scale.latStep;
    return {
      code: `${millionCode}${scale.code}${pad(subRow, 3)}${pad(subCol, 3)}`,
      scale: scale.label,
      bounds: {
        west: sheetWest,
        east: sheetWest + scale.lonStep,
        south: sheetNorth - scale.latStep,
        north: sheetNorth,
      },
    };
  });
  return { million: { code: millionCode, bounds: millionBounds }, sheets };
}

export function parseSheetCode(input: string): { code: string; scale: string | null; bounds: Bounds } {
  const text = input.trim().toUpperCase().replace(/\s+/g, '');
  const match = /^([A-V])(\d{2})(?:([BCDEFG])(\d{3})(\d{3}))?$/.exec(text);
  if (!match) throw new Error('图幅号格式应为 J50 或 J50E001010');
  const [, row, colText, scaleCode, subRowText, subColText] = match;
  const column = Number(colText);
  if (column < 1 || column > 60) throw new Error('1:100 万列号需在 01 到 60 之间');
  const west = -180 + (column - 1) * 6;
  const south = ROWS.indexOf(row) * 4;
  const millionCode = row + pad(column, 2);
  if (!scaleCode) {
    return { code: millionCode, scale: null, bounds: { west, south, east: west + 6, north: south + 4 } };
  }
  const scale = SHEET_SCALES.find((item) => item.code === scaleCode);
  if (!scale) throw new Error('比例尺代码需为 B、C、D、E、F 或 G');
  const rows = Math.round(4 / scale.latStep);
  const cols = Math.round(6 / scale.lonStep);
  const subRow = Number(subRowText);
  const subCol = Number(subColText);
  if (subRow < 1 || subRow > rows || subCol < 1 || subCol > cols) {
    throw new Error(`${scale.label} 图幅的行列号超出 1–${rows} / 1–${cols}`);
  }
  const sheetWest = west + (subCol - 1) * scale.lonStep;
  const sheetNorth = south + 4 - (subRow - 1) * scale.latStep;
  return {
    code: `${millionCode}${scale.code}${pad(subRow, 3)}${pad(subCol, 3)}`,
    scale: scale.label,
    bounds: {
      west: sheetWest,
      east: sheetWest + scale.lonStep,
      south: sheetNorth - scale.latStep,
      north: sheetNorth,
    },
  };
}
