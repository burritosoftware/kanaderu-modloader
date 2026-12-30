import type { KanaderuApi } from "../../modloader/types.ts";
import {
  SCROLL_MAX,
  SCROLL_MIN,
  SCROLL_SLIDER_MAX,
  SCROLL_SLIDER_MIN
} from "../adofai/runtime/constants.ts";
import type { AdoFaiService } from "../adofai/service.ts";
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
let scrubbing = false;
let serviceRef: AdoFaiService | null = null;
let onComboChange: ((value: boolean) => void) | null = null;

function formatTime(value: number): string {
  const t = Math.max(0, value || 0);
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
}

export function updateScrubber(service: AdoFaiService | null, ts?: number): void {
  if (!seek || !seekLabel || !dialog || dialog.hidden) return;
  if (!service || !service.chart()) {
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
    : (service.active() ? Math.max(0, ts ?? service.now()) : service.startAt());
  const shownText = String(Math.min(max || 0, shown));
  if (!scrubbing && seek.value !== shownText) seek.value = shownText;
  const label = formatTime(shown) + " / " + formatTime(max);
  if (seekLabel.textContent !== label) seekLabel.textContent = label;
}

function bindSwitch(api: KanaderuApi, id: string, label: string, checked: boolean, onChange: (value: boolean) => void): HTMLButtonElement {
  const button = api.ui.cloneSwitch(id, label, checked);
  button.addEventListener("click", () => {
    const next = !api.ui.switchChecked(button);
    api.ui.setSwitch(button, next);
    onChange(next);
  });
  return button;
}

export function mountQolUi(
  api: KanaderuApi,
  flags: QolFlags,
  service: AdoFaiService | null,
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
    });
    api.ui.insertFooterButton(openButton);
  }

  if (dialog) return;
  const parts = api.ui.cloneDialog(DIALOG_ID, "QOL");
  dialog = parts.box;

  parts.body.append(
    bindSwitch(api, "adofai-nofail", "No Fail", flags.noFail, (value) => {
      flags.noFail = value;
      saveQolSettings({ noFail: value });
    }),
    bindSwitch(api, "adofai-auto", "Autoplay", flags.autoplay, (value) => {
      flags.autoplay = value;
      saveQolSettings({ autoplay: value });
    }),
    bindSwitch(api, "qol-combo", "Combo counter", flags.combo, (value) => {
      flags.combo = value;
      saveQolSettings({ combo: value });
      onComboChange?.(value);
    }),
    bindSwitch(api, "adofai-nail-sfx", "Nail sounds", sfxState.nailSfx, (value) => {
      sfxState.nailSfx = value;
      saveQolSettings({ nailSfx: value });
    }),
    bindSwitch(api, "adofai-hammer-sfx", "Hammer sounds", sfxState.hammerSfx, (value) => {
      sfxState.hammerSfx = value;
      saveQolSettings({ hammerSfx: value });
    }),
    bindSwitch(api, "adofai-bg-sfx", "Background sounds", sfxState.bgSfx, (value) => {
      sfxState.bgSfx = value;
      saveQolSettings({ bgSfx: value });
    })
  );

  const mute = api.ui.cloneButton(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX", "adofai-mute-sfx");
  mute.addEventListener("click", () => {
    setMuteSfx(!sfxState.muteSfx);
    saveQolSettings({ muteSfx: sfxState.muteSfx });
    mute.textContent = sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX";
  });
  const muteRow = document.createElement("div");
  muteRow.className = "bt";
  muteRow.appendChild(mute);
  parts.body.appendChild(muteRow);

  const seekTitle = api.ui.statusText("adofai-seek-label");
  seekTitle.textContent = "Song";
  seekTitle.style.fontWeight = "700";
  seekTitle.style.marginTop = "4px";
  seek = api.ui.rangeInput("adofai-seek", 0, 1, 0.1, 0);
  seekLabel = api.ui.statusText("adofai-seek-time");
  seekLabel.style.textAlign = "center";
  seek.addEventListener("pointerdown", () => { scrubbing = true; });
  seek.addEventListener("input", () => {
    scrubbing = true;
    updateScrubber(serviceRef, Number(seek!.value));
  });
  const finishSeek = () => {
    if (!scrubbing || !seek) return;
    scrubbing = false;
    serviceRef?.seekTo(Number(seek.value));
  };
  seek.addEventListener("change", finishSeek);
  seek.addEventListener("pointerup", finishSeek);
  parts.body.append(seekTitle, seek, seekLabel);

  const scrollTitle = api.ui.statusText("adofai-scroll-label");
  scrollTitle.textContent = "Scroll speed";
  scrollTitle.style.fontWeight = "700";
  scroll = api.ui.rangeInput("adofai-scroll", SCROLL_SLIDER_MIN, SCROLL_SLIDER_MAX, 5, service?.scrollPct() || 100);
  scrollPct = api.ui.numberInput("adofai-scroll-pct", SCROLL_MIN, SCROLL_MAX, service?.scrollPct() || 100);
  scroll.addEventListener("input", () => {
    const next = serviceRef?.setScrollPct(scroll!.value) ?? 100;
    if (scrollPct) scrollPct.value = String(next);
    saveQolSettings({ scrollPct: next });
  });
  scrollPct.addEventListener("change", () => {
    const next = serviceRef?.setScrollPct(scrollPct!.value) ?? 100;
    if (scroll) scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, next)));
    scrollPct!.value = String(next);
    saveQolSettings({ scrollPct: next });
  });
  const scrollRow = document.createElement("div");
  scrollRow.style.display = "flex";
  scrollRow.style.alignItems = "center";
  scrollRow.style.gap = "10px";
  scrollRow.append(scroll, scrollPct);
  parts.body.append(scrollTitle, scrollRow);

  const close = api.ui.cloneButton("Close", "kanaderu-qol-close");
  close.classList.add("k");
  close.addEventListener("click", () => { if (dialog) api.ui.closeDialog(dialog); });
  parts.actions.appendChild(close);
  updateScrubber(service);
}

export function syncQolUi(service: AdoFaiService | null): void {
  serviceRef = service;
  if (service && scroll && scrollPct) {
    scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, service.scrollPct())));
    scrollPct.value = String(service.scrollPct());
  }
  updateScrubber(service);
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
  serviceRef = null;
  onComboChange = null;
  scrubbing = false;
}
