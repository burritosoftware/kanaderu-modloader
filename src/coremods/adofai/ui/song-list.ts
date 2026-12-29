import {
  GAME_DOM,
  callStart,
  clearStockSong,
  getSongH,
  hideSongRanking
} from "../../../hooking/api.ts";
import { state } from "../runtime/state.ts";
import { applyMenuOpen, setStatus } from "./panel.ts";

function songButtonText(): { title: string; by: string } {
  if (!state.chart) {
    return { title: "Custom ADOFAI Chart", by: "Load a chart in the panel" };
  }
  return {
    title: state.chart.song || "Custom ADOFAI Chart",
    by: state.chart.artist || state.chart.author || ""
  };
}

export function refreshSongButton(): void {
  const btn = document.getElementById("sg_adofai");
  if (!btn) return;
  const text = songButtonText();
  const title = btn.querySelector("b");
  const by = btn.querySelector("small");
  const mark = btn.querySelector("em");
  if (title) title.textContent = text.title;
  if (by) by.textContent = text.by;
  if (mark) mark.textContent = "Custom";
  btn.setAttribute("aria-label", text.title + (text.by ? " " + text.by : "") + " Custom");
}

function playCustomSong(): void {
  const h = getSongH();
  if (!state.chart) {
    state.menuOpen = true;
    applyMenuOpen();
    setStatus("Load an ADOFAI chart, then choose it from the song list.");
    refreshSongButton();
    return;
  }
  const box = document.getElementById(GAME_DOM.songBox);
  if (box) box.hidden = true;
  hideSongRanking();
  clearStockSong();
  state.wantCustom = true;
  callStart(h);
}

export function installSongButton(): void {
  const list = document.getElementById(GAME_DOM.songList);
  if (!list) return;
  let btn = document.getElementById("sg_adofai");
  if (!btn) {
    btn = document.createElement("button");
    (btn as HTMLButtonElement).type = "button";
    btn.className = GAME_DOM.songButtonClass;
    btn.id = "sg_adofai";
    const span = document.createElement("span");
    span.appendChild(document.createElement("b"));
    span.appendChild(document.createElement("small"));
    const mark = document.createElement("em");
    mark.textContent = "Custom";
    btn.appendChild(span);
    btn.appendChild(mark);
    btn.addEventListener("click", playCustomSong);
  }
  if (list.firstChild !== btn) list.insertBefore(btn, list.firstChild);
  refreshSongButton();
}
