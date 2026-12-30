import type { KanaderuApi } from "../../modloader/types.ts";
import { t } from "../../i18n/index.ts";
import {
  SCROLL_MAX,
  SCROLL_MIN,
  SCROLL_SLIDER_MAX,
  SCROLL_SLIDER_MIN
} from "../custom/runtime/constants.ts";
import type { CustomService } from "../custom/service.ts";
import { sfxState, setMuteSfx } from "./sfx.ts";
import { saveQolSettings } from "./storage.ts";

export type QolFlags = {
  noFail: boolean;
  autoplay: boolean;
  combo: boolean;
};

const DIALOG_ID = "kanaderu-qol";
const OPEN_ID = "kanaderu-qol-open";

let dialog: HTMLElement | null = null;
let openButton: HTMLButtonElement | null = null;
let seek: HTMLInputElement | null = null;
let seekLabel: HTMLElement | null = null;
let scroll: HTMLInputElement | null = null;
let scrollPct: HTMLInputElement | null = null;
let muteButton: HTMLButtonElement | null = null;
let scrubbing = false;
let serviceRef: CustomService | null = null;
let onComboChange: ((value: boolean) => void) | null = null;

function formatTime(value: number): string {
  const tValue = Math.max(0, value || 0);
  const m = Math.floor(tValue / 60);
  const s = tValue - m * 60;
  return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
}

export function updateScrubber(service: CustomService | null, ts?: number): void {
  if (!seek || !seekLabel || !dialog || dialog.hidden) return;
  if (!service || !service.chart() || !service.isCustomTrack()) {
    scrubbing = false;
    seek.disabled = true;
    seek.max = "1";
    seek.value = "0";
    seekLabel.textContent = "0:00.0 / 0:00.0";
    return;
  }
  const max = service.scrubMax();
  const maxText = String(max || 1);
  seek.disabled = false;
  if (seek.max !== maxText) seek.max = maxText;
  const shown = scrubbing
    ? Number(seek.value)
    : Math.max(0, ts ?? service.now());
  const shownText = String(Math.min(max || 0, shown));
  if (!scrubbing && seek.value !== shownText) seek.value = shownText;
  const label = formatTime(shown) + " / " + formatTime(max);
  if (seekLabel.textContent !== label) seekLabel.textContent = label;
}

export function updateScrollControls(service: CustomService | null): void {
  if (!scroll || !scrollPct) return;
  const enabled = !!(service && service.isCustomTrack());
  scroll.disabled = !enabled;
  scrollPct.disabled = !enabled;
  if (document.activeElement === scroll || document.activeElement === scrollPct) return;
  const pct = service ? service.scrollPct() : 100;
  const slider = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, pct)));
  if (scroll.value !== slider) scroll.value = slider;
  if (scrollPct.value !== String(pct)) scrollPct.value = String(pct);
}

function bindSwitch(api: KanaderuApi, id: string, label: string, checked: boolean, onChange: (value: boolean) => void): HTMLButtonElement {
  const button = api.ui.cloneSwitch(id, label, checked);
  // Translated setting names can take two lines in the game's narrow dialog.
  button.style.whiteSpace = "normal";
  button.style.height = "auto";
  button.style.lineHeight = "1.3";
  button.addEventListener("click", () => {
    const next = !api.ui.switchChecked(button);
    api.ui.setSwitch(button, next);
    onChange(next);
  });
  return button;
}

function setSwitchLabel(id: string, label: string): void {
  const button = document.getElementById(id);
  if (!button) return;
  const span = button.querySelector("span");
  if (span) span.textContent = label;
  else button.textContent = label;
}

export function refreshQolUi(): void {
  if (openButton) openButton.textContent = "QOL";
  const heading = dialog?.querySelector("p");
  if (heading) heading.textContent = "QOL";
  setSwitchLabel("adofai-nofail", t("No Fail (custom only)"));
  setSwitchLabel("adofai-auto", t("Autoplay (custom only)"));
  setSwitchLabel("qol-combo", t("Combo counter"));
  setSwitchLabel("adofai-nail-sfx", t("Nail sounds"));
  setSwitchLabel("adofai-hammer-sfx", t("Hammer sounds"));
  setSwitchLabel("adofai-bg-sfx", t("Background sounds"));
  if (muteButton) muteButton.textContent = t(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX");
  const seekTitle = document.getElementById("adofai-seek-label");
  if (seekTitle) seekTitle.textContent = t("Scrubber (custom only)");
  const scrollTitle = document.getElementById("adofai-scroll-label");
  if (scrollTitle) scrollTitle.textContent = t("Scroll speed (custom only)");
  const close = document.getElementById("kanaderu-qol-close");
  if (close) close.textContent = t("Close");
}

export function mountQolUi(
  api: KanaderuApi,
  flags: QolFlags,
  service: CustomService | null,
  assists: { setAutoplay(value: boolean): void; setNoFail(value: boolean): void },
  comboChange?: (value: boolean) => void
): void {
  serviceRef = service;
  onComboChange = comboChange || null;
  if (!openButton) {
    openButton = api.ui.cloneFooterButton("QOL", OPEN_ID);
    openButton.addEventListener("click", () => {
      if (!dialog) return;
      api.ui.openDialog(dialog);
      updateScrubber(serviceRef);
      updateScrollControls(serviceRef);
    });
    api.ui.insertFooterButton(openButton);
  }

  if (dialog) return;
  const parts = api.ui.cloneDialog(DIALOG_ID, "QOL");
  dialog = parts.box;

  parts.body.append(
    bindSwitch(api, "adofai-nofail", t("No Fail (custom only)"), flags.noFail, assists.setNoFail),
    bindSwitch(api, "adofai-auto", t("Autoplay (custom only)"), flags.autoplay, assists.setAutoplay),
    bindSwitch(api, "qol-combo", t("Combo counter"), flags.combo, (value) => {
      flags.combo = value;
      saveQolSettings({ combo: value });
      onComboChange?.(value);
    }),
    bindSwitch(api, "adofai-nail-sfx", t("Nail sounds"), sfxState.nailSfx, (value) => {
      sfxState.nailSfx = value;
      saveQolSettings({ nailSfx: value });
    }),
    bindSwitch(api, "adofai-hammer-sfx", t("Hammer sounds"), sfxState.hammerSfx, (value) => {
      sfxState.hammerSfx = value;
      saveQolSettings({ hammerSfx: value });
    }),
    bindSwitch(api, "adofai-bg-sfx", t("Background sounds"), sfxState.bgSfx, (value) => {
      sfxState.bgSfx = value;
      saveQolSettings({ bgSfx: value });
    })
  );

  const mute = api.ui.cloneButton(t(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX"), "adofai-mute-sfx");
  muteButton = mute;
  mute.addEventListener("click", () => {
    setMuteSfx(!sfxState.muteSfx);
    saveQolSettings({ muteSfx: sfxState.muteSfx });
    mute.textContent = t(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX");
  });
  const muteRow = document.createElement("div");
  muteRow.className = "bt";
  muteRow.appendChild(mute);
  parts.body.appendChild(muteRow);

  const seekTitle = api.ui.statusText("adofai-seek-label");
  seekTitle.textContent = t("Scrubber (custom only)");
  seekTitle.style.fontWeight = "700";
  seekTitle.style.marginTop = "4px";
  seek = api.ui.rangeInput("adofai-seek", 0, 1, 0.1, 0);
  seekLabel = api.ui.statusText("adofai-seek-time");
  seekLabel.style.textAlign = "center";
  seek.addEventListener("pointercancel", () => {
    scrubbing = false;
    updateScrubber(serviceRef);
  });
  seek.addEventListener("input", () => {
    if (!seek || seek.disabled || !serviceRef?.isCustomTrack()) return;
    scrubbing = true;
    updateScrubber(serviceRef, Number(seek.value));
  });
  const finishSeek = () => {
    if (!scrubbing || !seek) return;
    scrubbing = false;
    if (!serviceRef?.isCustomTrack()) return;
    serviceRef.seekTo(Number(seek.value));
  };
  seek.addEventListener("change", finishSeek);
  seek.addEventListener("pointerup", finishSeek);
  parts.body.append(seekTitle, seek, seekLabel);

  const scrollTitle = api.ui.statusText("adofai-scroll-label");
  scrollTitle.textContent = t("Scroll speed (custom only)");
  scrollTitle.style.fontWeight = "700";
  scroll = api.ui.rangeInput("adofai-scroll", SCROLL_SLIDER_MIN, SCROLL_SLIDER_MAX, 5, service?.scrollPct() || 100);
  scrollPct = api.ui.numberInput("adofai-scroll-pct", SCROLL_MIN, SCROLL_MAX, service?.scrollPct() || 100);
  scroll.addEventListener("input", () => {
    if (!scroll || scroll.disabled || !serviceRef?.isCustomTrack()) return;
    const next = serviceRef.setScrollPct(scroll.value);
    if (scrollPct) scrollPct.value = String(next);
    saveQolSettings({ scrollPct: next });
  });
  scrollPct.addEventListener("change", () => {
    if (!scrollPct || scrollPct.disabled || !serviceRef?.isCustomTrack()) return;
    const next = serviceRef.setScrollPct(scrollPct.value);
    if (scroll) scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, next)));
    scrollPct.value = String(next);
    saveQolSettings({ scrollPct: next });
  });
  const scrollRow = document.createElement("div");
  scrollRow.style.display = "flex";
  scrollRow.style.alignItems = "center";
  scrollRow.style.gap = "10px";
  scrollRow.append(scroll, scrollPct);
  parts.body.append(scrollTitle, scrollRow);

  const close = api.ui.cloneButton(t("Close"), "kanaderu-qol-close");
  close.classList.add("k");
  close.addEventListener("click", () => { if (dialog) api.ui.closeDialog(dialog); });
  parts.actions.appendChild(close);
  updateScrubber(service);
  updateScrollControls(service);
}

export function syncQolUi(service: CustomService | null): void {
  serviceRef = service;
  if (service && scroll && scrollPct) {
    scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, service.scrollPct())));
    scrollPct.value = String(service.scrollPct());
  }
  updateScrubber(service);
  updateScrollControls(service);
}

export function unmountQolUi(): void {
  dialog?.remove();
  openButton?.remove();
  dialog = null;
  openButton = null;
  seek = null;
  seekLabel = null;
  scroll = null;
  scrollPct = null;
  muteButton = null;
  serviceRef = null;
  onComboChange = null;
  scrubbing = false;
}
