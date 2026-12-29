import { buildTimeline, parseAdoFai, pickLevelFiles, unzip } from "../chart/index.ts";
import { maybeDecode, stopSong } from "../runtime/audio.ts";
import { nowSafe, scrubMax, seekTo } from "../runtime/clock.ts";
import {
  SCROLL_MAX,
  SCROLL_MIN,
  SCROLL_SLIDER_MAX,
  SCROLL_SLIDER_MIN
} from "../runtime/constants.ts";
import { setMuteSfx } from "../runtime/sfx.ts";
import { setScrollPct } from "../runtime/spawn.ts";
import { state } from "../runtime/state.ts";
import { refreshSongButton } from "./song-list.ts";

export function setStatus(text: string): void {
  const el = document.getElementById("adofai-status");
  if (el) el.textContent = text;
}

function formatTime(value: number): string {
  const t = Math.max(0, value || 0);
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
}

export function updateScrubber(ts: number): void {
  const slider = document.getElementById("adofai-seek") as HTMLInputElement | null;
  const label = document.getElementById("adofai-seek-time");
  if (!slider || !label) return;
  const max = scrubMax();
  slider.disabled = !state.chart;
  slider.max = String(max || 1);
  const shown = state.scrubbing ? Number(slider.value) : (state.active ? Math.max(0, ts || 0) : state.startAt);
  if (!state.scrubbing) slider.value = String(Math.min(max || 0, shown));
  label.textContent = formatTime(shown) + " / " + formatTime(max);
}

export function applyMenuOpen(): void {
  const box = document.getElementById("adofai-mod");
  const toggle = document.getElementById("adofai-toggle");
  if (!box || !toggle) return;
  box.classList.toggle("collapsed", !state.menuOpen);
  toggle.textContent = state.menuOpen ? "Hide" : "Show";
  try { localStorage.setItem("adofai-menu-open", state.menuOpen ? "1" : "0"); } catch { /* ignore */ }
}

export function showLoaded(): void {
  if (!state.chart) return;
  const holds = state.chart.notes.filter((n) => n.kind === "hold").length;
  const song = state.songName || state.chart.songFilename || "no song yet";
  setStatus(
    (state.chart.song || "Untitled") + "\n" +
    state.chart.notes.length + " notes, " + holds + " holds\n" +
    "Song: " + song + "\n" +
    "Start from Main mode, or choose this chart at the top of the Song mode list."
  );
  refreshSongButton();
  updateScrubber(state.active ? nowSafe() : state.startAt);
}

async function onLevel(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement;
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    setStatus("Reading " + file.name + "…");
    if (/\.zip$/i.test(file.name)) {
      const packed = pickLevelFiles(await unzip(await file.arrayBuffer()));
      state.chart = packed.chart;
      if (packed.ogg) {
        state.songBytes = packed.ogg.data;
        state.songName = packed.ogg.name;
        state.buffer = null;
      }
    } else {
      state.chart = buildTimeline(parseAdoFai(await file.text()));
    }
    await maybeDecode();
    showLoaded();
  } catch (err) {
    setStatus("Could not load level: " + (err instanceof Error ? err.message : String(err)));
  }
}

async function onSong(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement;
  const file = input.files && input.files[0];
  if (!file) return;
  state.songBytes = new Uint8Array(await file.arrayBuffer());
  state.songName = file.name;
  state.buffer = null;
  try {
    await maybeDecode();
    showLoaded();
  } catch (err) {
    setStatus("Could not decode song: " + (err instanceof Error ? err.message : String(err)));
  }
}

export function mountPanel(): void {
  if (document.getElementById("adofai-mod")) return;
  try {
    const saved = localStorage.getItem("adofai-menu-open");
    if (saved === "0") state.menuOpen = false;
  } catch { /* ignore */ }
  const box = document.createElement("div");
  box.id = "adofai-mod";
  box.innerHTML = [
    "<style>",
    "#adofai-mod{position:fixed;z-index:20;right:12px;bottom:64px;width:min(280px,calc(100vw - 24px));",
    "background:#fffffff2;color:#151515;border:1px solid #15151530;border-radius:10px;",
    "padding:10px 12px;font:13px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px #0002;",
    "max-height:calc(100vh - 100px);overflow-y:auto}",
    "#adofai-mod .head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
    "#adofai-mod h2{margin:0;font-size:14px}",
    "#adofai-mod #adofai-toggle{flex:0 0 auto;min-width:64px;padding:5px 8px}",
    "#adofai-mod.collapsed{width:auto;padding:8px 10px}",
    "#adofai-mod.collapsed #adofai-body{display:none}",
    "#adofai-mod label{display:flex;align-items:center;gap:8px;margin:6px 0}",
    "#adofai-mod input[type=file]{width:100%;font-size:12px}",
    "#adofai-mod .seek{display:block;margin:8px 0 2px}",
    "#adofai-mod input[type=range]{width:100%;margin:4px 0 0}",
    "#adofai-seek-time{display:block;margin-top:2px;color:#555;font-variant-numeric:tabular-nums}",
    "#adofai-mod .scroll{margin:8px 0 2px}",
    "#adofai-mod .scroll-row{display:flex;align-items:center;gap:6px;margin-top:4px}",
    "#adofai-mod #adofai-scroll{flex:1;min-width:0;margin:0}",
    "#adofai-mod #adofai-scroll-pct{width:58px;box-sizing:border-box;padding:3px 4px;border:1px solid #15151540;border-radius:5px;font:inherit;color:#151515;background:#fff}",
    "#adofai-mod .row{display:flex;gap:8px;margin-top:8px}",
    "#adofai-mod button{flex:1;border:0;border-radius:6px;background:#151515;color:#fff;padding:7px 8px;cursor:pointer}",
    "#adofai-mod button.sec{background:#ece7de;color:#151515}",
    "#adofai-mod #adofai-mute-sfx[aria-pressed=true]{background:#151515;color:#fff}",
    "#adofai-sfx.muted{opacity:.4}",
    "#adofai-sfx.muted label,#adofai-sfx.muted input{cursor:not-allowed}",
    "#adofai-status{margin-top:8px;color:#555;white-space:pre-wrap}",
    "body[data-m=play] #adofai-mod,body[data-m=wait] #adofai-mod{opacity:.28}",
    "body[data-m=play] #adofai-mod:hover,body[data-m=wait] #adofai-mod:hover{opacity:1}",
    "</style>",
    "<div class='head'><h2>ADOFAI import</h2><button id='adofai-toggle' class='sec' type='button'>Hide</button></div>",
    "<div id='adofai-body'>",
    "<label>Level zip / .adofai<input id='adofai-level' type='file' accept='.zip,.adofai,application/zip'></label>",
    "<label>Song .ogg / .wav<input id='adofai-song' type='file' accept='.ogg,.wav,audio/ogg,audio/wav,audio/wave,audio/x-wav'></label>",
    "<label><input id='adofai-nofail' type='checkbox'> No Fail</label>",
    "<label><input id='adofai-auto' type='checkbox'> Autoplay</label>",
    "<div class='row'><button id='adofai-mute-sfx' class='sec' type='button' aria-pressed='false'>Mute all SFX</button></div>",
    "<div id='adofai-sfx'>",
    "<label><input id='adofai-nail-sfx' type='checkbox' checked> Nail sounds</label>",
    "<label><input id='adofai-hammer-sfx' type='checkbox' checked> Hammer sounds</label>",
    "<label><input id='adofai-bg-sfx' type='checkbox' checked> Background sounds</label>",
    "</div>",
    "<div class='seek'>Song position<input id='adofai-seek' type='range' min='0' max='1' step='0.1' value='0' disabled><span id='adofai-seek-time'>0:00.0 / 0:00.0</span></div>",
    "<div class='scroll'><span id='adofai-scroll-label'>Scroll speed</span>",
    "<div class='scroll-row'><input id='adofai-scroll' type='range' min='" + SCROLL_SLIDER_MIN + "' max='" + SCROLL_SLIDER_MAX + "' step='5' value='100' aria-labelledby='adofai-scroll-label'>",
    "<input id='adofai-scroll-pct' type='number' min='" + SCROLL_MIN + "' max='" + SCROLL_MAX + "' step='1' value='100' aria-label='Scroll speed percentage'><span>%</span></div></div>",
    "<div class='row'><button id='adofai-clear' class='sec' type='button'>Clear chart</button></div>",
    "<div id='adofai-status'>Load a chart to play it in Kanaderu.</div>",
    "</div>"
  ].join("");
  document.body.appendChild(box);
  applyMenuOpen();
  for (const type of ["pointerdown", "pointerup", "click", "keydown", "keyup"]) {
    box.addEventListener(type, (e) => e.stopPropagation());
  }

  document.getElementById("adofai-toggle")!.addEventListener("click", () => {
    state.menuOpen = !state.menuOpen;
    applyMenuOpen();
  });
  document.getElementById("adofai-level")!.addEventListener("change", onLevel);
  document.getElementById("adofai-song")!.addEventListener("change", onSong);
  document.getElementById("adofai-nofail")!.addEventListener("change", (e) => {
    state.noFail = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("adofai-auto")!.addEventListener("change", (e) => {
    state.autoplay = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("adofai-nail-sfx")!.addEventListener("change", (e) => {
    state.nailSfx = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("adofai-hammer-sfx")!.addEventListener("change", (e) => {
    state.hammerSfx = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("adofai-bg-sfx")!.addEventListener("change", (e) => {
    state.bgSfx = (e.target as HTMLInputElement).checked;
  });
  document.getElementById("adofai-mute-sfx")!.addEventListener("click", () => setMuteSfx(!state.muteSfx));
  const scroll = document.getElementById("adofai-scroll") as HTMLInputElement;
  const scrollPct = document.getElementById("adofai-scroll-pct") as HTMLInputElement;
  try {
    const saved = localStorage.getItem("adofai-scroll-pct");
    if (saved) setScrollPct(saved);
  } catch { /* ignore */ }
  scroll.addEventListener("input", () => setScrollPct(scroll.value));
  scrollPct.addEventListener("input", () => {
    const n = Number(scrollPct.value);
    if (scrollPct.value !== "" && n >= SCROLL_MIN && n <= SCROLL_MAX) setScrollPct(n, true);
  });
  scrollPct.addEventListener("change", () => {
    setScrollPct(scrollPct.value === "" ? state.scrollPct : scrollPct.value);
  });
  const seek = document.getElementById("adofai-seek") as HTMLInputElement;
  seek.addEventListener("pointerdown", () => { state.scrubbing = true; });
  seek.addEventListener("input", () => {
    state.scrubbing = true;
    updateScrubber(Number(seek.value));
  });
  const finishSeek = () => {
    if (!state.scrubbing) return;
    state.scrubbing = false;
    seekTo(Number(seek.value));
  };
  seek.addEventListener("change", finishSeek);
  seek.addEventListener("pointerup", finishSeek);
  document.getElementById("adofai-clear")!.addEventListener("click", () => {
    state.chart = null;
    state.songBytes = null;
    state.buffer = null;
    state.songName = "";
    state.active = false;
    state.wantCustom = false;
    state.startAt = 0;
    state.scrubbing = false;
    stopSong();
    updateScrubber(0);
    refreshSongButton();
    setStatus("Chart cleared. Vanilla Kanaderu is active.");
  });
}
