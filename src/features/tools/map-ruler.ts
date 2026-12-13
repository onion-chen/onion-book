export function scaleFromDistance(mapCm: number, groundM: number): number {
  if (!(mapCm > 0) || !(groundM > 0)) throw new Error('图上距离与实地距离需大于 0');
  return groundM * 100 / mapCm;
}

export function groundFromMap(mapCm: number, scale: number): number {
  if (!(mapCm > 0) || !(scale > 0)) throw new Error('图上距离与比例尺需大于 0');
  return mapCm * scale / 100;
}

export function mapFromGround(groundM: number, scale: number): number {
  if (!(groundM > 0) || !(scale > 0)) throw new Error('实地距离与比例尺需大于 0');
  return groundM * 100 / scale;
}

export function areaFromMap(mapCm2: number, scale: number): number {
  if (!(mapCm2 > 0) || !(scale > 0)) throw new Error('图面积与比例尺需大于 0');
  return mapCm2 * (scale / 100) ** 2;
}

export function mapAreaFromGround(groundM2: number, scale: number): number {
  if (!(groundM2 > 0) || !(scale > 0)) throw new Error('实地面积与比例尺需大于 0');
  return groundM2 / (scale / 100) ** 2;
}

export function gsdToScale(gsdMeters: number): number {
  if (!(gsdMeters > 0)) throw new Error('影像分辨率需大于 0');
  return gsdMeters * 10000;
}

export function naturalScale(gsdMeters: number, dpi = 96): number {
  if (!(gsdMeters > 0) || !(dpi > 0)) throw new Error('影像分辨率与屏幕 dpi 需大于 0');
  return gsdMeters * dpi / 0.0254;
}

export function formatScale(denominator: number): string {
  if (!Number.isFinite(denominator) || denominator <= 0) return '—';
  return '1:' + Math.round(denominator).toLocaleString('en-US');
}

export function formatNumber(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return '—';
  return Number(value.toFixed(digits)).toLocaleString('en-US');
}
