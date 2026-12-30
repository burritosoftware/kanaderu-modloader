import { detectLang, isLang, type Lang } from "./lang.ts";
import { lookup } from "./strings.ts";

export type { Lang } from "./lang.ts";
export { detectLang, isLang, normalizeLang, resolveLang } from "./lang.ts";

export type LocMap = {
  en: string;
  ja?: string;
  ko?: string;
  th?: string;
};

export type LocInput = string | LocMap;
export type LocVars = Record<string, string | number>;

type LiveLangReader = () => string | null;

let liveReader: LiveLangReader | null = null;

export function setLiveLangReader(reader: LiveLangReader | null): void {
  liveReader = reader;
}

export function lang(win: Window = window): Lang {
  let live: string | null = null;
  try {
    live = liveReader ? liveReader() : null;
  } catch {
    live = null;
  }
  return detectLang(win, live);
}

function interpolate(text: string, vars?: LocVars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, key: string) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
  });
}

function fromMap(map: LocMap, current: Lang): string {
  if (current === "en") return map.en;
  const translated = map[current];
  return translated || map.en;
}

export function t(text: LocInput, vars?: LocVars, win: Window = window): string {
  const current = lang(win);
  const raw = typeof text === "string" ? lookup(text, current) : fromMap(text, current);
  return interpolate(raw, vars);
}

export function tFor(current: Lang, text: LocInput, vars?: LocVars): string {
  const raw = typeof text === "string" ? lookup(text, current) : fromMap(text, isLang(current) ? current : "en");
  return interpolate(raw, vars);
}
