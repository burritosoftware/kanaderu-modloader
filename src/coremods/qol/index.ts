import type { KanaderuApi, KanaderuMod } from "../../modloader/types.ts";
import type { CustomService } from "../custom/service.ts";
import { runAutoplay } from "./autoplay.ts";
import { mountSkip } from "./skip.ts";
import { trackScore } from "./score.ts";
import { hideCombo, localizeCombo, noteBad, noteGood, noteShoot, resetCombo, syncCombo } from "./combo.ts";
import { clearMadeSound, markMadeSound, setSfxScope, sfxGain, type SfxChannel } from "./sfx.ts";
import { loadQolSettings, qolSettings, saveQolSettings } from "./storage.ts";
import { mountQolUi, refreshQolUi, syncSfxUi, syncQolUi, unmountQolUi, updateScrubber, updateScrollControls, type QolFlags } from "./ui.ts";

export type QolService = {
  setNoFail(value: boolean): void;
  setAutoplay(value: boolean): void;
  setCombo(value: boolean): void;
  setNailSfx(value: boolean): void;
  setHammerSfx(value: boolean): void;
  setBgSfx(value: boolean): void;
  setSfxVolume(channel: SfxChannel, percent: number): void;
  setMuteSfx(value: boolean): void;
};

const flags: QolFlags = {
  noFail: false,
  autoplay: false,
  combo: true
};

let stopWatch: (() => void) | null = null;
let removeSkip: (() => void) | null = null;
let restoreScore: (() => void) | null = null;
let apiRef: KanaderuApi | null = null;

function serviceOf(api: KanaderuApi): CustomService | undefined {
  return api.use<CustomService>("custom");
}

function autoplayActive(api: KanaderuApi, service: CustomService | undefined): service is CustomService {
  if (!flags.autoplay || !service?.isCustomTrack()) return false;
  const mode = api.getMode();
  return mode === "play" || mode === "wait";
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
    service.setScrollPct(qolSettings().scrollPct);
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
  version: "2.0.1",
  load(api) {
    apiRef = api;
    const settings = loadQolSettings();
    flags.noFail = settings.noFail;
    flags.autoplay = settings.autoplay;
    flags.combo = settings.combo;
    const service = serviceOf(api);
    const score = trackScore(api, service, flags);
    restoreScore = score.restore;
    function setAssist(key: "autoplay" | "noFail", value: boolean): void {
      flags[key] = !!value;
      score.update();
      saveQolSettings({ [key]: flags[key] });
      const button = document.getElementById(key === "autoplay" ? "adofai-auto" : "adofai-nofail");
      if (button) api.ui.setSwitch(button, flags[key]);
    }
    const assists = {
      setNoFail: (value: boolean) => setAssist("noFail", value),
      setAutoplay: (value: boolean) => setAssist("autoplay", value)
    };
    mountQolUi(api, flags, service || null, assists, () => applyCombo(api));
    bindService(api);
    applyCombo(api);
    const skip = mountSkip(api, service);
    removeSkip = skip.remove;

    // Keyboard (including the parent frame), touch and pointer events converge
    // here. Leave pause, calibration, dialogs and automated hammer calls alone.
    api.hook("strikeAt", (next, ...args) => {
      if (!autoplayActive(api, service)) return next(...args);
    });
    if (api.original("good")) {
      api.hook("good", (next, pf, note) => {
        const result = next(pf, note);
        noteGood(note);
        if (flags.combo) syncCombo(api);
        return result;
      });
    }
    if (api.original("bad")) {
      api.hook("bad", (next, word) => {
        noteBad();
        const result = next(word);
        if (flags.combo) syncCombo(api);
        return result;
      });
    }
    if (api.original("shoot")) {
      api.hook("shoot", (next, note, pf, hammer) => {
        const previous = note.st;
        const result = next(note, pf, hammer);
        noteShoot(note, previous);
        if (flags.combo) syncCombo(api);
        return result;
      });
    }
    api.hook("releaseAt", (next, ts, lane, pid) => {
      if (pid == null || !autoplayActive(api, service)) return next(ts, lane, pid);
    });
    api.hook("hurt", (next, p, x) => {
      next(p, x);
      if (flags.noFail && service?.isCustomTrack() && p) p.hp = Math.min(p.hp || 0, Math.max(0, api.getMd().life - 1));
    });
    api.hook("snap", (next, q, x) => {
      if (flags.noFail && service?.isCustomTrack()) return;
      return next(q, x);
    });
    api.hook("hit", (next, k, vol, rate, when, bus) => {
      const gain = sfxGain(k, bus);
      clearMadeSound();
      if (!gain) return;
      return next(k, gain === 1 ? vol : Number(vol ?? 1) * gain, rate, when, bus);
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
      if (autoplayActive(api, service)) {
        runAutoplay(service, ts);
      }
      return result;
    });
    api.hook("tick", (next, dt) => {
      if (service && !stopWatch) bindService(api);
      if (autoplayActive(api, service)) {
        runAutoplay(service, service.now());
      }
      next(dt);
      if (autoplayActive(api, service)) {
        runAutoplay(service, service.now());
      }
      skip.update();
      if (flags.combo) syncCombo(api);
      updateScrubber(service || null);
      updateScrollControls(service || null);
    });
    api.hook("start", (next, h) => {
      const result = next(h);
      bindService(api);
      skip.start();
      resetCombo();
      applyCombo(api);
      return result;
    });
    if (api.original("i18nDom")) {
      api.hook("i18nDom", (next) => {
        next();
        refreshQolUi(api);
        skip.localize();
        localizeCombo(api);
        applyCombo(api);
      });
    }

    api.provide({
      ...assists,
      setCombo(v) {
        flags.combo = !!v;
        saveQolSettings({ combo: flags.combo });
        applyCombo(api);
      },
      setNailSfx(v) { saveQolSettings({ nailSfx: !!v }); syncSfxUi(); },
      setHammerSfx(v) { saveQolSettings({ hammerSfx: !!v }); syncSfxUi(); },
      setBgSfx(v) { saveQolSettings({ bgSfx: !!v }); syncSfxUi(); },
      setSfxVolume(channel, percent) {
        saveQolSettings({ [channel + "Volume"]: percent });
        syncSfxUi();
      },
      setMuteSfx(v) { saveQolSettings({ muteSfx: !!v }); syncSfxUi(); }
    } satisfies QolService);
  },
  unload() {
    removeSkip?.();
    removeSkip = null;
    restoreScore?.();
    restoreScore = null;
    stopWatch?.();
    stopWatch = null;
    flags.noFail = false;
    flags.autoplay = false;
    flags.combo = true;
    clearMadeSound();
    hideCombo();
    const service = apiRef ? serviceOf(apiRef) : undefined;
    service?.setScrollPct(100);
    unmountQolUi();
    apiRef = null;
  }
};
