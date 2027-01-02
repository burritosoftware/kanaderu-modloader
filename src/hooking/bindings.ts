/**
 * Kanaderu page bindings.
 *
 * These names live in the game document's classic-script scope. `function`
 * declarations are assignable globals. `let` bindings are not `window`
 * properties. `const` values can be read or called, but not replaced.
 *
 * Other modules must go through this file instead of naming game identifiers.
 */

import type {
  GameBoard,
  GameDebug,
  GameHammer,
  GameNote,
  GameObject3D,
  GamePicture,
  NailGeo,
  NailSpec,
  PauseState
} from "./types.ts";
import { LET_BINDINGS } from "./catalog.ts";
import { readLive, writeLet } from "./live.ts";

export { GAME_DOM } from "./dom.ts";
export {
  CONST_BINDINGS,
  EXTRA_BINDINGS,
  HOOK_NAMES,
  LET_BINDINGS,
  PAGE_BINDINGS,
  REQUIRED_HOOKS
} from "./catalog.ts";

export function getBinding(name: string): unknown {
  return readLive(name);
}

export function setBinding(name: string, value: unknown): boolean {
  if (!(LET_BINDINGS as readonly string[]).includes(name)) return false;
  return writeLet(name, value);
}

export function callBinding(name: string, ...args: unknown[]): unknown {
  const fn = readLive(name);
  if (typeof fn !== "function") return undefined;
  return (fn as (...callArgs: unknown[]) => unknown)(...args);
}

export const SFX_KEYS = {
  nail: /^(t|k|g)\d*$/,
  nailExact: new Set(["tk", "gu", "pon", "pf", "bl", "cy", "gn"]),
  hammer: new Set(["dent", "crack", "bent", "boom", "wood", "cb"])
} as const;

export function gameReady(): boolean {
  try {
    return !!window.__k && typeof tick === "function";
  } catch {
    return false;
  }
}

export function debugApi(): Window["__k"] {
  return window.__k;
}

export function gameHud(): void {
  try {
    if (typeof ui === "function") ui();
    else if (typeof window.ui === "function") window.ui();
  } catch {
    // The HUD helper is optional during title transitions.
  }
}

export function markDebugUsed(): void {
  try { dbg.used = true; } catch { /* ranking flag is best-effort */ }
}

export function getDebug(): GameDebug | undefined {
  try { return dbg; } catch { return undefined; }
}

export function getMode(): string {
  try { return mode; } catch { return "title"; }
}

export function setMode(value: string): void {
  mode = value;
}

export function getNotes(): GameNote[] {
  return notes;
}

export function setNotes(value: GameNote[]): void {
  notes = value;
}

export function getBoards(): GameBoard[] {
  return boards;
}

export function setBoards(value: GameBoard[]): void {
  boards = value;
}

export function getNextB(): number {
  return nextB;
}

export function setNextB(value: number): void {
  nextB = value;
}

export function getLines(): GameObject3D[] | null {
  try { return lines; } catch { return null; }
}

export function getHams(): GameHammer[] {
  return hams;
}

export function getAc(): AudioContext | null {
  try { return ac; } catch { return null; }
}

export function setT0(value: number): void {
  t0 = value;
}

export function setSimT(value: number): void {
  simT = value;
}

export function setClkA(value: number): void {
  clkA = value;
}

export function setClkP(value: number): void {
  clkP = value;
}

export function setLatV(value: number): void {
  latV = value;
}

export function getPz(): PauseState | null {
  try { return pz; } catch { return null; }
}

export function setPz(value: PauseState | null): void {
  pz = value;
}

export function getMade(): number {
  return made;
}

export function setMade(value: number): void {
  made = value;
}

export function getTm(): number {
  try { return tm; } catch { return 0; }
}

export function setPopAt(value: number): void {
  popAt = value;
}

export function setCur(value: number): void {
  cur = value;
}

export function getStreak(): number {
  try { return typeof streak === "number" ? streak : 0; } catch { return 0; }
}

export function stockSongActive(): boolean {
  try { return typeof SONG !== "undefined" && !!SONG; } catch { return false; }
}

export function getSong(): unknown {
  try { return SONG; } catch { return null; }
}

export function callStopDrum(): void {
  if (typeof stopDrum === "function") stopDrum();
}

export function setSong(value: unknown): void {
  SONG = value;
}

export function addSongClass(): void {
  if (typeof MED !== "undefined") MED = false;
  try { document.body.classList.remove("med"); } catch { /* older pages */ }
  try { document.body.classList.add("song"); } catch { /* ignore */ }
}

export function setFresh(value: boolean): void {
  try { fresh = value; } catch { /* ignore */ }
}

export function setSongLast(value: unknown): void {
  try { songLast = value; } catch { /* ignore */ }
}

export function hideSongBox(): void {
  try {
    const box = document.getElementById("sgb");
    if (box) box.hidden = true;
  } catch { /* ignore */ }
}

export function clearStockSong(): void {
  try { SONG = null; } catch { /* song mode may be absent on older pages */ }
  try { document.body.classList.remove("song"); } catch { /* ignore */ }
}

export function getSongH(): number {
  try { return typeof songH === "number" ? songH : 0; } catch { return 0; }
}

export function hideSongRanking(): void {
  try { if (typeof songRk === "function") songRk(0); } catch { /* ignore */ }
}

export function getBusMus(): AudioNode | undefined {
  try { return busMus; } catch { return undefined; }
}

export function calibrationActive(): boolean {
  try { return typeof cal !== "undefined" && !!cal; } catch { return false; }
}

export function getPic(): GamePicture | undefined {
  try { return pic; } catch { return undefined; }
}

export function getSpb(): number {
  return SPB;
}

export function getMd(): { L: number; life: number; ahead: number } {
  return MD;
}

export function getBb(): number {
  return BB;
}

export function lastPicture(): number | undefined {
  try {
    if (typeof LASTP === "number") return LASTP;
    if (typeof TOP === "number") return TOP;
  } catch { /* ignore */ }
  return undefined;
}

export function three(): typeof THREE {
  return THREE;
}

export function getNailG(): Record<number, NailGeo> {
  return nailG;
}

export function getNt(): NailSpec[] {
  return NT;
}

export function getMn(): unknown[] {
  return MN;
}

export function getMh(): unknown[] {
  return MH;
}

export function getOldN(): NailGeo {
  return OLDN;
}

export function getOld(): number {
  return OLD;
}

export function getFat(): number {
  return FAT;
}

export function readNow(): number {
  return now();
}

export function readLatency(): number {
  try { return typeof latency === "function" ? latency() : 0; } catch { return 0; }
}

export function readBpmOf(i: number, fallback: number): number {
  try { return typeof bpmOf === "function" ? bpmOf(i) : fallback; } catch { return fallback; }
}

export function readNsOf(i: number, fallback: number): number {
  try { return typeof nsOf === "function" ? nsOf(i) : fallback; } catch { return fallback; }
}

export function readEasy(i: number): number {
  try { return typeof easy === "function" ? easy(i) : 1; } catch { return 1; }
}

export function callFreeRow(board: GameBoard): void {
  freeRow(board);
}

export function callGunOn(note: GameNote, hammer: GameHammer["u"]): void {
  gunOn(note, note.tp, hammer, "custom-auto");
}

export function callDrive(note: GameNote, ts: number, hammer: GameHammer["u"], ez: number): void {
  drive(note, ts, hammer, ez);
}

export function callPullOn(note: GameNote, ts: number): void {
  pullOn(note, ts);
}

export function callPoseHammer(dt: number, ts: number): void {
  poseHammer(dt, ts);
}

export function callHeldOff(): void {
  try { if (typeof heldOff === "function") heldOff(); } catch { /* ignore */ }
}

export function callScBoard(i: number): void {
  try { if (typeof scBoard === "function") scBoard(i); } catch { /* ignore */ }
}

export function callPicGo(stage: number, dur: number): void {
  try { if (typeof picGo === "function") picGo(stage, dur); } catch { /* ignore */ }
}

export function callPicReset(stage: number): void {
  try { if (typeof picReset === "function") picReset(stage); } catch { /* ignore */ }
}

export function callSetBack(sky: unknown): void {
  try { if (typeof setBack === "function") setBack(sky); } catch { /* ignore */ }
}

export function readPlaceSky(stage: number): unknown {
  try { return typeof placeSky === "function" ? placeSky(stage) : ""; } catch { return ""; }
}

export function callRnd(): number {
  try { return rnd(); } catch { return Math.random(); }
}

export function callDent(mesh: unknown, x: number, z: number, r: number, deep: number): void {
  dent(mesh, x, z, r, deep);
}

export function currentPlan(): typeof plan { return plan; }
export function replacePlan(fn: typeof plan): void { plan = fn; }
export function currentChart(): typeof chart { return chart; }
export function replaceChart(fn: typeof chart): void { chart = fn; }
export function currentAddRow(): typeof addRow { return addRow; }
export function replaceAddRow(fn: typeof addRow): void { addRow = fn; }
export function currentGrow(): typeof grow { return grow; }
export function replaceGrow(fn: typeof grow): void { grow = fn; }
export function currentTick(): typeof tick { return tick; }
export function replaceTick(fn: typeof tick): void { tick = fn; }
export function currentDrum(): typeof drum { return drum; }
export function replaceDrum(fn: typeof drum): void { drum = fn; }
export function currentStart(): typeof start { return start; }
export function replaceStart(fn: typeof start): void { start = fn; }
export function currentBuildRun(): typeof buildRun { return buildRun; }
export function replaceBuildRun(fn: typeof buildRun): void { buildRun = fn; }
export function currentHurt(): typeof hurt { return hurt; }
export function replaceHurt(fn: typeof hurt): void { hurt = fn; }
export function currentSnap(): typeof snap { return snap; }
export function replaceSnap(fn: typeof snap): void { snap = fn; }
export function currentFinish(): typeof finish { return finish; }
export function replaceFinish(fn: typeof finish): void { finish = fn; }
export function currentAudioOn(): typeof audioOn { return audioOn; }
export function replaceAudioOn(fn: typeof audioOn): void { audioOn = fn; }
export function currentAudioFresh(): typeof audioFresh { return audioFresh; }
export function replaceAudioFresh(fn: typeof audioFresh): void { audioFresh = fn; }
export function currentPauseRun(): typeof pauseRun { return pauseRun; }
export function replacePauseRun(fn: typeof pauseRun): void { pauseRun = fn; }
export function currentResumeRun(): typeof resumeRun { return resumeRun; }
export function replaceResumeRun(fn: typeof resumeRun): void { resumeRun = fn; }
export function currentHit(): typeof hit { return hit; }
export function replaceHit(fn: typeof hit): void { hit = fn; }
export function currentToTitle(): typeof toTitle { return toTitle; }
export function replaceToTitle(fn: typeof toTitle): void { toTitle = fn; }
export function currentLabel(): typeof label { return label; }
export function replaceLabel(fn: typeof label): void { label = fn; }
export function currentBoardDone(): typeof boardDone { return boardDone; }
export function replaceBoardDone(fn: typeof boardDone): void { boardDone = fn; }

// lineXof is a page const. Translate only the board lookup made by
// strikeAt. The original planks, note coordinates and hit times stay intact.
export function withStrikePosition<T>(ts: number, x: number, next: () => T): T {
  if (typeof lineXof !== "function" || !boards.length) return next();
  const offset = x - lineXof(ts);
  if (Math.abs(offset) < 1e-8) return next();
  const original = boards;
  const shifted = original.map(b => ({ ...b, x: b.x + offset }));
  boards = shifted;
  try { return next(); }
  finally { if (boards === shifted) boards = original; }
}

export function currentStrikeAt(): typeof strikeAt {
  return typeof strikeAt === "function" ? strikeAt : undefined;
}

export function replaceStrikeAt(fn: NonNullable<typeof strikeAt>): void {
  strikeAt = fn;
}

export function currentReleaseAt(): typeof releaseAt {
  return typeof releaseAt === "function" ? releaseAt : undefined;
}

export function replaceReleaseAt(fn: NonNullable<typeof releaseAt>): void {
  releaseAt = fn;
}

export function currentGood(): typeof good {
  return typeof good === "function" ? good : undefined;
}

export function replaceGood(fn: NonNullable<typeof good>): void {
  good = fn;
}

export function currentBad(): typeof bad {
  return typeof bad === "function" ? bad : undefined;
}

export function replaceBad(fn: NonNullable<typeof bad>): void {
  bad = fn;
}

export function currentShoot(): typeof shoot {
  return typeof shoot === "function" ? shoot : undefined;
}

export function replaceShoot(fn: NonNullable<typeof shoot>): void {
  shoot = fn;
}

export function currentSongList(): typeof songList | null {
  try { return typeof songList === "function" ? songList : null; } catch { return null; }
}

export function replaceSongList(fn: (h?: number) => unknown): void {
  songList = fn;
}

export function currentSongGo(): ((song: unknown) => unknown) | null {
  try { return typeof songGo === "function" ? songGo : null; } catch { return null; }
}

export function replaceSongGo(fn: (song: unknown) => unknown): void {
  songGo = fn;
}

export function currentSongRk() {
  return typeof songRk === "function" ? songRk : undefined;
}

export function replaceSongRk(fn: (on: number) => unknown): void {
  songRk = fn;
}

export function currentRkNote() {
  return typeof rkNote === "function" ? rkNote : undefined;
}

export function replaceRkNote(fn: (on: boolean) => void): void {
  rkNote = fn;
}

// Native songEnd checks cnt.sc > 0 independently of dbg.used before
// writing songBest and calling SBRank.run/report. The result breakdown
// reads the judgement counts, and the displayed score is already painted.
export function withUnrankedSongResult(next: () => unknown): unknown {
  if (typeof cnt === "undefined" || !cnt) return next();
  const original = cnt;
  const result = { ...original, sc: 0 };
  cnt = result;
  try { return next(); }
  finally { if (cnt === result) cnt = original; }
}

export function currentSongEnd(): (() => unknown) | null {
  try { return typeof songEnd === "function" ? songEnd : null; } catch { return null; }
}

export function replaceSongEnd(fn: () => unknown): void {
  songEnd = fn;
}

export function callSongEnd(): unknown {
  try { return typeof songEnd === "function" ? songEnd() : undefined; } catch { return undefined; }
}

export function readGameLang(): string | null {
  try {
    if (typeof LANG === "string" && LANG) return LANG;
  } catch {
    // LANG is assigned on self in the game head.
  }
  try {
    const value = (window as Window & { LANG?: unknown }).LANG;
    return typeof value === "string" && value ? value : null;
  } catch {
    return null;
  }
}

export function currentI18nDom(): (() => void) | null {
  try { return typeof i18nDom === "function" ? i18nDom : null; } catch { return null; }
}

export function replaceI18nDom(fn: () => void): void {
  i18nDom = fn;
}

export function callGrow(ts: number): void {
  grow(ts);
}

export function callAddRow(i: number): GameBoard {
  return addRow(i);
}

export function callStart(h?: number): unknown {
  return start(h);
}

export function callFinish(c?: boolean): unknown {
  return finish(c);
}

export function callPauseRun(): unknown {
  return pauseRun();
}

export function callAudioOn(): void {
  audioOn();
}

export function callLabel(): unknown {
  return label();
}

export function callToTitle(): unknown {
  return toTitle();
}

export function callSongGo(song: unknown): unknown {
  try { return typeof songGo === "function" ? songGo(song) : undefined; } catch { return undefined; }
}

declare global {
  interface Window {
    __k?: {
      t?: number;
      mode?: string;
      start?: (h?: number) => unknown;
      notes?: () => GameNote[];
    };
    ui?: () => void;
    __adofaiMod?: unknown;
    __kanaderuAdoFaiLoader?: boolean;
    __kanaderuModLoader?: boolean;
    __kanaderuModLoaderPage?: boolean;
    __kanaderu?: unknown;
    __kanaderuPending?: unknown[];
    __kanaderuDisabled?: string[];
    webkitAudioContext?: typeof AudioContext;
  }
}
