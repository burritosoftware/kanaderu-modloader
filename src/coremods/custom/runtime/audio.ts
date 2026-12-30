import {
  getAc,
  getBusMus
} from "../../../hooking/api.ts";
import { validateDuration } from "../types.ts";
import { log } from "../log.ts";
import { captured, state } from "./state.ts";
import { refreshLastBoard } from "./spawn.ts";
import { nowSafe } from "./clock.ts";

type AudioCtor = typeof AudioContext & { __kanaderuWrapped?: boolean };

export function wrapAudioContexts(): void {
  wrapAudioContext("AudioContext");
  wrapAudioContext("webkitAudioContext");
}

function wrapAudioContext(name: "AudioContext" | "webkitAudioContext"): void {
  const Orig = window[name] as AudioCtor | undefined;
  if (!Orig || Orig.__kanaderuWrapped) return;
  const Wrapped = function (this: unknown, ...args: unknown[]) {
    const ctx = new Orig(...(args as ConstructorParameters<typeof AudioContext>));
    captured.ac = ctx;
    state.ac = ctx;
    return ctx;
  } as unknown as AudioCtor;
  Wrapped.prototype = Orig.prototype;
  Wrapped.__kanaderuWrapped = true;
  try { (window as unknown as Record<string, unknown>)[name] = Wrapped; } catch (err) {
    log.warn("Could not wrap", name, err);
  }
}

export function gameAc(): AudioContext | null {
  const live = getAc();
  if (live) return live;
  return state.ac || captured.ac;
}

export async function decode(bytes: Uint8Array | Blob): Promise<AudioBuffer | null> {
  const ctx = gameAc();
  if (!ctx) return null;
  return ctx.decodeAudioData(bytes instanceof Blob ? await bytes.arrayBuffer() : new Uint8Array(bytes).buffer);
}

let generation = 0;

export function startSong(ts: number): void {
  const ctx = gameAc();
  if (!ctx || state.songStarted) return;
  if (!state.buffer) {
    if (state.songBytes && !state.decoding) {
      state.decoding = true;
      const request = generation;
      decode(state.songBytes).then((buffer) => {
        if (generation !== request || !buffer) return;
        validateDuration(buffer.duration / (state.chart?.pitch ?? 1));
        state.buffer = buffer;
        refreshLastBoard();
        if (state.active) startSong(nowSafe());
      }).catch((err) => {
        if (generation !== request) return;
        state.songBytes = null;
        log.error("Could not decode song during playback", err);
      }).finally(() => {
        if (generation === request) state.decoding = false;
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
  generation++;
  state.decoding = false;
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
