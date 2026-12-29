import { buildFloorLooks, makeTapNote } from "./looks.ts";
import { anglesOf, stripTags } from "./parse.ts";
import type { AdoAction, AdoLevel, ChartNote, ChartTimeline, FloorState } from "./types.ts";

const ADO_PI = 3.1415927410125732;
const ADO_TAU = 6.2831854820251465;
const ADO_FIRST_ENTRY = 4.71238899230957;

function adoMod(x: number, m: number): number {
  return (x % m + m) % m;
}

function adoAngleMoved(entry: number, exit: number, cw: boolean): number {
  return adoMod((exit - entry) * (cw ? 1 : -1), ADO_TAU);
}

function adoTimeBetween(entry: number, exit: number, speed: number, bpm: number, cw: boolean): number {
  return adoAngleMoved(entry, exit, cw) / ADO_PI * (60 / bpm / speed);
}

function adoPlanetShift(planets: number): number {
  return 3.1415926 * (planets - 2) / planets;
}

function adoPlanetCount(value: unknown): number {
  const text = String(value == null ? "" : value);
  if (text === "3" || /three/i.test(text)) return 3;
  return 2;
}

function adoFloorSpeed(bpm: number, incoming: number, angleDegrees: number, changes: AdoAction[]): { speed: number; next: number } {
  if (!changes.length) return { speed: incoming, next: incoming };
  const groups = new Map<number, AdoAction[]>();
  for (const change of changes) {
    const key = Number(change.angleOffset) || 0;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(change);
  }
  const offsets = Array.from(groups.keys()).sort((a, b) => a - b);
  let next = incoming;
  let total = offsets[0] / 180 * (60 / (bpm * next));
  let mid = false;
  for (let i = 0; i < offsets.length; i++) {
    const group = groups.get(offsets[i])!;
    const last = group[group.length - 1];
    let nextOffset = i + 1 < offsets.length ? offsets[i + 1] : angleDegrees;
    if (nextOffset === 0) nextOffset = angleDegrees;
    let newBpm = Number(last.beatsPerMinute) || bpm;
    if (last.speedType === "Multiplier") {
      newBpm = bpm * next;
      for (const change of group) {
        newBpm = change.speedType === "Bpm"
          ? (Number(change.beatsPerMinute) || newBpm)
          : newBpm * (Number(change.bpmMultiplier) || 1);
      }
    }
    total += (nextOffset - offsets[i]) / 180 * (60 / newBpm);
    mid = mid || (offsets[i] > 0 && offsets[i] <= angleDegrees);
    next = newBpm / bpm;
  }
  const speed = mid ? (60 / total * (angleDegrees / 180) / bpm) : next;
  return { speed, next };
}

export function floorTimes(data: AdoLevel, angles: number[]): FloorState[] {
  const settings = data.settings || {};
  let bpm = Number(settings.bpm) || 100;
  if (bpm <= 1e-6) bpm = 120;
  const count = angles.length + 1;
  const floors: FloorState[] = [];
  for (let i = 0; i < count; i++) {
    floors.push({
      entry: 0,
      exit: 0,
      ccw: false,
      mid: false,
      speed: 1,
      planets: 2,
      hold: -1,
      extra: 0,
      t: 0,
      auto: false
    });
  }
  floors[0].entry = ADO_FIRST_ENTRY;
  for (let i = 0; i < angles.length; i++) {
    const angle = Number(angles[i]);
    if (angle === 999) {
      floors[i].exit = floors[i].entry;
      floors[i].mid = true;
    } else {
      floors[i].exit = (90 - angle) * ADO_PI / 180;
    }
    floors[i + 1].entry = adoMod(floors[i].exit + ADO_PI, ADO_TAU);
  }
  floors[count - 1].exit = floors[count - 1].entry + ADO_PI;

  const by = new Map<number, AdoAction[]>();
  for (const action of data.actions || []) {
    if (!action || action.active === false) continue;
    const floor = (action.floor as number) | 0;
    if (!by.has(floor)) by.set(floor, []);
    by.get(floor)!.push(action);
  }

  let speedMult = 1;
  let ccw = false;
  let planets = 2;
  let auto = false;
  for (let i = 0; i < count; i++) {
    const floor = floors[i];
    const events = by.get(i) || [];
    let twirls = 0;
    for (const action of events) if (action.eventType === "Twirl") twirls++;
    if (twirls % 2) ccw = !ccw;
    floor.extra = 0;
    const hasNext = i < count - 1;
    const speeds: AdoAction[] = [];
    for (const action of events) {
      const type = action.eventType;
      if (type === "SetSpeed") speeds.push(action);
      else if (type === "Pause" && hasNext && !floor.mid) {
        floor.extra += Number(action.duration) || 0;
      } else if (type === "Hold") {
        const duration = Number(action.duration);
        floor.hold = hasNext && Number.isFinite(duration) && duration >= 0 ? Math.trunc(duration) : -1;
      } else if (type === "MultiPlanet") {
        planets = adoPlanetCount(action.planets);
        if (i > 0 && floors[i - 1].mid) floors[i - 1].planets = planets;
      } else if (type === "AutoPlayTiles") {
        auto = !!action.enabled;
      }
    }
    let floorSpeed = speedMult;
    if (speeds.length) {
      const span = Math.abs(floor.entry - floor.exit) < 0.001
        ? 360
        : adoAngleMoved(floor.entry, floor.exit, !ccw) * 57.29578;
      const resolved = adoFloorSpeed(bpm, speedMult, span, speeds);
      floorSpeed = resolved.speed;
      speedMult = resolved.next;
    }
    floor.speed = floorSpeed || 1e-6;
    floor.ccw = ccw;
    floor.planets = planets;
    floor.auto = auto;
  }

  const countdown = Number(settings.countdownTicks);
  const ticks = Number.isFinite(countdown) ? countdown : 4;
  let time = (60 / bpm) * (Math.max(1, ticks) - 1)
    + adoTimeBetween(floors[0].entry, floors[0].exit, floors[0].speed, bpm, !floors[0].ccw);
  floors[1].t = time;
  for (let i = 1; i < count - 1; i++) {
    const floor = floors[i];
    let shift = adoPlanetShift(floor.planets) * (floor.ccw ? -1 : 1);
    if (floor.mid) shift = 0;
    if (floor.planets > 2 && floors[i - 1].mid) {
      shift -= (ADO_TAU + adoPlanetShift(floor.planets)) * (floor.ccw ? -1 : 1);
    }
    const exit = floor.exit + (floor.mid ? shift : 0);
    const entry = floor.entry + shift;
    let travel = adoTimeBetween(entry, exit, floor.speed, bpm, !floor.ccw);
    const half = adoTimeBetween(0, ADO_PI, floor.speed, bpm, false);
    const moved = adoAngleMoved(entry, exit, !floor.ccw);
    if (moved <= 1e-6 || moved >= 6.283184482025146) {
      travel = floor.mid ? 0 : 2 * half;
    }
    time += travel;
    if (floor.hold > 0) time += floor.hold * 2 * half;
    time += floor.extra * half;
    floors[i + 1].t = time;
  }
  return floors;
}

export function buildTimeline(data: AdoLevel): ChartTimeline {
  const ad = anglesOf(data);
  if (!ad.length) throw new Error("Level has no angleData or pathData");
  const settings = data.settings || {};
  const pitch = (Number(settings.pitch) || 100) / 100;
  const offset = (Number(settings.offset) || 0) / 1000;
  const floors = floorTimes(data, ad);
  const origin = floors[1] ? floors[1].t : 0;
  const looks = buildFloorLooks(data, floors.length);
  const notes: ChartNote[] = [];
  let releaseAt = -1;
  for (let i = 1; i < floors.length; i++) {
    const floor = floors[i];
    const songT = (offset + floor.t - origin) / pitch;
    if (floor.hold < 0 && releaseAt >= 0 && songT <= releaseAt + 0.001) continue;
    if (floor.mid || floor.auto) continue;
    if (floor.hold >= 0) {
      const end = (offset + floors[i + 1].t - origin) / pitch;
      notes.push({
        t: songT,
        end,
        kind: "hold",
        floor: i,
        twirl: !!looks.twirl[i],
        style: looks.styles[i],
        type: 4
      });
      releaseAt = end;
    } else {
      notes.push(makeTapNote(songT, i, looks, false));
    }
  }

  const last = notes[notes.length - 1];
  const endTime = last ? (("end" in last && last.end) || last.t) : offset / pitch;
  return {
    notes,
    endTime,
    song: stripTags(settings.song || ""),
    artist: stripTags(settings.artist || ""),
    author: stripTags(settings.author || ""),
    bpm: Number(settings.bpm) || 100,
    offset,
    pitch,
    volume: (Number(settings.volume) || 100) / 100,
    songFilename: settings.songFilename || "",
    tileCount: floors.length,
    trackStyle: settings.trackStyle || "Standard"
  };
}
