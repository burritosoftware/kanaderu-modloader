import { META } from "../../meta.ts";
import type { KanaderuMod } from "../../modloader/types.ts";

const SMALL_ID = "kanaderu-modloader-version";
const TITLE_SUFFIX = " · Modloader v" + META.version;
const SMALL_TEXT = "Modloader v" + META.version;

function withSuffix(text: string): string {
  const trimmed = text.replace(/\s+$/, "");
  if (trimmed.endsWith(TITLE_SUFFIX.trim()) || trimmed.endsWith(TITLE_SUFFIX)) return trimmed;
  return trimmed + TITLE_SUFFIX;
}

function applyTitleSuffix(): void {
  document.title = withSuffix(document.title || "Kanaderu");

  const titleDiv = document.querySelector("div.title");
  if (titleDiv) titleDiv.textContent = withSuffix(titleDiv.textContent || "かなでる");
}

function ensureVersionSmall(): void {
  const heading = document.getElementById("ttl");
  if (!heading) return;
  let small = document.getElementById(SMALL_ID);
  if (!small) {
    small = document.createElement("small");
    small.id = SMALL_ID;
    heading.appendChild(small);
  }
  small.textContent = SMALL_TEXT;
}

function applyVersionLabels(): void {
  ensureVersionSmall();
  applyTitleSuffix();
}

function removeVersionLabels(): void {
  document.getElementById(SMALL_ID)?.remove();
  document.title = (document.title || "").replace(TITLE_SUFFIX, "");
  const titleDiv = document.querySelector("div.title");
  if (titleDiv) titleDiv.textContent = (titleDiv.textContent || "").replace(TITLE_SUFFIX, "");
}

export const versionMod: KanaderuMod = {
  id: "version",
  name: "Version label",
  version: "1.0.0",
  core: true,
  load(api) {
    if (api.original("i18nDom")) {
      api.hook("i18nDom", (next) => {
        next();
        applyVersionLabels();
      });
    }
    applyVersionLabels();
  },
  unload() {
    removeVersionLabels();
  }
};
