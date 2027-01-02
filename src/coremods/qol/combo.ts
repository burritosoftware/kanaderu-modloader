import type { KanaderuApi } from "../../modloader/types.ts";

const ROW_ID = "kanaderu-combo";

let row: HTMLElement | null = null;
let label: HTMLElement | null = null;
let value: HTMLElement | null = null;
let shown = -1;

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

function mountCombo(api: KanaderuApi): void {
  const host = document.getElementById("jd");
  const miss = document.getElementById("ms");
  const missLabel = document.getElementById("jl");
  const missValue = document.getElementById("jn");
  if (!host || !miss || !missLabel || !missValue) return;
  if (!row) {
    row = miss.cloneNode(true) as HTMLElement;
    row.id = ROW_ID;
    const spans = row.querySelectorAll("span");
    label = spans[0] || null;
    value = spans[1] || null;
    if (label) {
      label.removeAttribute("id");
      label.removeAttribute("data-t");
      label.textContent = api.t("COMBO");
    }
    if (value) value.removeAttribute("id");
  }
  copyBox(miss, row);
  if (label) copyText(missLabel, label);
  if (value) copyText(missValue, value);
  if (row.parentElement !== host) host.appendChild(row);
}

export function syncCombo(api: KanaderuApi): void {
  mountCombo(api);
  if (!value) return;
  const next = Math.max(0, api.getStreak() | 0);
  if (next === shown) return;
  shown = next;
  value.textContent = String(next);
}

export function localizeCombo(api: KanaderuApi): void {
  if (label) label.textContent = api.t("COMBO");
}

export function resetCombo(): void {
  shown = -1;
}

export function hideCombo(): void {
  row?.remove();
  row = null;
  label = null;
  value = null;
  shown = -1;
}
