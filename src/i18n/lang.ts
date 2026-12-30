export type Lang = "ja" | "en" | "ko" | "th";

export type LangSource = {
  live?: string | null;
  query?: string | null;
  stored?: string | null;
  navigator?: string | null;
};

const LANGS = new Set<Lang>(["ja", "en", "ko", "th"]);

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && LANGS.has(value as Lang);
}

export function normalizeLang(value: string | null | undefined): Lang {
  const raw = String(value || "ja").toLowerCase();
  if (raw.startsWith("ja")) return "ja";
  if (raw.startsWith("ko")) return "ko";
  if (raw.startsWith("th")) return "th";
  return "en";
}

export function resolveLang(source: LangSource): Lang {
  if (isLang(source.live)) return source.live;
  const picked = source.query || source.stored || source.navigator || "ja";
  return normalizeLang(picked);
}

function readStoredLang(win: Window): string {
  try {
    return win.localStorage.getItem("sbcg-lang") || "";
  } catch {
    return "";
  }
}

function readQueryLang(win: Window): string {
  try {
    return new URLSearchParams(win.location.search).get("lang") || "";
  } catch {
    return "";
  }
}

function readLiveLang(win: Window): string {
  try {
    const value = (win as Window & { LANG?: unknown }).LANG;
    return typeof value === "string" ? value : "";
  } catch {
    return "";
  }
}

export function detectLang(win: Window = window, live?: string | null): Lang {
  return resolveLang({
    live: live || readLiveLang(win),
    query: readQueryLang(win),
    stored: readStoredLang(win),
    navigator: win.navigator && win.navigator.language
  });
}
