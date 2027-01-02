import { GAME_DOM } from "../hooking/dom.ts";
import { t } from "../i18n/index.ts";
import { log } from "../modloader/log.ts";
import type { KanaderuLoader, KanaderuMod } from "../modloader/types.ts";

declare const __PAGE_SOURCE__: string;
declare const unsafeWindow: Window | undefined;
declare function GM_registerMenuCommand(name: string, fn: () => void): unknown;
declare function GM_unregisterMenuCommand(id: unknown): void;
declare function GM_getValue<T>(key: string, fallback: T): T;
declare function GM_setValue(key: string, value: unknown): void;

const DISABLED_KEY = "kanaderu-disabled-mods";

type LoaderWindow = Window & {
  __kanaderu?: KanaderuLoader;
  __kanaderuPending?: KanaderuMod[];
  __kanaderuDisabled?: string[];
  __kanaderuModLoader?: boolean;
  __kanaderuAdoFaiLoader?: boolean;
  __kanaderuModLoaderPage?: boolean;
};

(function () {
  "use strict";

  const pageWin = (typeof unsafeWindow !== "undefined" && unsafeWindow ? unsafeWindow : window) as LoaderWindow;
  if (pageWin.__kanaderuModLoader || pageWin.__kanaderuAdoFaiLoader) {
    log.warn("Userscript already active on this page");
    return;
  }
  pageWin.__kanaderuModLoader = true;
  pageWin.__kanaderuAdoFaiLoader = true;

  function gmGetDisabled(): string[] {
    try {
      if (typeof GM_getValue === "function") {
        const value = GM_getValue<string[] | string>(DISABLED_KEY, []);
        if (Array.isArray(value)) return value.filter((id) => typeof id === "string");
        if (typeof value === "string") {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        }
      }
    } catch (err) {
      log.warn("Could not read manager disabled-mod flags", err);
    }
    return [];
  }

  function gmSetDisabled(ids: string[]): void {
    try {
      if (typeof GM_setValue === "function") GM_setValue(DISABLED_KEY, ids);
    } catch (err) {
      log.warn("Could not persist manager disabled-mod flags", err);
    }
  }

  function injectInto(doc: Document, win: LoaderWindow): void {
    win.__kanaderuDisabled = gmGetDisabled();
    const script = doc.createElement("script");
    script.textContent = __PAGE_SOURCE__;
    doc.documentElement.appendChild(script);
    script.remove();
    log.info("Injected page bundle");
  }

  function gameWindow(): LoaderWindow | null {
    if (/\/games\/kanaderu\/?/.test(location.pathname)) return pageWin;
    const frame = document.querySelector(GAME_DOM.parentFrame) as HTMLIFrameElement | null;
    try {
      return (frame && frame.contentWindow) as LoaderWindow | null;
    } catch {
      return null;
    }
  }

  function copyParentPending(target: LoaderWindow): void {
    const pending = pageWin.__kanaderuPending;
    if (!Array.isArray(pending) || !pending.length) return;
    target.__kanaderuPending = [...(target.__kanaderuPending || []), ...pending];
    pageWin.__kanaderuPending = [];
    const loader = target.__kanaderu;
    if (loader && loader.ready) {
      for (const mod of (target.__kanaderuPending || []).splice(0)) loader.register(mod as KanaderuMod);
    }
  }

  const menuIds = new Map<string, unknown>();
  if (/\/games\/kanaderu\/?/.test(location.pathname)) {
    injectInto(document, pageWin);
  } else {
    const watched = new WeakSet<HTMLIFrameElement>();
    const watch = () => {
      const frame = document.querySelector(GAME_DOM.parentFrame) as HTMLIFrameElement | null;
      if (!frame) return;
      const run = (loaded = false) => {
        try {
          const doc = frame.contentDocument;
          const win = frame.contentWindow as LoaderWindow | null;
          if (!doc || !win) return;
          copyParentPending(win);
          if (!win.__kanaderuModLoaderPage && !win.__kanaderu) injectInto(doc, win);
          else if (!loaded) return;
          if (window.top === window) refreshMenu();
        } catch {
          // Cross-origin or unloaded frames are ignored until the next mutation.
        }
      };
      if (!watched.has(frame)) {
        watched.add(frame);
        frame.addEventListener("load", () => run(true));
      }
      run();
    };
    watch();
    new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (window.top !== window) return;

  function refreshMenu(): void {
    if (typeof GM_registerMenuCommand !== "function") return;
    for (const id of menuIds.values()) {
      try { if (typeof GM_unregisterMenuCommand === "function") GM_unregisterMenuCommand(id); } catch { /* ignore */ }
    }
    menuIds.clear();
    const win = gameWindow();
    const loader = win && win.__kanaderu;
    if (!loader || !loader.ready) {
      setTimeout(refreshMenu, 200);
      return;
    }
    const menuWin = gameWindow() || pageWin;
    const mods = loader.list().map((mod) => ({
      ...mod,
      name: t(mod.name, undefined, menuWin),
      version: mod.version || "0.0.0"
    }));
    mods.sort((a, b) => {
      if (a.core !== b.core) return a.core ? 1 : -1;
      const byName = a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      return byName || a.id.localeCompare(b.id);
    });
    const enabledCount = mods.filter((mod) => mod.enabled).length;
    const header = "Modloader v" + loader.version + " · " + t(
      enabledCount === 1 ? "{count} mod enabled" : "{count} mods enabled",
      { count: enabledCount },
      menuWin
    );
    const addStatic = (id: string, label: string) => {
      menuIds.set(id, GM_registerMenuCommand(label, () => {}));
    };
    const addMod = (mod: (typeof mods)[number]) => {
      const status = t(mod.enabled ? "Enabled" : "Disabled", undefined, menuWin);
      let label = mod.name + " v" + mod.version + " · " + status;
      if (mod.core) label += t(" (required)", undefined, menuWin);
      const commandId = GM_registerMenuCommand(label, () => {
        if (mod.core) return;
        const enabled = !mod.enabled;
        loader.setEnabled(mod.id, enabled);
        const disabled = loader.list().filter((item) => !item.core && !item.enabled).map((item) => item.id);
        gmSetDisabled(disabled);
        refreshMenu();
      });
      menuIds.set(mod.id, commandId);
    };
    addStatic("__loader__", header);
    addStatic("__hint__", t("Click a mod to enable/disable", undefined, menuWin));
    addStatic("__blank1__", "\u00A0");
    addStatic("__mods__", t("Mods:", undefined, menuWin));
    for (const mod of mods.filter((item) => !item.core)) addMod(mod);
    addStatic("__blank2__", "\u00A0\u00A0");
    addStatic("__core__", t("Core mods:", undefined, menuWin));
    for (const mod of mods.filter((item) => item.core)) addMod(mod);
  }

  const langSelect = document.getElementById("lang");
  langSelect?.addEventListener("change", () => {
    refreshMenu();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === "sbcg-lang") refreshMenu();
  });

  refreshMenu();
})();
