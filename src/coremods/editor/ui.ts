import type { KanaderuApi } from "../../modloader/types.ts";
import { grids } from "./model.ts";
import { translate, type Key } from "./labels.ts";

export const types: Key[] = ["regular", "dome", "large", "hold", "plate", "gold", "erase"];

export function buildUi(api: KanaderuApi) {
  const ui = api.ui;
  const t = (key: Key, count?: number) => translate(api, key, count);
  const { box, body, panel, actions } = ui.cloneDialog("chart-editor", t("editor"));
  const heading = panel.querySelector("p")!;
  const translations: Array<() => void> = [];
  function label(node: HTMLElement, key: Key) {
    const paint = () => { node.textContent = t(key); };
    translations.push(paint);
    paint();
  }
  function row(parent: HTMLElement) {
    const node = document.createElement("div");
    node.className = "bt";
    node.style.cssText = "display:flex;align-items:center;flex-wrap:wrap;gap:6px";
    parent.append(node);
    return node;
  }
  function button(parent: HTMLElement, key: Key, id?: string) {
    const node = ui.cloneButton(t(key), id && "editor-" + id);
    node.removeAttribute("data-t");
    node.style.cssText = "flex:0 0 auto;min-height:34px;padding:5px 10px;font:inherit;font-weight:700;line-height:1.2";
    parent.append(node);
    return node;
  }
  function action(parent: HTMLElement, key: Key) {
    const node = button(parent,key,key);
    label(node,key);
    return node;
  }
  function field<T extends HTMLInputElement | HTMLSelectElement>(parent: HTMLElement, key: Key, control: T, width: number) {
    const wrapper = document.createElement("label");
    wrapper.style.cssText = "font-weight:700;font-size:12px;display:grid;gap:3px;flex:1 1 " + width + "px";
    const caption = document.createElement("span");
    label(caption, key);
    control.id = "editor-" + key;
    control.style.cssText = "font:inherit;font-size:14px;line-height:1.25;color:inherit;background:#faf9f6;padding:5px 7px;border:1px solid #aba69e;border-radius:4px;width:100%;min-height:33px;user-select:text;-webkit-user-select:text";
    wrapper.append(caption,control);
    parent.append(wrapper);
    return control;
  }
  function numeric(parent: HTMLElement, key: Key, min: number, max: number, width: number) {
    const control = ui.numberInput("editor-"+key,min,max,0);
    control.step = "any";
    return field(parent,key,control,width);
  }
  function slider(parent: HTMLElement, key: Key, min: number, max: number, value: number) {
    const control = ui.rangeInput("editor-"+key,min,max,1,value);
    field(parent,key,control,88);
    control.style.cssText = "width:100%;margin:0;accent-color:#151515;height:18px";
    return control;
  }
  function file(id: string, accept: string) {
    const node = ui.hiddenFileInput("editor-"+id,accept);
    box.append(node);
    return node;
  }
  box.style.zIndex = "15";
  panel.style.cssText = "box-sizing:border-box;width:min(1100px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;padding:clamp(10px,2vw,22px);font-size:14px;touch-action:pan-y";
  panel.tabIndex = -1;
  body.style.marginBottom = "8px";
  body.style.gap = "10px";
  actions.style.cssText = "flex-wrap:wrap;align-items:center;gap:6px";
  const header = row(body);
  header.append(heading);
  heading.style.cssText = "font-size:22px;line-height:1.25;margin:0 auto 0 0";
  label(heading,"editor");
  const songs = action(header,"library");
  const fresh = action(header,"new");
  const load = action(header,"import");
  const download = action(header,"export");
  const save = action(header,"save");
  save.classList.add("k");
  const copy = action(header,"copy");
  const close = action(header,"close");
  const chartFile = file("file",".kanaderu,.json,application/json");
  const audioFile = file("audio-file",".ogg,.wav,audio/*");

  const workspace = document.createElement("div");
  workspace.style.cssText = "display:grid;gap:9px;grid-template-columns:minmax(0,1fr)";
  body.append(workspace);
  const meta = row(workspace);
  meta.style.alignItems = "end";
  const title = field(meta,"song",document.createElement("input"),145);
  const artist = field(meta,"artist",document.createElement("input"),115);
  const stars = field(meta,"stars",document.createElement("select"),96);
  const bpm = numeric(meta,"bpm",10,1000,62);
  const snap = field(meta,"grid",document.createElement("select"),92);
  const more = action(meta,"settings");
  const settings = row(workspace);
  settings.hidden = true;
  const offset = numeric(settings,"offset",-86400000,86400000,110);
  const end = numeric(settings,"length",0,86400,88);
  const volume = numeric(settings,"volume",0,100,82);
  const audioRow = row(workspace);
  const audio = action(audioRow,"audio");
  const filename = document.createElement("span");
  filename.style.cssText = "flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#625d55";
  audioRow.append(filename);
  const detach = action(audioRow,"detach");
  const undo = action(audioRow,"undo");
  const redo = action(audioRow,"redo");
  const tools = row(workspace);
  const brushes = types.map((key,i) => {
    const b = action(tools,key);
    b.style.flex = "1 1 auto";
    b.setAttribute("aria-keyshortcuts",String(i+1));
    return b;
  });
  const canvas = document.createElement("canvas");
  canvas.id = "editor-board";
  canvas.tabIndex = 0;
  canvas.style.cssText = "display:block;width:100%;height:clamp(210px,35dvh,420px);border-radius:7px;touch-action:none;cursor:crosshair";
  workspace.append(canvas);
  const transport = row(workspace);
  const play = button(transport,"play","play");
  play.classList.add("k");
  const clock = document.createElement("output");
  clock.style.cssText = "font-variant-numeric:tabular-nums;font-weight:700";
  transport.append(clock);
  const position = ui.rangeInput("editor-position",0,30,0.001,0);
  position.style.cssText = "flex:1 1 145px;accent-color:#151515;min-width:90px";
  transport.append(position);
  const add = action(transport,"add");
  const zoom = slider(transport,"zoom",35,650,170);
  const camera = slider(transport,"camera",-18,18,7);
  const inspector = row(workspace);
  inspector.style.alignItems = "end";
  const type = field(inspector,"type",document.createElement("select"),100);
  const start = numeric(inspector,"start",0,86400,74);
  const release = numeric(inspector,"release",0,86400,74);
  const strikes = numeric(inspector,"strikes",2,64,68);
  strikes.step = "1";
  const size = numeric(inspector,"size",10,400,62);
  const duplicate = action(inspector,"duplicate");
  const remove = action(inspector,"delete");

  const status = document.createElement("div");
  status.setAttribute("role","status");
  status.style.cssText = "flex:1 1 250px;text-align:left;font-size:13px";
  actions.append(status);
  const here = action(actions,"testHere");
  const test = action(actions,"test");
  test.classList.add("k");

  function localize() {
    for (const paint of translations) paint();
    const oldGrid = snap.value, oldType = type.value, oldStars = stars.value;
    stars.replaceChildren(new Option(t("unrated"), ""),
      ...Array.from({length:10}, (_,i) => new Option("★ " + (i+1), String(i+1))));
    stars.value = oldStars;
    snap.replaceChildren(...grids.map(n => new Option(n ? (n === 1 ? "1" : "1/"+n) + " " + t("beat") : t("free"),String(n))));
    type.replaceChildren(...types.slice(0,-1).map((k,i) => new Option(t(k),String(i+1))));
    if (oldGrid) snap.value = oldGrid;
    if (oldType) type.value = oldType;
    canvas.setAttribute("aria-label",t("instructions"));
    position.setAttribute("aria-label",t("position"));
    title.placeholder = t("untitled");
  }
  localize();
  return { t, row, button, box, panel, songs, fresh, load, download, save, close, chartFile, audioFile,
    copy, workspace, title, artist, stars, bpm, snap, more, settings, offset, end, volume, audio, filename, detach,
    undo, redo, brushes, canvas, play, clock, position, add, zoom, camera, inspector, type, start, release, strikes, size,
    duplicate, remove, status, here, test, localize };
}

export type EditorUi = ReturnType<typeof buildUi>;
