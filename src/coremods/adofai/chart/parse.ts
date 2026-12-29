import type { AdoLevel } from "./types.ts";

const PATH_MAP: Record<string, number> = {
  R: 0, p: 15, J: 30, E: 45, T: 60, o: 75, U: 90, q: 105,
  G: 120, Q: 135, H: 150, W: 165, L: 180, x: 195, N: 210, Z: 225,
  F: 240, V: 255, D: 270, Y: 285, B: 300, C: 315, M: 330, A: 345,
  "!": 999
};

const REL_MAP: Record<string, number> = {
  5: 72, 6: -72, 7: 52, 8: -52, 9: -30, h: 120, j: -120, t: 60, y: 300
};

export function parseAdoFai(text: string): AdoLevel {
  let src = String(text || "");
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  src = src.replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(src) as AdoLevel;
}

export function anglesOf(data: AdoLevel): number[] {
  if (Array.isArray(data.angleData) && data.angleData.length) {
    return data.angleData.map(Number);
  }
  const path = String(data.pathData || "");
  const out: number[] = [];
  let prev = 0;
  for (const ch of path) {
    if (Object.prototype.hasOwnProperty.call(PATH_MAP, ch)) prev = PATH_MAP[ch];
    else if (Object.prototype.hasOwnProperty.call(REL_MAP, ch)) prev += REL_MAP[ch];
    out.push(prev);
  }
  return out;
}

export function stripTags(value: string): string {
  return String(value).replace(/<[^>]+>/g, "").trim();
}
