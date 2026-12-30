import type { KanaderuApi, KanaderuMod } from "../../modloader/types.ts";
import type { CustomService } from "../custom/service.ts";
import { translate, type Key } from "./labels.ts";
import { createLibrary } from "./service.ts";
import { deserialize, download, type RecordData } from "./storage.ts";
import { decodeAudio } from "./audio.ts";

type Editor = {
  edit(data: RecordData): boolean;
  deleted(id: string): void;
  back(): void;
};

export type MySongsService = {
  save(data: RecordData): Promise<void>;
  open(fromEditor?: boolean): void;
  connectEditor(editor: Editor): () => void;
};

function mount(api: KanaderuApi) {
  const custom = api.use<CustomService>("custom");
  if (!custom) throw new Error("Missing custom song loader");
  const t = (key: Key, n?: number) => translate(api, key, n);
  const songs = createLibrary(custom, () => t("untitled"));
  let editor: Editor | undefined;
  let show = (_fromEditor: boolean) => {};
  let render = () => {};
  const service: MySongsService = {
    async save(data) { await songs.save(data); render(); },
    open(fromEditor = false) { show(fromEditor); },
    connectEditor(client) {
      editor = client;
      render();
      return () => { if (editor === client) { editor = undefined; render(); } };
    }
  };
  api.provide(service);

  // Saved rows belong to the library even when there is no title footer.
  let loading = true, unavailable = false;
  if (typeof indexedDB !== "undefined") {
    void songs.restore().catch(() => { unavailable = true; }).finally(() => { loading = false; render(); });
  } else {
    loading = false;
    unavailable = true;
  }

  const anchor = document.getElementById(api.GAME_DOM.calibrationButton);
  const foot = anchor?.parentElement;
  if (!anchor || !foot) return;
  const open = api.ui.cloneFooterButton(t("library"), "my-songs-open");
  const { box, panel, body, actions } = api.ui.cloneDialog("my-songs", t("library"));
  panel.style.cssText = "box-sizing:border-box;width:min(820px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;padding:20px;touch-action:pan-y";
  panel.tabIndex = -1;
  actions.style.flexWrap = "wrap";
  const heading = panel.querySelector("p")!;
  const chartFile = api.ui.hiddenFileInput("my-songs-file",".kanaderu,.json,application/json");
  const audioFile = api.ui.hiddenFileInput("my-songs-audio-file",".ogg,.wav,audio/*");
  const info = document.createElement("div");
  info.setAttribute("role","status");
  info.style.cssText = "font-size:14px;margin-bottom:12px;overflow-wrap:anywhere";
  const records = document.createElement("div");
  body.append(info, records, chartFile, audioFile);
  let fromEditor = false, busy = false;
  let message: Key | undefined;
  let draft: RecordData | undefined;

  function button(parent: HTMLElement, key: Key, click: () => void) {
    const b = api.ui.cloneButton(t(key));
    b.removeAttribute("data-t");
    b.style.cssText = "flex:0 0 auto;min-height:36px;padding:5px 12px;font-size:15px";
    b.onclick = click;
    parent.append(b);
    return b;
  }
  function close(back = false) {
    api.ui.closeDialog(box);
    draft = undefined;
    if (back && fromEditor && editor) editor.back();
    else open.focus({ preventScroll:true });
    fromEditor = false;
  }

  async function run(task: () => Promise<void>, error: Key) {
    if (busy) return;
    busy = true;
    message = undefined;
    render();
    try { await task(); }
    catch (err) { message = error; console.warn("[Kanaderu:my-songs]", err); }
    finally { busy = false; render(); }
  }

  function row(data: RecordData) {
    const item = document.createElement("div");
    item.className = "bt";
    item.style.cssText = "display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:12px 0;border-top:1px solid #d2cec7;text-align:left";
    const description = document.createElement("div");
    description.style.cssText = "flex:1 1 190px;overflow-wrap:anywhere";
    const name = document.createElement("strong");
    name.textContent = data.project.song || t("untitled");
    const detail = document.createElement("div");
    const audio = data.audio?.name || (data.project.audioName ? t("missing") + " · " + data.project.audioName : t("silent"));
    const rating = data.project.stars ? "★ " + data.project.stars : "";
    detail.textContent = [data.project.artist, rating, t("count",data.project.notes.length),audio].filter(Boolean).join(" · ");
    detail.style.cssText = "font-size:13px;color:#645e55";
    description.append(name,detail);
    item.append(description);
    records.append(item);
    return item;
  }

  render = () => {
    open.textContent = heading.textContent = t("library");
    if (box.hidden) return;
    info.textContent = t(busy || loading ? "loading" : message ?? (unavailable ? "storage" : "libraryHint"));
    actions.replaceChildren();
    records.replaceChildren();
    actions.inert = records.inert = busy;
    if (draft) {
      const pending = draft;
      const item = row(pending);
      button(item,"audio",() => audioFile.click());
      if (pending.audio) button(item,"detach",() => { pending.audio = null; pending.project.audioName = ""; render(); });
      button(actions,"cancel",() => { draft = undefined; message = undefined; render(); });
      button(actions,"save",() => void run(async () => {
        await songs.save(pending);
        draft = undefined;
        message = "saved";
      },"storage")).classList.add("k");
      return;
    }
    for (const { data, source } of songs.entries()) {
      const item = row(data);
      button(item,"play",() => { close(); source.play(); });
      if (editor) button(item,"open",() => {
        if (editor?.edit(data)) { api.ui.closeDialog(box); fromEditor = false; }
      });
      button(item,"export",() => { download(data.project); message = "exported"; render(); });
      button(item,"delete",() => {
        if (!confirm(t("remove"))) return;
        void run(async () => {
          await songs.remove(data.id);
          editor?.deleted(data.id);
        },"storage");
      });
    }
    button(actions,"import",() => chartFile.click());
    if (fromEditor && editor) button(actions,"back",() => close(true));
    button(actions,"close",() => close()).classList.add("k");
  };

  chartFile.onchange = () => {
    const file = chartFile.files?.[0];
    chartFile.value = "";
    if (!file) return;
    void run(async () => {
      const project = deserialize(await file.text());
      if (box.hidden) return;
      if (!project.notes.length) { message = "empty"; return; }
      draft = { id: crypto.randomUUID(), project, audio: null, modified: Date.now() };
    },"invalid");
  };
  audioFile.onchange = () => {
    const audio = audioFile.files?.[0], pending = draft;
    audioFile.value = "";
    if (!pending || !audio) return;
    void run(async () => {
      await decodeAudio(audio);
      pending.audio = audio;
      pending.project.audioName = audio.name;
    },"invalid");
  };

  show = linked => {
    if (api.getMode() !== "title") return;
    fromEditor = linked;
    message = undefined;
    api.ui.openDialog(box);
    panel.scrollTop = 0;
    render();
    panel.focus({ preventScroll:true });
  };
  open.onclick = () => show(false);
  box.addEventListener("keydown", e => { if (e.key === "Escape") close(true); });
  box.addEventListener("click", e => { if (e.target === box) close(true); });
  if (api.original("i18nDom")) api.hook("i18nDom", next => { next(); render(); });

  const margin = anchor.style.marginLeft, wrap = foot.style.flexWrap, gap = foot.style.rowGap;
  // A wrapped footer needs another row of clearance above the title controls.
  const menu = document.getElementById(api.GAME_DOM.titleMenu);
  const originalBottom = menu?.style.marginBottom ?? "";
  const reserveSpace = () => {
    if (!menu) return;
    const extra = open.hidden ? 0 : foot.offsetHeight - open.offsetHeight;
    menu.style.marginBottom = extra > 0 ? extra + "px" : originalBottom;
  };
  new ResizeObserver(reserveSpace).observe(foot);
  const footer = () => {
    const title = api.getMode() === "title";
    open.hidden = !title;
    anchor.style.marginLeft = title ? "0" : margin;
    foot.style.flexWrap = title ? "wrap" : wrap;
    foot.style.rowGap = title ? "6px" : gap;
    reserveSpace();
    if (!title && !box.hidden) close();
  };
  open.style.marginLeft = "auto";
  api.ui.insertFooterButton(open,anchor);
  new MutationObserver(footer).observe(document.body,{ attributes:true, attributeFilter:["data-m"] });
  footer();
}

export const mySongsMod: KanaderuMod = {
  id: "my-songs", name: "My songs", version: "1.0.0", core: true, load: mount
};
