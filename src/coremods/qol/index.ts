import type { KanaderuApi, KanaderuMod } from "../../modloader/types.ts";
import type { AdoFaiService } from "../adofai/service.ts";
import { extendDebugApi } from "../adofai/debug-api.ts";
import { runAutoplay } from "./autoplay.ts";
import { hideCombo, resetCombo, syncCombo } from "./combo.ts";
import { clearMadeSound, markMadeSound, setMuteSfx, setSfxScope, sfxState, shouldMuteSfx } from "./sfx.ts";
import { loadQolSettings, saveQolSettings } from "./storage.ts";
import { mountQolUi, refreshQolUi, syncQolUi, unmountQolUi, updateScrubber, updateScrollControls, type QolFlags } from "./ui.ts";

const flags: QolFlags = {
  noFail: false,
  autoplay: false,
  combo: true
};

let stopWatch: (() => void) | null = null;
let apiRef: KanaderuApi | null = null;

function serviceOf(api: KanaderuApi): AdoFaiService | undefined {
  return api.use<AdoFaiService>("adofai");
}

function customActive(api: KanaderuApi): boolean {
  const service = serviceOf(api);
  return !!(service && service.active());
}

function applyCombo(api: KanaderuApi): void {
  if (flags.combo) syncCombo(api);
  else hideCombo();
}

function bindService(api: KanaderuApi): void {
  stopWatch?.();
  stopWatch = null;
  const service = serviceOf(api) || null;
  if (service) {
    service.setScrollPct(loadQolSettings().scrollPct);
    stopWatch = service.onChange(() => {
      updateScrubber(service);
      updateScrollControls(service);
    });
  }
  syncQolUi(service);
}

export const qolMod: KanaderuMod = {
  id: "qol",
  name: "QOL",
  version: "1.0.0",
  load(api) {
    apiRef = api;
    const settings = loadQolSettings();
    flags.noFail = settings.noFail;
    flags.autoplay = settings.autoplay;
    flags.combo = settings.combo;
    sfxState.nailSfx = settings.nailSfx;
    sfxState.hammerSfx = settings.hammerSfx;
    sfxState.bgSfx = settings.bgSfx;
    setMuteSfx(settings.muteSfx);
    mountQolUi(api, flags, serviceOf(api) || null, () => applyCombo(api));
    bindService(api);
    applyCombo(api);

    api.hook("hurt", (next, p, x) => {
      next(p, x);
      if (flags.noFail && customActive(api) && p) p.hp = Math.min(p.hp || 0, Math.max(0, api.getMd().life - 1));
    });
    api.hook("snap", (next, q, x) => {
      if (flags.noFail && customActive(api)) return;
      return next(q, x);
    });
    api.hook("hit", (next, k, vol, rate, when, bus) => {
      const mute = shouldMuteSfx(k, bus);
      clearMadeSound();
      if (mute) return;
      return next(k, vol, rate, when, bus);
    });
    api.hook("label", (next) => {
      const result = next();
      markMadeSound();
      return result;
    });
    api.hook("resumeRun", (next) => {
      setSfxScope("bg");
      try { return next(); } finally { setSfxScope(""); }
    });
    api.hook("grow", (next, ts) => {
      const result = next(ts);
      const service = serviceOf(api);
      if (service && service.active() && flags.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) {
        runAutoplay(service, ts);
      }
      return result;
    });
    api.hook("tick", (next, dt) => {
      const service = serviceOf(api);
      if (service && !stopWatch) bindService(api);
      if (service && service.active() && flags.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) {
        runAutoplay(service, service.now());
      }
      next(dt);
      if (service && service.active() && flags.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) {
        runAutoplay(service, service.now());
      }
      if (flags.combo) syncCombo(api);
      updateScrubber(service || null);
      updateScrollControls(service || null);
    });
    api.hook("start", (next, h) => {
      const result = next(h);
      bindService(api);
      resetCombo();
      applyCombo(api);
      return result;
    });
    if (api.original("i18nDom")) {
      api.hook("i18nDom", (next) => {
        next();
        refreshQolUi();
        applyCombo(api);
      });
    }

    extendDebugApi({
      setNoFail(v) { flags.noFail = !!v; saveQolSettings({ noFail: flags.noFail }); },
      setAutoplay(v) { flags.autoplay = !!v; saveQolSettings({ autoplay: flags.autoplay }); },
      setCombo(v) {
        flags.combo = !!v;
        saveQolSettings({ combo: flags.combo });
        applyCombo(api);
      },
      setNailSfx(v) { sfxState.nailSfx = !!v; saveQolSettings({ nailSfx: sfxState.nailSfx }); },
      setHammerSfx(v) { sfxState.hammerSfx = !!v; saveQolSettings({ hammerSfx: sfxState.hammerSfx }); },
      setBgSfx(v) { sfxState.bgSfx = !!v; saveQolSettings({ bgSfx: sfxState.bgSfx }); },
      setMuteSfx(v) { setMuteSfx(v); saveQolSettings({ muteSfx: sfxState.muteSfx }); }
    });
  },
  unload() {
    stopWatch?.();
    stopWatch = null;
    flags.noFail = false;
    flags.autoplay = false;
    flags.combo = true;
    sfxState.nailSfx = true;
    sfxState.hammerSfx = true;
    sfxState.bgSfx = true;
    setMuteSfx(false);
    hideCombo();
    const service = apiRef ? serviceOf(apiRef) : undefined;
    service?.setScrollPct(100);
    unmountQolUi();
    apiRef = null;
  }
};
