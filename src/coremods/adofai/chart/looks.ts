import type { AdoLevel, FloorLook, TapNote } from "./types.ts";

const STYLE_NAIL: Record<string, 1 | 2 | 3> = {
  Minimal: 1,
  Standard: 1,
  Basic: 2,
  Neon: 2,
  NeonLight: 2,
  Gems: 3
};

function resolveTile(ref: unknown, thisFloor: number, lastFloor: number): number {
  if (!Array.isArray(ref) || ref.length < 2) return thisFloor;
  const off = Number(ref[0]) || 0;
  const kind = ref[1] || "ThisTile";
  if (kind === "Start") return off;
  if (kind === "End") return lastFloor + off;
  return thisFloor + off;
}

export function buildFloorLooks(data: AdoLevel, tileCount: number): FloorLook {
  const last = Math.max(0, tileCount - 1);
  const styles = Array(tileCount).fill((data.settings && data.settings.trackStyle) || "Standard") as string[];
  const twirl = Array(tileCount).fill(false) as boolean[];
  for (const action of data.actions || []) {
    if (!action || action.active === false) continue;
    const floor = (action.floor as number) | 0;
    if (action.eventType === "Twirl") {
      if (floor >= 0 && floor < tileCount) twirl[floor] = true;
    } else if (action.eventType === "ColorTrack" && action.trackStyle) {
      const onlyThis = action.justThisTile === true || action.justThisTile === "Enabled";
      if (onlyThis) {
        if (floor >= 0 && floor < tileCount) styles[floor] = action.trackStyle;
      } else {
        for (let i = Math.max(0, floor); i < tileCount; i++) styles[i] = action.trackStyle;
      }
    } else if (action.eventType === "RecolorTrack" && action.trackStyle) {
      let startTile = resolveTile(action.startTile, floor, last);
      let endTile = resolveTile(action.endTile, floor, last);
      if (startTile > endTile) {
        const swap = startTile;
        startTile = endTile;
        endTile = swap;
      }
      const gap = Math.max(0, (action.gapLength as number) | 0);
      for (let i = Math.max(0, startTile); i <= Math.min(last, endTile); i++) {
        if (gap && ((i - startTile) % (gap + 1)) !== 0) continue;
        styles[i] = action.trackStyle;
      }
    }
  }
  return { styles, twirl };
}

export function nailTypeFor(style: string, twirl: boolean, hold: false): 1 | 2 | 3;
export function nailTypeFor(style: string, twirl: boolean, hold: boolean): 1 | 2 | 3 | 4;
export function nailTypeFor(style: string, twirl: boolean, hold: boolean): 1 | 2 | 3 | 4 {
  if (hold) return 4;
  const type = STYLE_NAIL[style] || 1;
  return twirl ? (type === 1 ? 2 : 3) : type;
}

export function makeTapNote(time: number, floor: number, looks: FloorLook, mid: boolean): TapNote {
  const style = looks.styles[floor] || "Standard";
  const twirl = !!looks.twirl[floor];
  return {
    t: time,
    kind: "tap",
    floor,
    mid: !!mid,
    twirl,
    style,
    type: nailTypeFor(style, twirl, false)
  };
}
