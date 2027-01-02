import { callStopDrum } from "../../hooking/api.ts";
import type { KanaderuApi } from "../../modloader/types.ts";
import type { CustomService } from "../custom/service.ts";
import { qolSettings } from "./storage.ts";

type Action = "Skip intro" | "Skip outro";

export function mountSkip(api: KanaderuApi, custom?: CustomService) {
  const button = api.ui.cloneFooterButton("", "qol-skip");
  button.hidden = button.disabled = true;
  api.ui.insertPlaybackButton(button);
  let shown: Action | null = null;
  let introPassed = false;

  function available(): Action | null {
    const mode = api.getMode();
    if (mode !== "play" && mode !== "wait") return null;
    if (!custom?.isCustomTrack()) return null;
    const settings = qolSettings();
    if (!settings.skipIntro && !settings.skipOutro) return null;
    const ts = api.readNow();
    if (!Number.isFinite(ts)) return null;
    if (ts < 0) {
      if (introPassed || !settings.skipIntro || (custom.chart()?.notes[0]?.t ?? 0) < 0) return null;
      if (api.getNotes().some(n => n.tp < 0)) return null;
      return "Skip intro";
    }
    introPassed = true;
    if (!settings.skipOutro || mode !== "play") return null;
    const notes = custom.chart()?.notes;
    const last = notes?.[notes.length - 1];
    if (!last || ts < (last.kind === "tap" ? last.t : last.end)) return null;
    // The final board may be visible long before its last judgment.
    if (api.getNotes().some(n => !n.st || n.tp > ts || (n.hd && n.t > ts))) return null;
    return "Skip outro";
  }

  function show(action: Action | null) {
    if (shown === action) return;
    shown = action;
    button.hidden = button.disabled = !action;
    if (action) button.textContent = api.t(action);
  }

  function start() {
    introPassed = false;
    show(available());
  }

  button.addEventListener("click", () => {
    // Revalidate at dispatch time, including the frame where the song
    // starts, the player seeks, or a different chart replaces this one.
    const action = shown;
    if (!action || button.disabled || action !== available()) return show(null);
    show(null);
    if (action === "Skip intro") {
      introPassed = true;
      custom?.skipLeadIn();
    } else {
      callStopDrum();
      api.callSongEnd();
    }
  });
  api.hook("pauseRun", next => { show(null); return next(); });
  api.hook("toTitle", next => { show(null); return next(); });
  if (api.original("songEnd")) api.hook("songEnd", next => { show(null); return next(); });
  start();
  return {
    start,
    update() { show(available()); },
    localize() { if (shown) button.textContent = api.t(shown); },
    remove() { show(null); button.remove(); }
  };
}
