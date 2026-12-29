import { buildTimeline, parseAdoFai, unzip } from "./chart/index.ts";
import { maybeDecode } from "./runtime/audio.ts";
import { songChartTime } from "./runtime/audio.ts";
import { seekTo } from "./runtime/clock.ts";
import { setMuteSfx } from "./runtime/sfx.ts";
import { setScrollPct } from "./runtime/spawn.ts";
import { state } from "./runtime/state.ts";
import { applyMenuOpen, showLoaded } from "./ui/panel.ts";

export type DebugApi = {
  state: typeof state;
  parseAdoFai: typeof parseAdoFai;
  buildTimeline: typeof buildTimeline;
  unzip: typeof unzip;
  loadText(text: string): ReturnType<typeof buildTimeline>;
  loadSongBytes(bytes: Uint8Array | ArrayBuffer, name?: string): Promise<void>;
  setNoFail(v: boolean): void;
  setAutoplay(v: boolean): void;
  setNailSfx(v: boolean): void;
  setHammerSfx(v: boolean): void;
  setBgSfx(v: boolean): void;
  setMuteSfx(v: boolean): void;
  setMenuOpen(v: boolean): void;
  seekTo(ts: number, opts?: { resume?: boolean | null }): number;
  songChartTime(): number | null;
  setScrollPct(v: unknown): number;
};

function setChecked(id: string, value: boolean): void {
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (el) el.checked = value;
}

export function exposeDebugApi(): void {
  const api: DebugApi = {
    state,
    parseAdoFai,
    buildTimeline,
    unzip,
    loadText(text) {
      state.chart = buildTimeline(parseAdoFai(text));
      showLoaded();
      return state.chart;
    },
    async loadSongBytes(bytes, name) {
      state.songBytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      state.songName = name || "song.ogg";
      state.buffer = null;
      await maybeDecode();
      showLoaded();
    },
    setNoFail(v) { state.noFail = !!v; setChecked("adofai-nofail", state.noFail); },
    setAutoplay(v) { state.autoplay = !!v; setChecked("adofai-auto", state.autoplay); },
    setNailSfx(v) { state.nailSfx = !!v; setChecked("adofai-nail-sfx", state.nailSfx); },
    setHammerSfx(v) { state.hammerSfx = !!v; setChecked("adofai-hammer-sfx", state.hammerSfx); },
    setBgSfx(v) { state.bgSfx = !!v; setChecked("adofai-bg-sfx", state.bgSfx); },
    setMuteSfx(v) { setMuteSfx(v); },
    setMenuOpen(v) { state.menuOpen = !!v; applyMenuOpen(); },
    seekTo(ts, opts) { return seekTo(ts, opts); },
    songChartTime() { return songChartTime(); },
    setScrollPct(v) { return setScrollPct(v); }
  };
  window.__adofaiMod = api;
}
