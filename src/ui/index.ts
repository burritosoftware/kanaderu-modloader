/**
 * Kanaderu UI helpers.
 *
 * Clone existing game nodes and insert them into existing hosts. Do not invent
 * a second visual language. File, range, number, text, and select inputs are
 * the only new controls, because Kanaderu has none of those widgets.
 */

import { GAME_DOM } from "../hooking/dom.ts";

export type SongButtonParts = {
  button: HTMLButtonElement;
  title: HTMLElement;
  by: HTMLElement;
  mark: HTMLElement;
};

export type DialogParts = {
  box: HTMLElement;
  panel: HTMLElement;
  body: HTMLElement;
  actions: HTMLElement;
};

export type HudMeterParts = {
  row: HTMLElement;
  label: HTMLElement;
  value: HTMLElement;
};

export type ButtonTune = {
  minHeight?: string;
  padding?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  flex?: string;
};

const PAGE_FONT = "inherit";
// Native dialogs stay light even when the playfield uses body.dark.
const DIALOG_INK = "#151515";
const DIALOG_SUB = "#151515b8";
const DIALOG_LINE = "#15151530";
const DIALOG_ERROR = "#b3261e";

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector(selector);
  if (!el) throw new Error("Kanaderu UI is missing " + selector);
  return el as T;
}

function stopGameInput(el: HTMLElement): void {
  for (const type of ["pointerdown", "pointerup", "click", "keydown", "keyup"]) {
    el.addEventListener(type, (event) => event.stopPropagation());
  }
}

function songButtonTemplate(): HTMLButtonElement {
  return requireEl<HTMLButtonElement>(GAME_DOM.songTemplate);
}

function paintField(el: HTMLElement): void {
  el.style.font = PAGE_FONT;
  el.style.fontWeight = "700";
  el.style.color = "inherit";
  el.style.background = "transparent";
  el.style.border = "1px solid " + DIALOG_INK;
  el.style.borderRadius = "4px";
  el.style.minHeight = "36px";
  el.style.padding = "0 6px";
  el.style.userSelect = "text";
  (el.style as CSSStyleDeclaration & { webkitUserSelect?: string }).webkitUserSelect = "text";
}

type BadgeVariant = "new" | "endless";

function makeBadge(label: string, variant: BadgeVariant, inSongList: boolean): HTMLElement {
  const tag = document.createElement(inSongList ? "i" : "span");
  tag.className = variant === "endless" ? "ed" : "nw";
  // Song rows inherit the native .nw and .ed styles. Other controls
  // need the same palette outside the game's scoped #sgb rules.
  tag.style.cssText = "font:700 11px/1.35 sans-serif;padding:1px 4px;white-space:nowrap";
  if (!inSongList) {
    tag.style.cssText += ";display:inline-block;vertical-align:middle;border-radius:3px;" +
      (variant === "endless" ? "background:#fff;color:#1b2c63" : "background:#ffd23f;color:#151515");
  }
  tag.textContent = label;
  return tag;
}

export function badge(label: string, variant: BadgeVariant = "new"): HTMLElement {
  return makeBadge(label, variant, false);
}

export function cloneSongButton(id: string): SongButtonParts {
  const button = songButtonTemplate().cloneNode(true) as HTMLButtonElement;
  button.id = id;
  button.setAttribute("data-custom-song", "");
  button.hidden = false;
  button.onclick = null;
  const title = button.querySelector("b");
  const by = button.querySelector("small");
  const mark = button.querySelector("em");
  if (!title || !by || !mark) throw new Error("Song button template is missing title, artist, or mark");
  // Stock rows carry a per-song NEW tag with its own id.
  by.textContent = "";
  mark.removeAttribute("id");
  mark.removeAttribute("role");
  mark.removeAttribute("aria-label");
  mark.style.font = PAGE_FONT;
  mark.style.fontWeight = "700";
  return { button, title, by, mark };
}

export function setSongButton(parts: SongButtonParts, row: {
  title: string;
  artist: string;
  color?: string;
  badges: { label: string; variant?: BadgeVariant }[];
  mark: { label: string; stars?: number | null };
}): void {
  const { button, title, by, mark } = parts;
  title.textContent = row.title;
  by.textContent = row.artist;
  button.style.backgroundColor = row.color ?? "";
  for (const item of row.badges) by.append(makeBadge(item.label, item.variant ?? "new", true));
  const { stars, label } = row.mark;
  if (stars === undefined) {
    mark.removeAttribute("role");
    mark.removeAttribute("aria-label");
    mark.style.font = PAGE_FONT;
    mark.style.fontWeight = "700";
    mark.textContent = label;
  } else {
    mark.style.font = "";
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", label);
    mark.textContent = "★";
    const value = document.createElement("b");
    value.textContent = String(stars ?? "?");
    mark.append(value);
  }
  button.setAttribute("aria-label", [row.title, row.artist, ...row.badges.map(b => b.label), label].filter(Boolean).join(" "));
}

export function insertSongButton(button: HTMLElement): void {
  const list = document.getElementById(GAME_DOM.songList);
  if (!list) return;
  if (list.firstChild !== button) list.insertBefore(button, list.firstChild);
}

export function cloneButton(label: string, id?: string): HTMLButtonElement {
  const template = document.querySelector("#" + GAME_DOM.pauseDialog + " .bt button")
    || document.getElementById("sgx");
  if (!template) throw new Error("Kanaderu UI is missing a dialog button template");
  const button = template.cloneNode(true) as HTMLButtonElement;
  button.removeAttribute("id");
  button.removeAttribute("data-t");
  button.classList.remove("k", "dn");
  button.onclick = null;
  if (id) button.id = id;
  button.textContent = label;
  return button;
}

export function buttonRow(): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "bt";
  row.style.display = "flex";
  row.style.alignItems = "center";
  row.style.flexWrap = "wrap";
  row.style.gap = "10px";
  return row;
}

export function fitToolbarButton(button: HTMLElement, tune: ButtonTune = {}): void {
  // Native .bt buttons are 50px tall and stretch to fill the row. Toolbars
  // keep labels intact and can use a shorter compact size.
  button.style.flex = tune.flex ?? "0 0 auto";
  button.style.whiteSpace = "nowrap";
  button.style.minHeight = tune.minHeight ?? "34px";
  button.style.padding = tune.padding ?? "5px 10px";
  button.style.fontSize = tune.fontSize ?? "15px";
  button.style.fontWeight = tune.fontWeight ?? "700";
  button.style.lineHeight = tune.lineHeight ?? "1.2";
}

// The game scopes the responsive font size to #calb. Clones need unique
// IDs, so share the measured size through the footer instead.
let measuredTemplate: HTMLElement | undefined;
let footerObserver: ResizeObserver | undefined;

function trackFooterFont(template: HTMLElement): void {
  if (template === measuredTemplate || !template.parentElement) return;
  const foot = template.parentElement;
  const update = () => foot.style.setProperty("--kanaderu-footer-size", getComputedStyle(template).fontSize);
  update();
  footerObserver?.disconnect();
  footerObserver = new ResizeObserver(update);
  footerObserver.observe(template);
  footerObserver.observe(foot);
  measuredTemplate = template;
}

export function cloneFooterButton(label: string, id?: string): HTMLButtonElement {
  const template = document.getElementById(GAME_DOM.calibrationButton);
  if (!template) throw new Error("Kanaderu UI is missing #calb");
  const button = template.cloneNode(true) as HTMLButtonElement;
  button.removeAttribute("id");
  button.removeAttribute("data-t");
  button.onclick = null;
  button.replaceChildren();
  if (id) button.id = id;
  button.textContent = label;
  trackFooterFont(template);
  button.style.font = PAGE_FONT;
  button.style.fontSize = "var(--kanaderu-footer-size, inherit)";
  button.style.width = "auto";
  button.style.padding = "0 clamp(5px, calc(10vw - 26px), 14px)";
  button.style.whiteSpace = "nowrap";
  return button;
}

export function insertFooterButton(button: HTMLElement, before?: HTMLElement): void {
  const foot = document.querySelector(GAME_DOM.footer);
  if (!foot) return;
  button.style.marginRight = "10px";
  const anchor = before?.parentElement === foot ? before : foot.firstChild;
  if (anchor !== button) foot.insertBefore(button, anchor);
}

// Position a native footer action above the sound and pause controls
// without changing the layout of the buttons in the footer row.
export function insertPlaybackButton(button: HTMLElement): void {
  const foot = document.querySelector(GAME_DOM.footer);
  if (!foot) return;
  button.style.position = "absolute";
  button.style.right = "0";
  button.style.bottom = "calc(100% + 10px)";
  foot.append(button);
}

function paintSwitch(button: HTMLElement, checked: boolean): void {
  const track = button.querySelector("i");
  if (!track) return;
  const knob = track.querySelector("[data-knob]") as HTMLElement | null;
  track.style.background = checked ? DIALOG_INK : "transparent";
  if (!knob) return;
  knob.style.transform = checked ? "translateX(18px)" : "none";
  knob.style.background = checked ? "#fff" : DIALOG_INK;
}

export function cloneSwitch(id: string, label: string, checked = false): HTMLButtonElement {
  const source = document.getElementById(GAME_DOM.endlessSwitch);
  if (!source) throw new Error("Kanaderu UI is missing #" + GAME_DOM.endlessSwitch);
  const button = source.cloneNode(true) as HTMLButtonElement;
  button.id = id;
  button.onclick = null;
  const span = button.querySelector("span");
  if (span) {
    span.removeAttribute("data-t");
    span.textContent = label;
  } else {
    button.textContent = label;
  }
  button.style.display = "flex";
  button.style.alignItems = "center";
  button.style.justifyContent = "space-between";
  button.style.gap = "10px";
  button.style.width = "100%";
  button.style.minHeight = "36px";
  // Translated setting names can take two lines in the game's narrow dialog.
  button.style.whiteSpace = "normal";
  button.style.textAlign = "left";
  button.style.textWrap = "balance";
  button.style.height = "auto";
  button.style.padding = "5px 4px";
  button.style.lineHeight = "1.3";
  button.style.font = PAGE_FONT;
  button.style.fontSize = "15px";
  button.style.fontWeight = "700";
  const track = button.querySelector("i");
  if (track) {
    track.style.display = "inline-block";
    track.style.flex = "none";
    track.style.width = "42px";
    track.style.height = "24px";
    track.style.borderRadius = "12px";
    track.style.border = "2px solid " + DIALOG_INK;
    track.style.position = "relative";
    track.style.boxSizing = "border-box";
    let knob = track.querySelector("[data-knob]") as HTMLElement | null;
    if (!knob) {
      knob = document.createElement("span");
      knob.setAttribute("data-knob", "");
      knob.style.position = "absolute";
      knob.style.left = "3px";
      knob.style.top = "3px";
      knob.style.width = "14px";
      knob.style.height = "14px";
      knob.style.borderRadius = "50%";
      track.appendChild(knob);
    }
  }
  setSwitch(button, checked);
  return button;
}

export function setSwitch(button: HTMLElement, checked: boolean): void {
  button.setAttribute("aria-checked", checked ? "true" : "false");
  paintSwitch(button, checked);
}

export function switchChecked(button: HTMLElement): boolean {
  return button.getAttribute("aria-checked") === "true";
}

export function cloneDialog(id: string, title: string): DialogParts {
  const source = document.getElementById(GAME_DOM.pauseDialog);
  if (!source) throw new Error("Kanaderu UI is missing #" + GAME_DOM.pauseDialog);
  const box = source.cloneNode(true) as HTMLElement;
  box.id = id;
  box.hidden = true;
  box.setAttribute("aria-labelledby", id + "-title");
  const panel = box.querySelector(":scope > div") as HTMLElement | null;
  if (!panel) throw new Error("Dialog template is missing its panel");
  panel.style.maxHeight = "calc(100dvh - 32px)";
  panel.style.overflowY = "auto";
  panel.style.touchAction = "pan-y";
  const heading = panel.querySelector("p");
  if (heading) {
    heading.id = id + "-title";
    heading.removeAttribute("data-t");
    heading.textContent = title;
    heading.style.whiteSpace = "pre-wrap";
  }
  const actions = (panel.querySelector(".bt") as HTMLElement | null) || document.createElement("div");
  if (!actions.classList.contains("bt")) {
    actions.className = "bt";
    panel.appendChild(actions);
  }
  actions.replaceChildren();
  const body = document.createElement("div");
  body.id = id + "-body";
  body.style.display = "flex";
  body.style.flexDirection = "column";
  body.style.gap = "4px";
  body.style.margin = "0 0 12px";
  body.style.textAlign = "left";
  if (heading && heading.nextSibling) panel.insertBefore(body, heading.nextSibling);
  else panel.insertBefore(body, actions);
  stopGameInput(box);
  document.body.appendChild(box);
  box.addEventListener("click", (event) => {
    if (event.target === box) closeDialog(box);
  });
  return { box, panel, body, actions };
}

export function fitDialog(parts: DialogParts, width: string, scrollBody = false): void {
  parts.panel.style.boxSizing = "border-box";
  parts.panel.style.width = width;
  parts.panel.tabIndex = -1;
  if (!scrollBody) return;
  // Keep Close reachable on short screens while the settings scroll.
  parts.panel.style.display = "flex";
  parts.panel.style.flexDirection = "column";
  parts.body.style.overflowY = "auto";
  parts.body.style.overscrollBehavior = "contain";
}

export function openDialog(box: HTMLElement): void {
  box.hidden = false;
}

export function closeDialog(box: HTMLElement): void {
  box.hidden = true;
}

export function hiddenFileInput(id: string, accept: string): HTMLInputElement {
  const input = document.createElement("input");
  input.id = id;
  input.type = "file";
  input.accept = accept;
  input.hidden = true;
  return input;
}

export function rangeInput(id: string, min: number, max: number, step: number, value: number): HTMLInputElement {
  const input = document.createElement("input");
  input.id = id;
  input.type = "range";
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  input.style.font = PAGE_FONT;
  input.style.width = "100%";
  input.style.accentColor = DIALOG_INK;
  return input;
}

export function numberInput(id: string, min: number, max: number, value: number): HTMLInputElement {
  const input = document.createElement("input");
  input.id = id;
  input.type = "number";
  input.min = String(min);
  input.max = String(max);
  input.step = "1";
  input.value = String(value);
  paintField(input);
  input.style.width = "4.5em";
  return input;
}

export function textInput(id: string): HTMLInputElement {
  const input = document.createElement("input");
  input.id = id;
  input.type = "text";
  paintField(input);
  input.style.width = "100%";
  return input;
}

export function selectInput(id: string): HTMLSelectElement {
  const input = document.createElement("select");
  input.id = id;
  paintField(input);
  input.style.width = "100%";
  return input;
}

export function labeledField(caption: string, control: HTMLElement, minWidth = 88): HTMLLabelElement {
  const wrapper = document.createElement("label");
  wrapper.style.display = "grid";
  wrapper.style.gap = "3px";
  wrapper.style.flex = "1 1 " + minWidth + "px";
  wrapper.style.fontWeight = "700";
  wrapper.style.fontSize = "12px";
  const span = document.createElement("span");
  span.textContent = caption;
  control.style.width = "100%";
  wrapper.append(span, control);
  return wrapper;
}

function resetDialogParagraph(p: HTMLParagraphElement): void {
  // Cloned #ask panels style every <p> as the 20px heading.
  p.style.font = PAGE_FONT;
  p.style.fontSize = "16px";
  p.style.fontWeight = "700";
  p.style.lineHeight = "1.45";
  p.style.margin = "0";
  p.style.whiteSpace = "pre-wrap";
  p.style.textAlign = "left";
}

export function statusText(id: string): HTMLParagraphElement {
  const p = document.createElement("p");
  p.id = id;
  resetDialogParagraph(p);
  return p;
}

export function fieldLabel(id: string, text = ""): HTMLParagraphElement {
  const p = statusText(id);
  p.textContent = text;
  p.style.fontSize = "15px";
  return p;
}

export function mutedText(id?: string): HTMLDivElement {
  const el = document.createElement("div");
  if (id) el.id = id;
  el.style.color = DIALOG_SUB;
  el.style.fontSize = "13px";
  el.style.fontWeight = "600";
  el.style.lineHeight = "1.35";
  return el;
}

export function valueText(id: string): HTMLOutputElement {
  const output = document.createElement("output");
  output.id = id;
  output.style.font = PAGE_FONT;
  output.style.fontWeight = "700";
  output.style.fontVariantNumeric = "tabular-nums";
  output.style.whiteSpace = "nowrap";
  return output;
}

export function section(id: string, title: string): { group: HTMLElement; header: HTMLElement; heading: HTMLElement } {
  const group = document.createElement("section");
  group.style.flex = "none";
  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.alignItems = "center";
  header.style.gap = "12px";
  header.style.marginBottom = "8px";
  const heading = document.createElement("h3");
  heading.id = id;
  heading.textContent = title;
  heading.style.font = PAGE_FONT;
  heading.style.fontWeight = "800";
  heading.style.fontSize = "18px";
  heading.style.margin = "0";
  const rule = document.createElement("div");
  rule.style.flex = "1";
  rule.style.borderTop = "1px solid " + DIALOG_LINE;
  header.append(heading, rule);
  group.setAttribute("aria-labelledby", heading.id);
  group.append(header);
  return { group, header, heading };
}

export function listRow(): HTMLDivElement {
  const item = document.createElement("div");
  item.className = "bt";
  item.style.display = "flex";
  item.style.alignItems = "center";
  item.style.flexWrap = "wrap";
  item.style.gap = "10px";
  item.style.padding = "12px 0";
  item.style.borderTop = "1px solid " + DIALOG_LINE;
  item.style.textAlign = "left";
  return item;
}

export function setDimmed(el: HTMLElement, dimmed: boolean): void {
  el.style.opacity = dimmed ? "0.45" : "1";
}

export function paintStatus(el: HTMLElement, error: boolean): void {
  el.style.color = error ? DIALOG_ERROR : "";
}

function copyBox(from: HTMLElement, to: HTMLElement): void {
  const style = getComputedStyle(from);
  to.style.display = style.display;
  to.style.justifyContent = style.justifyContent;
  to.style.alignItems = style.alignItems;
  to.style.gap = style.gap;
  to.style.marginTop = style.marginTop;
  to.style.paddingRight = style.paddingRight;
}

function copyText(from: HTMLElement, to: HTMLElement): void {
  const style = getComputedStyle(from);
  to.style.fontSize = style.fontSize;
  to.style.letterSpacing = style.letterSpacing;
  to.style.fontVariantNumeric = style.fontVariantNumeric;
  to.style.display = style.display;
  to.style.transformOrigin = style.transformOrigin;
  to.style.willChange = style.willChange;
}

export function cloneHudMeter(id: string): HudMeterParts | null {
  const miss = document.getElementById(GAME_DOM.missRow);
  const missLabel = document.getElementById(GAME_DOM.missLabel);
  const missValue = document.getElementById(GAME_DOM.missValue);
  if (!miss || !missLabel || !missValue) return null;
  const row = miss.cloneNode(true) as HTMLElement;
  row.id = id;
  const spans = row.querySelectorAll("span");
  const label = spans[0];
  const value = spans[1];
  if (!label || !value) return null;
  label.removeAttribute("id");
  label.removeAttribute("data-t");
  value.removeAttribute("id");
  copyBox(miss, row);
  copyText(missLabel, label);
  copyText(missValue, value);
  return { row, label, value };
}

export function syncHudMeter(parts: HudMeterParts): void {
  const miss = document.getElementById(GAME_DOM.missRow);
  const missLabel = document.getElementById(GAME_DOM.missLabel);
  const missValue = document.getElementById(GAME_DOM.missValue);
  if (!miss || !missLabel || !missValue) return;
  copyBox(miss, parts.row);
  copyText(missLabel, parts.label);
  copyText(missValue, parts.value);
}

export const kanaderuUi = {
  GAME_DOM,
  badge,
  cloneSongButton,
  setSongButton,
  insertSongButton,
  cloneButton,
  buttonRow,
  fitToolbarButton,
  cloneFooterButton,
  insertFooterButton,
  insertPlaybackButton,
  cloneSwitch,
  setSwitch,
  switchChecked,
  cloneDialog,
  fitDialog,
  openDialog,
  closeDialog,
  hiddenFileInput,
  rangeInput,
  numberInput,
  textInput,
  selectInput,
  labeledField,
  statusText,
  fieldLabel,
  mutedText,
  valueText,
  section,
  listRow,
  setDimmed,
  paintStatus,
  cloneHudMeter,
  syncHudMeter
};

export type KanaderuUi = typeof kanaderuUi;
