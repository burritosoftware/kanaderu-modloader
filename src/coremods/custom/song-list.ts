import type { KanaderuApi } from "../../modloader/types.ts";
import { t } from "../../i18n/index.ts";
import { GAME_DOM, callSongGo, callStart, getSongH } from "../../hooking/api.ts";
import { log } from "../adofai/log.ts";
import { refreshLastBoard } from "../adofai/runtime/spawn.ts";
import { state } from "../adofai/runtime/state.ts";
import { setStatus } from "../adofai/ui/import-ui.ts";
import { enterSongMode, makeCustomSong } from "./start.ts";

let songButton: HTMLButtonElement | null = null;

function songButtonText(): { title: string; by: string } {
  if (!state.chart) {
    return { title: t("ADOFAI Chart"), by: t("Load in the ADOFAI menu") };
  }
  return {
    title: state.chart.song || t("ADOFAI Chart"),
    by: state.chart.artist || state.chart.author || ""
  };
}

export function refreshSongButton(): void {
  if (!songButton) return;
  const text = songButtonText();
  const title = songButton.querySelector("b");
  const by = songButton.querySelector("small");
  const mark = songButton.querySelector("em");
  if (title) title.textContent = text.title;
  if (by) by.textContent = text.by;
  if (mark) mark.textContent = t("Custom");
  songButton.setAttribute("aria-label", text.title + (text.by ? " " + text.by : "") + " " + t("Custom"));
}

function readyCustomSong(): boolean {
  if (state.chart) return true;
  setStatus("Load an ADOFAI chart, then choose it from the song list.");
  refreshSongButton();
  log.warn("Custom song start requested with no chart loaded");
  return false;
}

export function playCustomSong(): void {
  const h = getSongH();
  if (!readyCustomSong()) return;
  refreshLastBoard();
  const song = makeCustomSong();
  enterSongMode(song);
  state.wantCustom = true;
  log.info("Starting custom chart", state.chart!.song || "Untitled", "difficulty", h);
  callStart(h);
}

function startFromSongList(): void {
  if (!readyCustomSong()) return;
  refreshLastBoard();
  state.wantCustom = true;
  try {
    callSongGo(makeCustomSong());
  } catch (err) {
    log.error("Could not start the custom song through song mode", err);
    playCustomSong();
  }
}

export function installSongButton(api: KanaderuApi): void {
  const list = document.getElementById(GAME_DOM.songList);
  if (!list) {
    log.warn("Song list is missing; custom chart button was not added");
    return;
  }
  if (!songButton) {
    const parts = api.ui.cloneSongButton("sg_adofai");
    songButton = parts.button;
    parts.button.addEventListener("click", startFromSongList);
  }
  api.ui.insertSongButton(songButton);
  refreshSongButton();
}

export function removeSongButton(): void {
  songButton?.remove();
  songButton = null;
}
