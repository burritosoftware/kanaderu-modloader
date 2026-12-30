import type { KanaderuApi } from "../../modloader/types.ts";
import type { SongButtonParts } from "../../ui/index.ts";
import { log } from "./log.ts";
import { stopSong } from "./runtime/audio.ts";
import { refreshLastBoard } from "./runtime/spawn.ts";
import { notifyChange, state } from "./runtime/state.ts";
import { CUSTOM_PREFIX, enterSongMode, makeCustomSong } from "./start.ts";
import { normalizeChart, validateDuration, type CustomChart, type SongSource, type SourceOptions } from "./types.ts";

type Entry = {
  api: KanaderuApi;
  options: SourceOptions;
  parts?: SongButtonParts;
  chart: CustomChart | null;
  audio: Uint8Array | Blob | AudioBuffer | null;
};

function encoded(audio: Entry["audio"]): audio is Uint8Array | Blob {
  return ArrayBuffer.isView(audio) || audio instanceof Blob;
}

const entries = new Map<string, Entry>();

function renderRow(entry: Entry, reinsert = false): void {
  const { api, options, chart } = entry;
  if (!entry.parts) {
    if (!document.querySelector("#" + api.GAME_DOM.songList + " ." + api.GAME_DOM.songButtonClass)) return;
    entry.parts = api.ui.cloneSongButton("sg_" + options.id);
    entry.parts.button.addEventListener("click", () => requestPlay(entry));
    reinsert = true;
  }
  const { button, title, by, mark } = entry.parts;
  title.textContent = chart?.song || api.t(options.title ?? "Custom");
  by.textContent = chart ? chart.artist || chart.author : api.t(options.hint ?? "");
  const stars = chart?.stars;
  const label = stars === undefined ? api.t("Custom") : api.t("Difficulty") + " " + stars + "/10";
  if (stars === undefined) {
    mark.style.font = "inherit";
    mark.style.fontWeight = "700";
    mark.removeAttribute("role");
    mark.removeAttribute("aria-label");
    mark.textContent = label;
  } else {
    // Match Kanaderu's em > b markup and let the game's star styles apply.
    mark.style.font = "";
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", label);
    mark.textContent = "★";
    const number = document.createElement("b");
    number.textContent = String(stars);
    mark.append(number);
  }
  button.setAttribute("aria-label", [title.textContent, by.textContent, label].filter(Boolean).join(" "));
  if (reinsert) api.ui.insertSongButton(button);
}

export function refreshRows(): void {
  for (const entry of entries.values()) renderRow(entry, true);
}

function select(entry: Entry): void {
  if (entry.chart === state.chart) return;
  if (state.active || state.wantCustom) {
    try { entry.api.callToTitle(); } catch (err) {
      entry.api.clearStockSong();
      log.error("Could not return to title", err);
    }
  }
  stopSong();
  state.active = state.wantCustom = false;
  state.sourceId = entry.chart ? entry.options.id : null;
  state.chart = entry.chart;
  state.startAt = 0;
  state.songBytes = encoded(entry.audio) ? entry.audio : null;
  state.buffer = encoded(entry.audio) ? null : entry.audio;
  refreshLastBoard();
  notifyChange();
}

function requestPlay(entry: Entry): void {
  if (!entry.chart) return entry.options.onEmpty?.();
  select(entry);
  if (entry.api.original("songGo")) entry.api.callSongGo(makeCustomSong());
  else playSong(CUSTOM_PREFIX + entry.options.id);
}

export function playSong(id: string): void {
  const entry = entries.get(id.slice(CUSTOM_PREFIX.length));
  if (!entry?.chart) return;
  select(entry);
  const { api } = entry;
  try {
    refreshLastBoard();
    const song = makeCustomSong();
    enterSongMode(song);
    state.wantCustom = true;
    log.info("Starting custom chart", song.name, "difficulty", song.h);
    api.callStart(song.h);
    if (api.getMode() === "title") throw new Error("Start did not leave the title screen");
  } catch (error) {
    stopSong();
    state.active = state.wantCustom = false;
    api.clearStockSong();
    api.setSongLast(null);
    log.error("Could not start custom song", error);
    try { api.callToTitle(); } catch (err) {
      log.error("Could not return to title", err);
      notifyChange();
    }
  } finally {
    state.wantCustom = false;
  }
}

export function registerSource(api: KanaderuApi, options: SourceOptions): SongSource {
  const { id } = options;
  if (typeof id !== "string" || !id || entries.has(id)) throw new Error("Missing or duplicate custom source: " + id);
  const entry: Entry = { api, options: { ...options }, chart: null, audio: null };
  entries.set(id, entry);
  try { renderRow(entry); } catch (error) {
    entry.parts?.button.remove();
    entries.delete(id);
    throw error;
  }

  function update(chart: CustomChart | null, audio: Entry["audio"]): void {
    entry.chart = chart;
    entry.audio = audio;
    if (state.sourceId === id || (chart && !state.active && !state.wantCustom)) select(entry);
    if (entries.get(id) === entry) renderRow(entry);
  }

  return {
    set(chart, audio = null) {
      if (entries.get(id) !== entry) return;
      if (audio && !encoded(audio) && typeof audio.getChannelData !== "function") {
        throw new Error("Expected Uint8Array, Blob or AudioBuffer");
      }
      const normalized = normalizeChart(chart);
      if (audio && !encoded(audio)) validateDuration(audio.duration / normalized.pitch);
      update(normalized, audio);
    },
    play() {
      if (entries.get(id) === entry) requestPlay(entry);
    },
    clear() {
      if (entries.get(id) === entry) update(null, null);
    },
    dispose() {
      if (entries.get(id) !== entry) return;
      entries.delete(id);
      entry.parts?.button.remove();
      update(null, null);
    }
  };
}
