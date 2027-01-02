import type { KanaderuApi } from "../../../modloader/types.ts";
import { t, type LocInput, type LocVars } from "../../../i18n/index.ts";
import { STRINGS } from "../../../i18n/strings.ts";
import { buildTimeline, parseAdoFai, pickLevelFiles, unzip } from "../chart/index.ts";
import { log } from "../log.ts";
import { commitImport, decodeSong, state, type ImportData } from "../service.ts";
import { clearSession, loadSession, saveSession } from "../runtime/persist.ts";

const LEVEL_ID = "adofai-level";
const SONG_ID = "adofai-song";
const STATUS_ID = "adofai-status";
const DIALOG_ID = "adofai-import";
const OPEN_ID = "adofai-import-open";

let mounted = false;
let dialog: HTMLElement | null = null;
let openButton: HTMLButtonElement | null = null;
let stopFooterPlace: (() => void) | null = null;
let statusText: LocInput = "Load a chart, then pick it from the Song mode list.";
let statusVars: LocVars | undefined;

function showError(err: unknown, audio: boolean): void {
  const reason = err instanceof Error ? err.message : String(err);
  const fallback = audio ? "Invalid or unsupported audio file" : "Invalid or unsupported level file";
  const error = Object.prototype.hasOwnProperty.call(STRINGS, reason) ? reason : fallback;
  setStatus(audio ? "Could not decode song: {error}" : "Could not load level: {error}", { error });
}

function paintStatus(): void {
  const el = document.getElementById(STATUS_ID);
  if (!el) return;
  const vars = statusVars?.error ? { ...statusVars, error: t(String(statusVars.error)) } : statusVars;
  el.textContent = t(statusText, vars);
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

// Separate files may be selected concurrently. Newer choices supersede
// older reads of the same kind, even when the older decode finishes last.
let levelRevision = 0;
let audioRevision = 0;

function invalidateImports(): void {
  levelRevision++;
  audioRevision++;
}

export async function restoreSession(): Promise<void> {
  if (state.chart || state.songBytes) return;
  const level = levelRevision;
  const audio = audioRevision;
  const current = () => mounted && level === levelRevision && audio === audioRevision;
  try {
    const saved = await loadSession();
    if (!current() || !saved?.chart) return;
    const songBytes = saved.songBytes ? new Uint8Array(saved.songBytes) : null;
    const buffer = songBytes ? await decodeSong(songBytes) : null;
    if (!current()) return;
    commitImport({ chart: saved.chart, songName: saved.songName || "", songBytes, buffer });
    showLoaded();
    log.info("Restored saved chart", chartSummary(), state.songName ? "song " + state.songName : "no song");
  } catch (err) {
    if (!current()) return;
    setStatus("Could not restore the saved chart.");
    log.error("Could not restore the saved chart", err);
  }
}

async function saveImport(changes: Partial<ImportData>): Promise<void> {
  commitImport(changes);
  showLoaded();
  await persistCurrent();
}

export async function loadChartText(text: string): Promise<void> {
  levelRevision++;
  await saveImport({ chart: buildTimeline(parseAdoFai(text)) });
  log.info("Loaded chart", chartSummary());
}

async function importAudio(bytes: Uint8Array, name: string, request: number): Promise<void> {
  if (request !== audioRevision) return;
  const buffer = await decodeSong(bytes);
  if (request !== audioRevision) return;
  await saveImport({ songBytes: bytes, songName: name, buffer });
  log.info("Loaded song", name, buffer ? buffer.duration.toFixed(2) + "s" : "decode pending");
}

export function loadSongBytes(bytes: Uint8Array | ArrayBuffer, name?: string): Promise<void> {
  return importAudio(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), name || "song.ogg", ++audioRevision);
}

async function onLevel(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  const level = ++levelRevision;
  const audio = audioRevision;
  try {
    setStatus("Reading {name}…", { name: file.name });
    if (/\.zip$/i.test(file.name)) {
      const files = await unzip(await file.arrayBuffer());
      if (level !== levelRevision) return;
      const { chart, ogg } = pickLevelFiles(files);
      if (ogg && audio === audioRevision) {
        const request = ++audioRevision;
        const buffer = await decodeSong(ogg.data);
        if (level !== levelRevision) return;
        if (request === audioRevision) {
          await saveImport({ chart, songBytes: ogg.data, songName: ogg.name, buffer });
          return;
        }
      }
      await saveImport({ chart });
    } else {
      const text = await file.text();
      if (level !== levelRevision) return;
      await saveImport({ chart: buildTimeline(parseAdoFai(text)) });
    }
    log.info("Loaded level", file.name, chartSummary());
  } catch (err) {
    if (level !== levelRevision) return;
    showError(err, false);
    log.error("Could not load level", file.name, err);
  }
}

async function onSong(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  const request = ++audioRevision;
  try {
    await importAudio(new Uint8Array(await file.arrayBuffer()), file.name, request);
  } catch (err) {
    if (request !== audioRevision) return;
    showError(err, true);
    log.error("Could not decode song", file.name, err);
  }
}

export async function clearChart(): Promise<void> {
  invalidateImports();
  commitImport({ chart: null, songBytes: null, buffer: null, songName: "" });
  setStatus("Chart cleared. Vanilla Kanaderu is active.");
  try {
    await clearSession();
  } catch (err) {
    log.error("Could not clear the saved chart", err);
  }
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

export function openImportUi(api: KanaderuApi): void {
  if (dialog) api.ui.openDialog(dialog);
}

export function mountImportUi(api: KanaderuApi): void {
  if (mounted) return;

  if (!openButton) {
    openButton = api.ui.cloneFooterButton("ADOFAI", OPEN_ID);
    openButton.addEventListener("click", () => openImportUi(api));
    api.ui.insertFooterButton(openButton);
    placeImportButton(api);
    if (typeof MutationObserver === "function" && document.body) {
      const observer = new MutationObserver(() => placeImportButton(api));
      observer.observe(document.body, { attributes: true, attributeFilter: ["data-m"] });
      stopFooterPlace = () => observer.disconnect();
    }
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

  const loadRow = api.ui.buttonRow();
  loadRow.append(loadLevel, loadSong);
  const clearRow = api.ui.buttonRow();
  clearRow.append(clear);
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

function placeImportButton(api: KanaderuApi): void {
  if (!openButton) return;
  const title = api.getMode() === "title";
  openButton.hidden = !title;
  if (!title && dialog && !dialog.hidden) api.ui.closeDialog(dialog);
}

export function unmountImportUi(): void {
  invalidateImports();
  stopFooterPlace?.();
  stopFooterPlace = null;
  dialog?.remove();
  openButton?.remove();
  dialog = null;
  openButton = null;
  mounted = false;
}
