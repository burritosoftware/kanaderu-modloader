import type { KanaderuApi } from "../../modloader/types.ts";
import { decode, songChartTime } from "./runtime/audio.ts";
import { nowSafe, scrubMax, seekTo, skipLeadIn } from "./runtime/clock.ts";
import { setScrollPct } from "./runtime/spawn.ts";
import { onChange, state, type ChangeListener } from "./runtime/state.ts";
import { isCustomSong } from "./start.ts";
import { registerSource } from "./song-list.ts";
import type { SongSource, SourceOptions } from "./types.ts";

// No argument tests the current run. An explicit song can also be
// classified during selection and results, when there is no active run.
function isCustomTrack(...args: [] | [unknown]): boolean {
  return args.length ? isCustomSong(args[0]) : state.active;
}

export function createService(api: KanaderuApi, signal: AbortSignal) {
  const owned = new Set<SongSource>();
  const subscriptions = new Set<() => void>();
  signal.addEventListener("abort", () => {
    for (const unsubscribe of subscriptions) unsubscribe();
    subscriptions.clear();
    for (const source of owned) source.dispose();
    owned.clear();
  }, { once: true });

  return {
    registerSource(options: SourceOptions): SongSource {
      if (signal.aborted) throw new Error("Cannot register a song after mod unload");
      const source = registerSource(api, options);
      owned.add(source);
      return {
        ...source,
        dispose() {
          owned.delete(source);
          source.dispose();
        }
      };
    },
    decode,
    sourceId: () => state.sourceId,
    chart: () => state.chart,
    isCustomTrack,
    active: () => isCustomTrack(),
    startAt: () => state.startAt,
    scrollPct: () => state.scrollPct,
    setScrollPct,
    seekTo,
    skipLeadIn,
    songChartTime,
    scrubMax,
    now: nowSafe,
    onChange(listener: ChangeListener) {
      if (signal.aborted) throw new Error("Cannot subscribe after mod unload");
      const stop = onChange(reason => listener(reason));
      subscriptions.add(stop);
      return () => {
        subscriptions.delete(stop);
        stop();
      };
    }
  };
}

export type CustomService = ReturnType<typeof createService>;
