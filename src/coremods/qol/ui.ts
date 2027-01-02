import type { KanaderuApi } from "../../modloader/types.ts";
import { t } from "../../i18n/index.ts";
import {
  SCROLL_MAX,
  SCROLL_MIN,
  SCROLL_SLIDER_MAX,
  SCROLL_SLIDER_MIN
} from "../custom/runtime/constants.ts";
import type { CustomService } from "../custom/service.ts";
import { qolSettings, saveQolSettings } from "./storage.ts";

export type QolFlags = {
  noFail: boolean;
  autoplay: boolean;
  combo: boolean;
};

const DIALOG_ID = "kanaderu-qol";
const OPEN_ID = "kanaderu-qol-open";

let dialog: HTMLElement | null = null;
let openButton: HTMLButtonElement | null = null;
let stopFooterPlace: (() => void) | null = null;
let soundMargin = "";
let soundMarginSaved = false;
let seek: HTMLInputElement | null = null;
let seekLabel: HTMLElement | null = null;
let scroll: HTMLInputElement | null = null;
let scrollPct: HTMLInputElement | null = null;
let paintSfx: (() => void) | null = null;

export function syncSfxUi(): void {
  paintSfx?.();
}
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
  const enabled = !!service;
  scroll.disabled = !enabled;
  scrollPct.disabled = !enabled;
  if (document.activeElement === scroll || document.activeElement === scrollPct) return;
  const pct = service ? service.scrollPct() : qolSettings().scrollPct;
  const slider = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, pct)));
  if (scroll.value !== slider) scroll.value = slider;
  if (scrollPct.value !== String(pct)) scrollPct.value = String(pct);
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

function setSwitchLabel(id: string, label: string): void {
  const button = document.getElementById(id);
  if (!button) return;
  const span = button.querySelector("span");
  if (span) span.textContent = label;
  else button.textContent = label;
}

function customLabel(api: KanaderuApi, id: string, key: string): void {
  const control = document.getElementById(id);
  if (!control) return;
  const label = control.querySelector("span") ?? control;
  const target = control.tagName === "BUTTON" ? label : control;
  target.textContent = t(key) + " ";
  target.append(api.ui.badge(t("Custom")));
}

export function refreshQolUi(api: KanaderuApi): void {
  if (openButton) openButton.textContent = "QOL";
  if (!dialog) return;
  const heading = dialog.querySelector("p");
  if (heading) heading.textContent = "QOL";
  customLabel(api, "adofai-seek-label", "Scrubber");
  customLabel(api, "adofai-scroll-label", "Scroll speed");
  customLabel(api, "adofai-nofail", "No Fail");
  customLabel(api, "adofai-auto", "Autoplay");
  setSwitchLabel("qol-combo", t("Combo counter"));
  customLabel(api, "qol-skip-intro", "Skip intro");
  customLabel(api, "qol-skip-outro", "Skip outro");
  for (const key of ["Gameplay", "SFX"]) {
    const heading = document.getElementById("qol-" + key.toLowerCase());
    if (heading) heading.textContent = t(key);
  }
  syncSfxUi();
  const close = document.getElementById("kanaderu-qol-close");
  if (close) close.textContent = t("Close");
}

function mountSfx(api: KanaderuApi, sounds: { group: HTMLElement; header: HTMLElement }): void {
  const action = api.ui.buttonRow();
  const mute = api.ui.cloneButton("", "adofai-mute-sfx");
  api.ui.fitToolbarButton(mute, { fontSize: "14px", padding: "4px 10px" });
  mute.addEventListener("click", () => {
    saveQolSettings({ muteSfx: !qolSettings().muteSfx });
    syncSfxUi();
  });
  action.append(mute);
  sounds.header.append(action);
  const channels = [["nail", "Nail sounds"], ["hammer", "Hammer sounds"], ["bg", "Background sounds"]] as const;
  const rows = channels.map(([key, label]) => {
    const enabled = `${key}Sfx` as const;
    const volume = `${key}Volume` as const;
    const row = document.createElement("div");
    const button = bindSwitch(api, "adofai-" + key + "-sfx", t(label), qolSettings()[enabled], value => {
      saveQolSettings({ [enabled]: value });
      syncSfxUi();
    });
    const slider = api.ui.rangeInput("qol-" + key + "-volume", 0, 100, 1, qolSettings()[volume]);
    slider.style.minWidth = "0";
    const value = api.ui.valueText("qol-" + key + "-level");
    value.setAttribute("for", slider.id);
    const level = api.ui.buttonRow();
    level.style.display = "grid";
    level.style.gridTemplateColumns = "1fr 3em";
    level.style.margin = "0 4px 6px";
    level.append(slider, value);
    row.append(button, level);
    sounds.group.append(row);
    function showVolume() {
      value.textContent = slider.value + "%";
      slider.setAttribute("aria-valuetext", value.textContent);
    }
    slider.addEventListener("input", () => {
      saveQolSettings({ [volume]: Number(slider.value) });
      showVolume();
    });
    return () => {
      const settings = qolSettings();
      const name = t(label);
      setSwitchLabel(button.id, name);
      api.ui.setSwitch(button, settings[enabled]);
      button.disabled = settings.muteSfx;
      slider.disabled = button.disabled || !settings[enabled];
      api.ui.setDimmed(row, button.disabled);
      api.ui.setDimmed(level, !settings[enabled] && !button.disabled);
      slider.setAttribute("aria-label", t("{name} volume", { name }));
      slider.value = String(settings[volume]);
      showVolume();
    };
  });
  paintSfx = () => {
    mute.textContent = t(qolSettings().muteSfx ? "Unmute all SFX" : "Mute all SFX");
    for (const paint of rows) paint();
  };
  syncSfxUi();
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
      if (!dialog) buildDialog(api, flags, assists);
      if (dialog) api.ui.openDialog(dialog);
      syncQolUi(serviceRef);
    });
    api.ui.insertFooterButton(openButton);
    placeQolButton(api);
    if (typeof MutationObserver === "function" && document.body) {
      const observer = new MutationObserver(() => placeQolButton(api));
      observer.observe(document.body, { attributes: true, attributeFilter: ["data-m"] });
      stopFooterPlace = () => observer.disconnect();
    }
  }
}

function buildDialog(
  api: KanaderuApi,
  flags: QolFlags,
  assists: { setAutoplay(value: boolean): void; setNoFail(value: boolean): void }
): void {
  const parts = api.ui.cloneDialog(DIALOG_ID, "QOL");
  dialog = parts.box;
  api.ui.fitDialog(parts, "min(420px, calc(100vw - 24px))", true);
  parts.body.style.gap = "16px";

  const gameplay = api.ui.section("qol-gameplay", t("Gameplay")).group;
  parts.body.append(gameplay);
  const seekTitle = api.ui.fieldLabel("adofai-seek-label", t("Scrubber"));
  seek = api.ui.rangeInput("adofai-seek", 0, 1, 0.1, 0);
  seek.setAttribute("aria-labelledby", seekTitle.id);
  seekLabel = api.ui.valueText("adofai-seek-time");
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
  const seekRow = api.ui.buttonRow();
  seekRow.style.justifyContent = "space-between";
  seekRow.append(seekTitle, seekLabel);
  gameplay.append(seekRow, seek);

  const scrollTitle = api.ui.fieldLabel("adofai-scroll-label", t("Scroll speed"));
  scroll = api.ui.rangeInput("adofai-scroll", SCROLL_SLIDER_MIN, SCROLL_SLIDER_MAX, 5, serviceRef?.scrollPct() || 100);
  scrollPct = api.ui.numberInput("adofai-scroll-pct", SCROLL_MIN, SCROLL_MAX, serviceRef?.scrollPct() || 100);
  scroll.setAttribute("aria-labelledby", scrollTitle.id);
  scrollPct.setAttribute("aria-labelledby", scrollTitle.id);
  scroll.addEventListener("input", () => {
    if (!scroll || scroll.disabled || !serviceRef) return;
    const next = serviceRef.setScrollPct(scroll.value);
    if (scrollPct) scrollPct.value = String(next);
    saveQolSettings({ scrollPct: next });
  });
  scrollPct.addEventListener("change", () => {
    if (!scrollPct || scrollPct.disabled || !serviceRef) return;
    const next = serviceRef.setScrollPct(scrollPct.value);
    if (scroll) scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, next)));
    scrollPct.value = String(next);
    saveQolSettings({ scrollPct: next });
  });
  const scrollRow = api.ui.buttonRow();
  scroll.style.minWidth = "0";
  scroll.style.flex = "1";
  scrollPct.style.width = "6em";
  scrollPct.style.flex = "none";
  scrollRow.append(scroll, scrollPct, "%");
  gameplay.append(scrollTitle, scrollRow);
  gameplay.append(
    bindSwitch(api, "adofai-nofail", t("No Fail"), flags.noFail, assists.setNoFail),
    bindSwitch(api, "adofai-auto", t("Autoplay"), flags.autoplay, assists.setAutoplay),
    bindSwitch(api, "qol-combo", t("Combo counter"), flags.combo, (value) => {
      flags.combo = value;
      saveQolSettings({ combo: value });
      onComboChange?.(value);
    }),
    bindSwitch(api, "qol-skip-intro", t("Skip intro"), qolSettings().skipIntro,
      skipIntro => saveQolSettings({ skipIntro })),
    bindSwitch(api, "qol-skip-outro", t("Skip outro"), qolSettings().skipOutro,
      skipOutro => saveQolSettings({ skipOutro }))
  );

  const sounds = api.ui.section("qol-sfx", t("SFX"));
  parts.body.append(sounds.group);
  mountSfx(api, sounds);

  const close = api.ui.cloneButton(t("Close"), "kanaderu-qol-close");
  close.classList.add("k");
  close.addEventListener("click", () => { if (dialog) api.ui.closeDialog(dialog); });
  parts.actions.appendChild(close);
  refreshQolUi(api);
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

function placeQolButton(api: KanaderuApi): void {
  if (!openButton) return;
  const sound = document.getElementById(api.GAME_DOM.soundButton);
  const title = api.getMode() === "title";
  if (title) {
    openButton.style.marginLeft = "";
    api.ui.insertFooterButton(openButton);
    if (sound && soundMarginSaved) sound.style.marginLeft = soundMargin;
    return;
  }
  // #snd uses margin-left:auto to sit on the right. Keep that pull on QOL.
  // insertFooterButton already leaves the native 10px gap before volume.
  if (sound && !soundMarginSaved) {
    soundMargin = sound.style.marginLeft;
    soundMarginSaved = true;
  }
  openButton.style.marginLeft = "auto";
  if (sound) {
    sound.style.marginLeft = "0";
    api.ui.insertFooterButton(openButton, sound);
  }
}

export function unmountQolUi(): void {
  stopFooterPlace?.();
  stopFooterPlace = null;
  const sound = document.getElementById("snd");
  if (sound && soundMarginSaved) sound.style.marginLeft = soundMargin;
  soundMargin = "";
  soundMarginSaved = false;
  dialog?.remove();
  openButton?.remove();
  dialog = null;
  openButton = null;
  seek = null;
  seekLabel = null;
  scroll = null;
  scrollPct = null;
  paintSfx = null;
  serviceRef = null;
  onComboChange = null;
  scrubbing = false;
}
