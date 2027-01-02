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
  const songs = createLibrary(custom);
  let editor: Editor | undefined;
  let dialog: ReturnType<typeof buildDialog> | undefined;
  const render = () => dialog?.render();
  const anchor = document.getElementById(api.GAME_DOM.calibrationButton);
  const foot = anchor?.parentElement;
  const open = foot ? api.ui.cloneFooterButton(t("library"), "my-songs-open") : null;
  const service: MySongsService = {
    async save(data) { await songs.save(data); render(); },
    open(fromEditor = false) {
      if (!open || api.getMode() !== "title") return;
      dialog ??= buildDialog(open);
      dialog.show(fromEditor);
    },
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

  if (!anchor || !foot || !open) return;
  function buildDialog(open: HTMLButtonElement) {
    const parts = api.ui.cloneDialog("my-songs", t("library"));
    const { box, panel, body, actions } = parts;
    api.ui.fitDialog(parts, "min(820px, calc(100vw - 16px))");
    actions.style.flexWrap = "wrap";
    const heading = panel.querySelector("p")!;
    const chartFile = api.ui.hiddenFileInput("my-songs-file",".kanaderu,.json,application/json");
    const audioFile = api.ui.hiddenFileInput("my-songs-audio-file",".ogg,.wav,audio/*");
    const info = api.ui.statusText("my-songs-status");
    info.setAttribute("role","status");
    const records = document.createElement("div");
    body.append(info, records, chartFile, audioFile);
    let fromEditor = false, busy = false;
    let message: Key | undefined;
    let draft: RecordData | undefined;

    function button(parent: HTMLElement, key: Key, click: () => void) {
      const b = api.ui.cloneButton(t(key));
      api.ui.fitToolbarButton(b);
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

    function row(data: RecordData, deferred = false) {
      const item = api.ui.listRow();
      const description = document.createElement("div");
      description.style.flex = "1 1 190px";
      description.style.overflowWrap = "anywhere";
      const name = document.createElement("strong");
      name.textContent = data.project.song || t("untitled");
      const detail = api.ui.mutedText();
      const audio = data.audio?.name || (deferred ? data.project.audioName
        : data.project.audioName ? t("missing") + " · " + data.project.audioName : t("silent"));
      const rating = data.project.stars ? "★ " + data.project.stars : "";
      detail.textContent = [data.project.artist, rating, t("count",data.project.notes.length),audio].filter(Boolean).join(" · ");
      description.append(name,detail);
      item.append(description);
      records.append(item);
      return item;
    }

    function render() {
      heading.textContent = t("library");
      if (box.hidden) return;
      info.textContent = t(busy || loading ? "loading" : message ?? (unavailable ? "storage" : "libraryHint"));
      api.ui.paintStatus(info, !!message || unavailable);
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
      for (const { data, source, deferred } of songs.entries()) {
        const item = row(data, deferred);
        const withAudio = (action: (record: RecordData) => void) => {
          if (!deferred) return action(data);
          void run(async () => {
            const ready = await songs.loadAudio(data.id, () => !box.hidden && api.getMode() === "title");
            if (ready) action(ready);
          }, "storage");
        };
        button(item,"playSong",() => withAudio(() => { close(); source.play(); }));
        if (editor) button(item,"open",() => withAudio(record => {
          if (editor?.edit(record)) { api.ui.closeDialog(box); fromEditor = false; }
        }));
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
    }

    chartFile.onchange = () => {
      const file = chartFile.files?.[0];
      chartFile.value = "";
      if (!file) return;
      void run(async () => {
        const project = deserialize(await file.text());
        if (box.hidden) return;
        if (!project.notes.length) { message = "emptyChart"; return; }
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

    function show(linked: boolean) {
      fromEditor = linked;
      message = undefined;
      api.ui.openDialog(box);
      panel.scrollTop = 0;
      render();
      panel.focus({ preventScroll:true });
    }
    box.addEventListener("keydown", e => { if (e.key === "Escape") close(true); });
    box.addEventListener("click", e => { if (e.target === box) close(true); });
    return { show, render, hide() { if (!box.hidden) close(); } };
  }

  open.onclick = () => service.open();
  if (api.original("i18nDom")) api.hook("i18nDom", next => {
    next();
    open.textContent = t("library");
    render();
  });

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
    if (!title) dialog?.hide();
  };
  open.style.marginLeft = "auto";
  api.ui.insertFooterButton(open,anchor);
  new MutationObserver(footer).observe(document.body,{ attributes:true, attributeFilter:["data-m"] });
  footer();
}

export const mySongsMod: KanaderuMod = {
  id: "my-songs", name: "My songs", version: "1.1.0", core: true, load: mount
};
