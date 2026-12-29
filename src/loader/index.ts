import { GAME_DOM } from "../hooking/dom.ts";

declare const __PAGE_SOURCE__: string;

(function () {
  "use strict";

  if (window.__kanaderuModLoader || window.__kanaderuAdoFaiLoader) return;
  window.__kanaderuModLoader = true;
  window.__kanaderuAdoFaiLoader = true;

  function injectInto(doc: Document): void {
    const script = doc.createElement("script");
    script.textContent = __PAGE_SOURCE__;
    doc.documentElement.appendChild(script);
    script.remove();
  }

  if (/\/games\/kanaderu\/?/.test(location.pathname)) {
    injectInto(document);
    return;
  }

  const watch = () => {
    const frame = document.querySelector(GAME_DOM.parentFrame) as HTMLIFrameElement | null;
    if (!frame) return;
    const run = () => {
      try {
        const doc = frame.contentDocument;
        const win = frame.contentWindow as (Window & {
          __adofaiMod?: unknown;
          __kanaderuModLoaderPage?: boolean;
        }) | null;
        if (!doc) return;
        if (doc.getElementById("adofai-mod")) return;
        if (win && (win.__adofaiMod || win.__kanaderuModLoaderPage)) return;
        injectInto(doc);
      } catch {
        // Cross-origin or unloaded frames are ignored until the next mutation.
      }
    };
    frame.addEventListener("load", run);
    run();
  };
  watch();
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
})();
