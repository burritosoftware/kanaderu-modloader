# Custom song loaders and editor previews

[Guide index](README.md) · [Input types](../src/coremods/custom/types.ts) · [Service](../src/coremods/custom/service.ts) · [Row management](../src/coremods/custom/song-list.ts)

The required `custom` mod manages Song mode rows, difficulty, Again, audio, scrolling, seeking and results. Your mod owns file selection, format conversion, metadata, validation and persistence. The built-in [ADOFAI importer](../src/coremods/adofai/service.ts) is one consumer. You can disable it and still use every feature below.

## Create one or several entries

Get `api.use("custom")` inside `load(api)`. Call `registerSource` once per row. Each returned handle owns a single chart and optional audio. A mod can keep a map of handles by project or level ID. For example, inside a JavaScript mod's load callback, with `cleanup` declared in outer scope and called by `unload()`, use the following pattern.

~~~js
const custom = api.use("custom");
if (!custom?.registerSource) throw new Error("Update Kanaderu Modloader");

const rows = new Map();
for (const slot of ["draft", "published"]) {
  const entry = custom.registerSource({
    id: "my-editor-" + slot,
    title: slot === "draft" ? "Draft" : "Published",
    hint: "Open editor",
    onEmpty: () => api.use("my-editor")?.open(slot)
  });
  rows.set(slot, entry);
}
rows.get("draft").set({ song: "Preview", notes: [{ kind: "tap", t: 2 }] });
cleanup = () => {
  for (const entry of rows.values()) entry.dispose();
  rows.clear();
};
~~~

Here `my-editor` is an example service that your editor would provide with an `open(slot)` method. You can call a local function instead. Leave a row empty indefinitely to use it as an action button. ADOFAI uses `onEmpty` to open its import dialog. Once populated, clicking the same row starts playback.

| Option | Meaning |
| --- | --- |
| `id` | Required nonempty string unique across all sources. Prefix it with your mod ID and keep it stable across edits. Duplicate IDs throw. |
| `title` | Optional empty or untitled row label. Defaults to the translated “Custom”. |
| `hint` | Optional second line while empty. Both labels accept a string or an `api.t` translation map. |
| `color` | Optional CSS background color, such as `"#1b2c63"`. Choose a dark color for contrast with the white label. |
| `badge` | Use `"new"` or `"endless"` for localized badges, or supply a string or translation map. Badges are cosmetic. The native Shuffle action and rankings stay separate. |
| `onEmpty()` | Optional callback for an empty row. With no callback the click does nothing. |

The core inserts rows at the top when a stock template is available and restores them after list rebuilds. Each has a distinct synthetic song ID for Again. Avoid hardcoding those internal IDs. Use `sourceId()` to identify your entry.

## Complete JSON file importer

Save as `mods/example-json/index.ts` and follow the [build instructions](creating-a-mod.md). Click the empty row in Song mode to choose a file. Use the footer button to replace it. This example keeps the chart in memory and plays without audio.

~~~ts
import type { KanaderuMod } from "../../src/modloader/types.ts";
import type { CustomService } from "../../src/coremods/custom/service.ts";

let cleanup: (() => void) | undefined;

export const mod: KanaderuMod = {
  id: "example-json",
  name: "JSON charts",
  version: "1.0.0",
  load(api) {
    const custom = api.use<CustomService>("custom");
    if (!custom?.registerSource) throw new Error("Custom song service unavailable");
    const input = api.ui.hiddenFileInput("example-json-file", ".json");
    const open = api.ui.cloneFooterButton("JSON", "example-json-open");
    const pick = () => input.click();
    const entry = custom.registerSource({
      id: "example-json-main",
      title: "JSON chart",
      hint: "Choose a JSON file",
      onEmpty: pick
    });
    let revision = 0;
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      input.value = "";
      if (!file) return;
      const request = ++revision;
      try {
        const chart = JSON.parse(await file.text());
        if (request === revision) entry.set(chart);
      } catch (error) {
        if (request === revision) console.warn("Cannot import chart", error);
      }
    });
    open.addEventListener("click", pick);
    document.body.append(input);
    api.ui.insertFooterButton(open);
    cleanup = () => {
      revision++;
      entry.dispose();
      input.remove();
      open.remove();
    };
  },
  unload() {
    cleanup?.();
    cleanup = undefined;
  }
};
~~~

Try this file as `practice.json`.

~~~json
{
  "song": "Practice",
  "artist": "Example",
  "notes": [
    { "kind": "tap", "t": 1 },
    { "kind": "tap", "t": 1.5, "type": 2 },
    { "kind": "hold", "t": 2, "end": 3 },
    { "kind": "tap", "t": 3.5, "type": 3, "scale": 1.1 }
  ]
}
~~~

## Convert your format

| Field | Contract |
| --- | --- |
| `song` | Required string. An empty string uses the row's title. |
| `artist`, `author` | Optional strings. Artist takes precedence on the second line. |
| `stars` | Optional integer from 1 to 10. For example, `entry.set({ song: "Practice", stars: 8, notes })` displays ★8 in Song mode. Omit the field to show ★?. Every playable custom song has a localized Custom badge alongside any source badge. The rating describes the chart and does not change gameplay difficulty or enable rankings. |
| `notes` | Required array. The core copies and sorts notes by start time. |
| `t` | Finite chart time in seconds relative to audio start. Convert beats, offsets and milliseconds before publishing. |
| `kind: "tap"` | Optional nail `type` of 1, 2, 3 or 6 (Gold). Defaults to 1. |
| `kind: "plate"` | Type 5 is implicit. Supply a later absolute `end` (up to 16 seconds after `t`) and an integer `count` of 2–64 evenly spaced strikes. For example, `{ kind: "plate", t: 3.5, end: 4.5, count: 5 }` takes one sustained press while the board scrolls. |
| `kind: "hold"` | Required finite absolute `end` at or after `t`. Type 4 is implicit. |
| `scale` | Optional positive visual multiplier per nail. |
| `endTime` | Optional duration in seconds. The core extends it to include the last tap, hold release or plate end. |
| `pitch` | Positive audio playback rate, default 1. For 2× playback divide original timestamps and duration by 2 yourself. |
| `volume` | Nonnegative audio gain, default 1. Use 0 for silence. |

The runtime uses a single lane. Overlapping holds are rejected. A plate occupies its entire interval including both endpoints. One hold may start at the exact instant another ends. Avoid taps inside holds and duplicate release taps. Scroll freezes during a hold while song time continues. Supply absolute song times without subtracting hold durations. Convert format-specific effects into ordinary timing, nail types and scale. Validate your format's limits and reject malformed input before publishing. Invalid note times, types or ranges throw synchronously. The core limits timestamps, chart length and pitch-adjusted audio duration to 24 hours to bound board allocation. Validation failures leave the previous entry intact. Encoded audio is checked once decoded. If deferred decoding fails, the chart continues without audio.

All custom sources are unranked, including previews and retries. The loader preserves the score display and judgement counts, skips Song mode best-score updates and submissions, and hides the ranking control through results.

## Audio and editing

- `entry.set(chart, audio?)` replaces the row's snapshot. Supply an encoded `Blob` or `File`, `Uint8Array` bytes, a decoded `AudioBuffer` or no audio. Pass the audio again on each replacement. Keep supplied buffers unchanged.
- For a library like [My songs](editor.md#manage-songs), pass `entry.set(chart, file)` to defer reading and decoding each stored file until playback.
- For immediate decoding, read `const bytes = new Uint8Array(await file.arrayBuffer())`. Use `entry.set(chart, (await custom.decode(bytes)) ?? bytes)` to decode immediately when a game audio context exists. Otherwise playback can decode the bytes later. Catch decode failures. The browser must support the codec.
- `entry.play()` follows the same path as a click using the selected difficulty. Call it from a user gesture. For previews, publish a snapshot when the user presses Test. Replacing an active entry returns to title, so avoid publishing on every keystroke.
- `entry.clear()` drops the chart and audio and restores the empty action. `entry.dispose()` also removes the row and releases the ID. Dispose handles as soon as you remove an entry. The loader also cleans up entries and change subscriptions created through your mod’s API when loading fails or the mod unloads. The global loader API has a separate lifetime. A disposed handle ignores late writes.
- Publishing a chart while idle selects it. Updating another entry during a custom run leaves the run alone. Clearing or disposing the playing entry ends that run. The core stores entries in memory. Save the original project and audio under your own storage key if you want restore across reloads.

## Observe and control playback

| Service method | Use |
| --- | --- |
| `sourceId()`, `chart()` | Selected source ID and normalized chart, or `null`. Treat the chart as read-only. Selection can persist after a run. |
| `isCustomTrack()` | True during a custom run, including its lead-in and pause. False for Main mode, stock songs, results or a chart that is merely loaded. The older `active()` method is equivalent. |
| `isCustomTrack(song)` | Classifies a song object independently of playback. Pass the argument from `songGo` or `api.getSong()` to identify a custom song even at results. |
| `now()`, `songChartTime()` | Game time and the scheduled audio clock in seconds. The latter can be `null`. |
| `scrubMax()`, `startAt()` | Maximum seek time and stored start position. |
| `skipLeadIn()` | Ends a custom song’s negative countdown at zero. Preserves chart notes, the retry point and the scrubber disclosure. |
| `seekTo(seconds, { resume })` | Clamps and returns the target. Outside a run it sets the start position. Omit the options to preserve play or pause state during a run. |
| `scrollPct()`, `setScrollPct(value)` | Shared visual speed percentage, rounded and clamped to 10–10000. QOL also controls this setting. |
| `onChange(listener)` | Returns an unsubscribe function. The listener receives `"seek"` after an explicit seek changes playback position during a custom run, including while paused. Other notifications have no reason and can occur every active tick. Keep callbacks cheap and unsubscribe on unload. |

To apply a feature to any custom run, check `api.use("custom")?.isCustomTrack()` in JavaScript. For a feature specific to your own entry, also compare `sourceId()` with the ID you registered. QOL uses this shared check to keep Autoplay, No Fail, Scrubber and their score labels out of stock runs. The score label remembers each feature through results. Scrubber counts a committed seek, including a call to `seekTo` during playback. Previewing a slider value or automatically restoring a start position does not count.

## Verify your loader

Test two entries from the same mod, an empty click, a failed import, switching songs, Again, clearing and re-enabling. Try with ADOFAI disabled, then enable it and import a different chart. Confirm that unloading the other source leaves your run intact. Test Main mode and a stock song after a custom run. With QOL enabled, check seeking, scroll speed, No Fail and Autoplay only affect custom runs. The [integration test](../test/custom.test.mjs) exercises the dispatcher and source lifecycle with a simulated game.
