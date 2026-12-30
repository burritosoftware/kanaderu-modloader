import type { KanaderuApi } from "../../../modloader/types.ts";
import { t, type LocInput, type LocVars } from "../../../i18n/index.ts";
import { buildTimeline, parseAdoFai, pickLevelFiles, unzip } from "../chart/index.ts";
import { log } from "../log.ts";
import { maybeDecode, stopSong } from "../runtime/audio.ts";
import { clearSession, loadSession, saveSession } from "../runtime/persist.ts";
import { notifyImporter, state } from "../runtime/state.ts";

const LEVEL_ID = "adofai-level";
const SONG_ID = "adofai-song";
const STATUS_ID = "adofai-status";
const DIALOG_ID = "adofai-import";
const OPEN_ID = "adofai-import-open";

let mounted = false;
let dialog: HTMLElement | null = null;
let openButton: HTMLButtonElement | null = null;
let statusText: LocInput = "Load a chart, then pick it from the Song mode list.";
let statusVars: LocVars | undefined;

function errorText(err: unknown): string {
  return t(err instanceof Error ? err.message : String(err));
}

function paintStatus(): void {
  const el = document.getElementById(STATUS_ID);
  if (el) el.textContent = t(statusText, statusVars);
}

export function setStatus(text: LocInput, vars?: LocVars): void {
  statusText = text;
  statusVars = vars;
  paintStatus();
}

export function showLoaded(): void {
  if (!state.chart) return;
  const holds = state.chart.notes.filter((n) => n.kind === "hold").length;
  const song = state.songName || state.chart.songFilename || t("no song yet");
  setStatus(
    "{title}\n{count} notes, {holds} holds\nSong: {song}\nChoose this chart at the top of the Song mode list.",
    {
      title: state.chart.song || t("Untitled"),
      count: state.chart.notes.length,
      holds,
      song
    }
  );
  notifyImporter();
}

function chartSummary(): string {
  if (!state.chart) return "no chart";
  const holds = state.chart.notes.filter((n) => n.kind === "hold").length;
  return (state.chart.song || "Untitled") + ", " + state.chart.notes.length + " notes, " + holds + " holds";
}

async function persistCurrent(): Promise<void> {
  try {
    if (!state.chart) {
      await clearSession();
      return;
    }
    const bytes = state.songBytes
      ? state.songBytes.buffer.slice(state.songBytes.byteOffset, state.songBytes.byteOffset + state.songBytes.byteLength)
      : null;
    await saveSession({
      chart: state.chart,
      songName: state.songName,
      songBytes: bytes as ArrayBuffer | null
    });
  } catch (err) {
    log.error("Could not persist the loaded chart", err);
  }
}

export async function restoreSession(): Promise<void> {
  try {
    const saved = await loadSession();
    if (!saved || !saved.chart) return;
    state.chart = saved.chart;
    state.songName = saved.songName || "";
    state.songBytes = saved.songBytes ? new Uint8Array(saved.songBytes) : null;
    state.buffer = null;
    await maybeDecode();
    showLoaded();
    log.info("Restored saved chart", chartSummary(), state.songName ? "song " + state.songName : "no song");
  } catch (err) {
    setStatus("Could not restore the saved chart.");
    log.error("Could not restore the saved chart", err);
  }
}

export async function loadChartText(text: string): Promise<void> {
  state.chart = buildTimeline(parseAdoFai(text));
  await maybeDecode();
  await persistCurrent();
  showLoaded();
  log.info("Loaded chart", chartSummary());
}

export async function loadSongBytes(bytes: Uint8Array | ArrayBuffer, name?: string): Promise<void> {
  state.songBytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  state.songName = name || "song.ogg";
  state.buffer = null;
  await maybeDecode();
  await persistCurrent();
  showLoaded();
  const decoded = state.buffer as AudioBuffer | null;
  log.info("Loaded song", state.songName, decoded ? decoded.duration.toFixed(2) + "s" : "decode pending");
}

async function onLevel(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement;
  const file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  try {
    setStatus("Reading {name}…", { name: file.name });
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
    await persistCurrent();
    showLoaded();
    log.info("Loaded level", file.name, chartSummary(), packedSongName());
  } catch (err) {
    setStatus("Could not load level: {error}", { error: errorText(err) });
    log.error("Could not load level", file.name, err);
  }
}

function packedSongName(): string {
  return state.songName ? "song " + state.songName : "no song";
}

async function onSong(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement;
  const file = input.files && input.files[0];
  input.value = "";
  if (!file) return;
  try {
    await loadSongBytes(await file.arrayBuffer(), file.name);
  } catch (err) {
    setStatus("Could not decode song: {error}", { error: errorText(err) });
    log.error("Could not decode song", file.name, err);
  }
}

export async function clearChart(): Promise<void> {
  state.chart = null;
  state.songBytes = null;
  state.buffer = null;
  state.songName = "";
  state.active = false;
  state.wantCustom = false;
  state.startAt = 0;
  stopSong();
  try {
    await clearSession();
  } catch (err) {
    log.error("Could not clear the saved chart", err);
  }
  notifyImporter();
  setStatus("Chart cleared. Vanilla Kanaderu is active.");
  log.info("Cleared chart and song");
}

function setButtonLabel(id: string, label: string): void {
  const button = document.getElementById(id);
  if (button) button.textContent = label;
}

export function refreshImportUi(): void {
  if (openButton) openButton.textContent = "ADOFAI";
  const heading = dialog?.querySelector("p");
  if (heading) heading.textContent = t("ADOFAI chart");
  setButtonLabel("adofai-load-level", t("Load level"));
  setButtonLabel("adofai-load-song", t("Load song"));
  setButtonLabel("adofai-clear", t("Clear chart"));
  setButtonLabel("adofai-import-close", t("Close"));
  if (state.chart && typeof statusText === "string" && statusText.startsWith("{title}")) {
    showLoaded();
    return;
  }
  paintStatus();
}

export function refreshImportButton(): void {
  refreshImportUi();
}

export function mountImportUi(api: KanaderuApi): void {
  if (mounted) return;

  if (!openButton) {
    openButton = api.ui.cloneFooterButton("ADOFAI", OPEN_ID);
    openButton.addEventListener("click", () => {
      if (dialog) api.ui.openDialog(dialog);
    });
    api.ui.insertFooterButton(openButton);
  }

  const parts = api.ui.cloneDialog(DIALOG_ID, t("ADOFAI chart"));
  dialog = parts.box;

  const loadLevel = api.ui.cloneButton(t("Load level"), "adofai-load-level");
  const loadSong = api.ui.cloneButton(t("Load song"), "adofai-load-song");
  const clear = api.ui.cloneButton(t("Clear chart"), "adofai-clear");
  const status = api.ui.statusText(STATUS_ID);
  statusText = state.chart
    ? statusText
    : "Load a chart, then pick it from the Song mode list.";
  statusVars = undefined;
  const levelInput = api.ui.hiddenFileInput(LEVEL_ID, ".zip,.adofai,application/zip");
  const songInput = api.ui.hiddenFileInput(SONG_ID, ".ogg,.wav,audio/ogg,audio/wav,audio/wave,audio/x-wav");

  const loadRow = document.createElement("div");
  loadRow.className = "bt";
  loadRow.append(loadLevel, loadSong);
  const clearRow = document.createElement("div");
  clearRow.className = "bt";
  clearRow.style.marginTop = "10px";
  clearRow.appendChild(clear);
  status.style.marginTop = "12px";
  parts.body.append(loadRow, clearRow, status, levelInput, songInput);

  const close = api.ui.cloneButton(t("Close"), "adofai-import-close");
  close.classList.add("k");
  close.addEventListener("click", () => { if (dialog) api.ui.closeDialog(dialog); });
  parts.actions.appendChild(close);

  loadLevel.addEventListener("click", () => levelInput.click());
  loadSong.addEventListener("click", () => songInput.click());
  clear.addEventListener("click", () => { void clearChart(); });
  levelInput.addEventListener("change", (event) => { void onLevel(event); });
  songInput.addEventListener("change", (event) => { void onSong(event); });
  mounted = true;
  if (state.chart) showLoaded();
  else paintStatus();
}

export function unmountImportUi(): void {
  dialog?.remove();
  openButton?.remove();
  dialog = null;
  openButton = null;
  mounted = false;
}
