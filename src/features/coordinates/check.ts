export function checkCoordinates(value: string, latitudeFirst = false) {
  const parts = value.trim().split(/\s*[,，]\s*|\s+/);
  if (parts.length !== 2 || !parts.every(n => /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(n) && Number.isFinite(+n))) {
    return { state: 'invalid' } as const;
  }
  const [lon, lat] = (latitudeFirst ? [...parts].reverse() : parts).map(Number);
  const fits = (x: number, y: number) => Math.abs(x) <= 180 && Math.abs(y) <= 90;
  const current = fits(lon, lat);
  const alternate = fits(lat, lon);
  const state = current ? (alternate ? 'ambiguous' : 'valid') : (alternate ? 'swap' : 'outside');
  return { state, lon, lat, parts, current, alternate } as const;
}
