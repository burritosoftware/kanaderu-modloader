import {
  getAc,
  getBusMus
} from "../../../hooking/api.ts";
import { log } from "../log.ts";
import { captured, state } from "./state.ts";
import { refreshLastBoard } from "./spawn.ts";
import { nowSafe } from "./clock.ts";

type AudioCtor = typeof AudioContext & { __adofaiWrapped?: boolean };

export function wrapAudioContexts(): void {
  wrapAudioContext("AudioContext");
  wrapAudioContext("webkitAudioContext");
}

function wrapAudioContext(name: "AudioContext" | "webkitAudioContext"): void {
  const Orig = window[name] as AudioCtor | undefined;
  if (!Orig || Orig.__adofaiWrapped) return;
  const Wrapped = function (this: unknown, ...args: unknown[]) {
    const ctx = new Orig(...(args as ConstructorParameters<typeof AudioContext>));
    captured.ac = ctx;
    state.ac = ctx;
    return ctx;
  } as unknown as AudioCtor;
  Wrapped.prototype = Orig.prototype;
  Wrapped.__adofaiWrapped = true;
  try { (window as unknown as Record<string, unknown>)[name] = Wrapped; } catch (err) {
    log.warn("Could not wrap", name, err);
  }
}

export function gameAc(): AudioContext | null {
  const live = getAc();
  if (live) return live;
  return state.ac || captured.ac;
}

export async function decodeSong(): Promise<AudioBuffer | null> {
  if (!state.songBytes) return null;
  const ctx = gameAc();
  if (!ctx) return null;
  state.ac = ctx;
  const copy = state.songBytes.buffer.slice(
    state.songBytes.byteOffset,
    state.songBytes.byteOffset + state.songBytes.byteLength
  );
  state.buffer = await ctx.decodeAudioData(copy as ArrayBuffer);
  refreshLastBoard();
  return state.buffer;
}

export function startSong(ts: number): void {
  const ctx = gameAc();
  if (!ctx || state.songStarted) return;
  if (!state.buffer) {
    if (state.songBytes && !state.decoding) {
      state.decoding = true;
      decodeSong().then(() => {
        state.decoding = false;
        startSong(nowSafe());
      }).catch((err) => {
        state.decoding = false;
        log.error("Could not decode song during playback", err);
      });
    }
    return;
  }
  if (ctx.state !== "running") ctx.resume().catch(() => 0);
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = state.buffer;
  src.playbackRate.value = state.chart ? state.chart.pitch : 1;
  gain.gain.value = state.chart ? state.chart.volume : 1;
  src.connect(gain);
  try { gain.connect(getBusMus() || ctx.destination); }
  catch { gain.connect(ctx.destination); }
  const pitch = state.chart ? state.chart.pitch : 1;
  const when = ctx.currentTime - ts;
  try {
    if (when >= ctx.currentTime - 0.01) {
      src.start(when);
      state.songChart0 = 0;
      state.songCtx0 = when;
    } else {
      src.start(ctx.currentTime, Math.max(0, ts) * pitch);
      state.songChart0 = Math.max(0, ts);
      state.songCtx0 = ctx.currentTime;
    }
  } catch {
    src.start();
    state.songChart0 = Math.max(0, ts);
    state.songCtx0 = ctx.currentTime;
  }
  state.source = src;
  state.songStarted = true;
}

export function songChartTime(): number | null {
  const ctx = gameAc();
  if (!ctx || !state.songStarted) return null;
  if (ctx.currentTime < state.songCtx0) return 0;
  return state.songChart0 + (ctx.currentTime - state.songCtx0);
}

export function stopSong(): void {
  if (state.source) {
    try { state.source.stop(); } catch { /* already stopped */ }
  }
  state.source = null;
  state.songStarted = false;
}

export function songDuration(): number {
  if (!state.buffer) return 0;
  const pitch = state.chart && state.chart.pitch ? state.chart.pitch : 1;
  return state.buffer.duration / pitch;
}

export async function maybeDecode(): Promise<void> {
  if (state.songBytes) await decodeSong();
}
