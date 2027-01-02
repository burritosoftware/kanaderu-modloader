export type QolSettings = {
  noFail: boolean;
  autoplay: boolean;
  combo: boolean;
  skipIntro: boolean;
  skipOutro: boolean;
  nailSfx: boolean;
  hammerSfx: boolean;
  bgSfx: boolean;
  nailVolume: number;
  hammerVolume: number;
  bgVolume: number;
  muteSfx: boolean;
  scrollPct: number;
};

const KEY = "kanaderu-qol";

export const defaultQolSettings: QolSettings = {
  noFail: false,
  autoplay: false,
  combo: true,
  skipIntro: true,
  skipOutro: true,
  nailSfx: true,
  hammerSfx: true,
  bgSfx: true,
  nailVolume: 100,
  hammerVolume: 100,
  bgVolume: 100,
  muteSfx: false,
  scrollPct: 100
};

let current: QolSettings = { ...defaultQolSettings };

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function volume(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.min(100, Math.round(value))) : 100;
}

function asScroll(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function readLegacyFlag(key: string): boolean | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === "1") return true;
    if (raw === "0") return false;
  } catch { /* ignore */ }
  return null;
}

function readLegacyScroll(): number | null {
  try {
    const raw = localStorage.getItem("adofai-scroll-pct");
    if (raw == null || raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function normalize(raw: Partial<QolSettings> | null): QolSettings {
  const next = { ...defaultQolSettings, ...(raw || {}) };
  return {
    noFail: asBool(next.noFail, defaultQolSettings.noFail),
    autoplay: asBool(next.autoplay, defaultQolSettings.autoplay),
    skipIntro: asBool(next.skipIntro, defaultQolSettings.skipIntro),
    skipOutro: asBool(next.skipOutro, defaultQolSettings.skipOutro),
    combo: asBool(next.combo, defaultQolSettings.combo),
    nailSfx: asBool(next.nailSfx, defaultQolSettings.nailSfx),
    hammerSfx: asBool(next.hammerSfx, defaultQolSettings.hammerSfx),
    bgSfx: asBool(next.bgSfx, defaultQolSettings.bgSfx),
    nailVolume: volume(next.nailVolume),
    hammerVolume: volume(next.hammerVolume),
    bgVolume: volume(next.bgVolume),
    muteSfx: asBool(next.muteSfx, defaultQolSettings.muteSfx),
    scrollPct: asScroll(next.scrollPct, defaultQolSettings.scrollPct)
  };
}

function readStored(): QolSettings | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QolSettings>;
    if (!parsed || typeof parsed !== "object") return null;
    return normalize(parsed);
  } catch {
    return null;
  }
}

function writeStored(settings: QolSettings): void {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignore */ }
}

export function loadQolSettings(): QolSettings {
  const stored = readStored();
  if (stored) {
    current = stored;
    return current;
  }
  current = { ...defaultQolSettings };
  const noFail = readLegacyFlag("adofai-nofail");
  const autoplay = readLegacyFlag("adofai-auto");
  const scrollPct = readLegacyScroll();
  if (noFail != null) current.noFail = noFail;
  if (autoplay != null) current.autoplay = autoplay;
  if (scrollPct != null) current.scrollPct = scrollPct;
  writeStored(current);
  return current;
}

export function qolSettings(): QolSettings {
  return current;
}

export function saveQolSettings(patch: Partial<QolSettings>): QolSettings {
  current = normalize({ ...current, ...patch });
  writeStored(current);
  return current;
}
