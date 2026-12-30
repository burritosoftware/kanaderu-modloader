import type { KanaderuApi } from "../../modloader/types.ts";
import type { CustomService } from "../custom/service.ts";
import type { QolFlags } from "./ui.ts";

type Assists = Pick<QolFlags, "autoplay" | "noFail">;

// Each custom start (including Again) gets a fresh song object. Keep the
// disclosure across toggles and QOL reloads without retaining old runs.
const assisted = new WeakMap<object, Assists & { scrubber: boolean }>();

export function trackScore(api: KanaderuApi, service: CustomService | undefined, flags: Assists) {
  let original: string | null = null;
  let marked = "";

  function restore(): void {
    if (original === null) return;
    const label = document.getElementById(api.GAME_DOM.scoreLabel);
    if (label && label.textContent === marked) label.textContent = original;
    original = null;
  }

  function update(seeked = false): void {
    const song = api.getSong();
    if (!song || typeof song !== "object" || !service?.isCustomTrack(song)) return;
    const used = assisted.get(song) ?? { autoplay: false, noFail: false, scrubber: false };
    if (service.isCustomTrack()) {
      used.autoplay ||= flags.autoplay;
      used.noFail ||= flags.noFail;
      used.scrubber ||= seeked;
    }
    const names = [];
    if (used.autoplay) names.push("Autoplay");
    if (used.noFail) names.push("No Fail");
    if (used.scrubber) names.push("Scrubber");
    if (!names.length) return;
    assisted.set(song, used);
    const label = document.getElementById(api.GAME_DOM.scoreLabel);
    if (!label) return;
    if (original === null || label.textContent !== marked) original = label.textContent ?? "";
    const features = names.length === 1 ? names[0] : names.slice(0, -1).join(", ") + " & " + names[names.length - 1];
    marked = api.t("Score ({features} used)", { features });

    // Wrap only the caption. Leave the number, its animation and the game's
    // own layout intact. Restoring textContent removes all temporary styles.
    const caption = document.createElement("span");
    caption.style.display = "inline-block";
    caption.style.maxWidth = "50vw";
    caption.style.whiteSpace = "normal";
    caption.style.lineHeight = "1.3";
    caption.style.textWrap = "balance";
    caption.style.overflowWrap = "anywhere";
    if (used.noFail) {
      const [before, after] = marked.split("No Fail");
      const name = document.createElement("span");
      name.style.whiteSpace = "nowrap";
      name.textContent = "No Fail";
      caption.append(before, name, after);
    } else {
      caption.textContent = marked;
    }
    label.replaceChildren(caption);
  }

  service?.onChange(reason => {
    if (reason === "seek") update(true);
  });
  api.hook("start", (next, h) => {
    restore();
    const result = next(h);
    update();
    return result;
  });
  api.hook("toTitle", next => {
    restore();
    return next();
  });
  if (api.original("i18nDom")) {
    api.hook("i18nDom", next => {
      next();
      update();
    });
  }
  update();
  return { update, restore };
}
