import type { KanaderuApi, KanaderuMod } from "../../modloader/types.ts";
import type { CustomService } from "../custom/service.ts";
import type { NoteInput, SongSource } from "../custom/types.ts";
import { MAX_SECONDS } from "../custom/runtime/constants.ts";
import { Preview, decodeTrack, type Track } from "./audio.ts";
import { bindBoard } from "./board.ts";
import { translate, type Key } from "./labels.ts";
import { History, beat, blank, chartForPlay, clamp, createNote, duration, editNote, endOf,
  moveNote, nailType, round, snap, step, type Nail, type Project } from "./model.ts";
import { deserialize, download, type RecordData } from "../my-songs/storage.ts";
import type { MySongsService } from "../my-songs/index.ts";
import { buildUi } from "./ui.ts";
import { timestamp } from "./view.ts";

function mount(api: KanaderuApi) {
  const custom = api.use<CustomService>("custom");
  if (!custom) throw new Error("Missing custom song loader");
  const anchor = document.getElementById(api.GAME_DOM.calibrationButton);
  if (!anchor || !anchor.parentElement) throw new Error("Missing calibration button");
  const library = api.use<MySongsService>("my-songs");
  if (!library) throw new Error("Missing My songs service");
  const open = api.ui.cloneFooterButton(translate(api,"editor"),"editor-open");
  let editor: ReturnType<typeof createEditor> | undefined;
  const ensure = () => editor ??= createEditor(api, custom, library, open);
  open.onclick = () => { if (api.getMode() === "title") ensure().show(); };
  const detachEditor = library.connectEditor({
    edit: data => api.getMode() === "title" && ensure().edit(data),
    deleted: id => editor?.deleted(id),
    back: () => editor?.show()
  });
  api.hook("toTitle", next => {
    const result = next();
    editor?.returnFromTest();
    return result;
  });
  if (api.original("i18nDom")) api.hook("i18nDom", next => {
    next();
    open.textContent = translate(api,"editor");
    editor?.localize();
  });

  function footer() {
    open.hidden = api.getMode() !== "title";
    if (open.hidden) editor?.hide();
  }
  api.ui.insertFooterButton(open,anchor);
  const observer = new MutationObserver(footer);
  observer.observe(document.body,{ attributes:true, attributeFilter:["data-m"] });
  footer();

  return () => {
    observer.disconnect();
    detachEditor();
    editor?.dispose();
    open.remove();
  };
}

function createEditor(api: KanaderuApi, custom: CustomService, library: MySongsService, open: HTMLButtonElement) {
  const ui = buildUi(api);
  const { t } = ui;
  const preview = new Preview();
  let testSource: SongSource | undefined;
  let live = true, busy = false, dirty = false;
  let history = new History();
  let currentId: string | null = null;
  let selected = -1, brush = 1, cursor = 0;
  let message: Key | undefined;
  const project = () => history.project;
  const selectedNote = () => project().notes[selected];
  const length = () => duration(project(),preview.track?.buffer.duration);
  const viewEnd = () => Math.min(MAX_SECONDS, Math.max(30,length() + 4,cursor + 2));
  const board = bindBoard(ui, {
    project, selected: () => selected, cursor: () => cursor, brush: () => brush,
    peaks: () => preview.track?.peaks, stop, select, seek, edit
  });

  function status(key?: Key) {
    message = key;
    const hint = brush === 5 ? "plateHint" : brush === 4 ? "holdHint" : brush === 7 ? "eraseHint" : "instructions";
    ui.status.textContent = key ? t(key) : t("count",project().notes.length) + " · " + t(hint);
    api.ui.paintStatus(ui.status, !!key && ["invalid","storage","collision","range","empty"].includes(key));
  }

  function draw() {
    ui.clock.textContent = timestamp(cursor);
    ui.position.max = String(viewEnd());
    ui.position.value = String(cursor);
    ui.play.textContent = t(preview.playing ? "pause" : "play");
    board.draw();
  }

  function render() {
    const p = project();
    ui.title.value = p.song;
    ui.artist.value = p.artist;
    ui.stars.value = String(p.stars ?? "");
    ui.bpm.value = String(p.bpm);
    ui.offset.value = String(p.offsetMs);
    ui.volume.value = String(Math.round((p.volume ?? 1)*100));
    ui.end.value = String(p.endTime);
    ui.snap.value = String(p.grid);
    ui.filename.textContent = preview.track?.file.name || (p.audioName ? t("missing") + " · " + p.audioName : t("silent"));
    ui.detach.hidden = !p.audioName;
    ui.undo.disabled = !history.canUndo;
    ui.redo.disabled = !history.canRedo;
    ui.save.textContent = t("save") + (dirty ? " *" : "");
    ui.copy.disabled = !p.notes.length;
    ui.brushes.forEach((b,i) => {
      b.classList.toggle("k",brush === i+1);
      b.setAttribute("aria-pressed",String(brush === i+1));
    });
    ui.add.disabled = brush === 7;
    for (const b of [ui.undo,ui.redo,ui.add,ui.copy]) api.ui.setDimmed(b, b.disabled);
    const note = selectedNote();
    ui.inspector.hidden = !note;
    if (note) {
      ui.start.value = String(note.t);
      ui.release.value = String(endOf(note));
      ui.release.parentElement!.hidden = note.kind === "tap";
      ui.strikes.parentElement!.hidden = note.kind !== "plate";
      ui.strikes.value = String(note.kind === "plate" ? note.count : 5);
      ui.size.value = String(Math.round(100*(note.scale ?? 1)));
      ui.type.value = String(nailType(note));
    }
    status(message);
    draw();
  }
  function stop() {
    preview.stop();
    ui.play.textContent = t("play");
  }
  function seek(time: number) {
    stop();
    cursor = round(clamp(time,0,MAX_SECONDS));
    draw();
  }
  function select(index: number) {
    selected = index;
    message = undefined;
    render();
  }
  function change(p: Project, index = -1) {
    stop();
    history.commit(p);
    dirty = true;
    select(index);
  }
  function edit(index: number, note?: NoteInput) {
    try {
      const p = editNote(project(),index,note);
      change(p,note ? p.notes.indexOf(note) : -1);
    } catch (err) {
      status(err instanceof Error && err.message === "collision" ? "collision" : "range");
      render();
    }
  }
  function travel(redo: boolean) {
    stop();
    if (history.travel(redo)) { dirty = true; select(-1); }
  }
  function choose(tool: number) {
    brush = tool;
    select(-1);
  }
  function place() {
    if (brush === 7) return;
    const p = project(), time = snap(p,cursor);
    edit(-1, createNote(brush as Nail,time,round(time+beat(p))));
  }
  function play() {
    if (preview.playing) { stop(); return; }
    const end = length() || viewEnd();
    if (cursor >= end) cursor = 0;
    preview.play(cursor,end,project().volume ?? 1,time => { cursor = time; draw(); }, () => {
      stop(); status("invalid");
    });
    draw();
  }

  ui.brushes.forEach((b,i) => b.onclick = () => choose(i+1));
  ui.position.oninput = () => seek(Number(ui.position.value));
  ui.play.onclick = play;
  ui.add.onclick = place;
  ui.remove.onclick = () => edit(selected);
  ui.duplicate.onclick = () => {
    const n = selectedNote();
    if (n) edit(-1,moveNote(n,round(endOf(n)+step(project()))));
  };
  ui.undo.onclick = () => travel(false);
  ui.redo.onclick = () => travel(true);
  ui.more.onclick = () => { ui.settings.hidden = !ui.settings.hidden; };
  ui.title.onchange = () => change({...project(),song:ui.title.value.trim()},selected);
  ui.artist.onchange = () => change({...project(),artist:ui.artist.value.trim()},selected);
  ui.stars.onchange = () => change({...project(),stars:ui.stars.value ? Number(ui.stars.value) : undefined},selected);
  ui.snap.onchange = () => change({...project(),grid:Number(ui.snap.value)},selected);
  for (const [control,key] of [[ui.bpm,"bpm"],[ui.offset,"offsetMs"],[ui.end,"endTime"],[ui.volume,"volume"]] as const) {
    control.onchange = () => {
      if (!control.value || !control.validity.valid) { status("range"); render(); return; }
      change({...project(),[key]:control.valueAsNumber / (key === "volume" ? 100 : 1)},selected);
    };
  }
  for (const control of [ui.start,ui.release,ui.strikes,ui.size,ui.type]) {
    control.onchange = () => {
      const n = selectedNote();
      if (!n) return;
      if (!control.value || !control.validity.valid) { status("range"); render(); return; }
      const type = Number(ui.type.value) as Nail;
      const start = ui.start.valueAsNumber;
      const end = n.kind !== "tap" ? ui.release.valueAsNumber : round(start + beat(project()));
      edit(selected,control === ui.start ? moveNote(n,start) : createNote(type,start,end,ui.size.valueAsNumber/100,ui.strikes.valueAsNumber));
    };
  }

  function reset(p: Project, track: Track | null, id: string | null, changed: boolean) {
    board.cancel();
    history = new History(p);
    currentId = id;
    dirty = changed;
    preview.attach(track);
    selected = -1; cursor = 0; brush = 1;
    ui.panel.scrollTop = 0;
    select(-1);
  }
  function discard() { return !dirty || window.confirm(t("discard")); }

  async function run(task: () => Promise<void>, error: Key) {
    if (!live || busy) return;
    busy = true;
    for (const button of [ui.save,ui.songs,ui.fresh,ui.load,ui.download]) button.disabled = busy;
    stop();
    ui.workspace.inert = true;
    status("loading");
    try { await task(); }
    catch (err) {
      if (live) { status(error); console.warn("[Kanaderu:editor]",err); }
    } finally {
      busy = false;
      for (const button of [ui.save,ui.songs,ui.fresh,ui.load,ui.download]) button.disabled = busy;
      ui.workspace.inert = false;
      if (live && message === "loading") status();
    }
  }

  function save(copy: boolean) {
    if (!project().notes.length) return status("empty");
    const id = !copy && currentId ? currentId : crypto.randomUUID();
    const data = { id, project: project(), audio: preview.track?.file ?? null, modified:Date.now() };
    void run(async () => {
      await library.save(data);
      if (!live) return;
      currentId = id;
      dirty = false;
      status("saved");
      render();
    },"storage");
  }

  const client = {
    edit(data: RecordData) {
      if (busy || !discard()) return false;
      show();
      void run(async () => {
        const audio = data.audio ? await decodeTrack(data.audio) : null;
        if (live) reset(data.project,audio,data.id,false);
      },"invalid");
      return true;
    },
    deleted(id: string) {
      if (id === currentId) { currentId = null; dirty = true; render(); }
    }
  };

  ui.save.onclick = () => save(false);
  ui.copy.onclick = () => save(true);
  ui.songs.onclick = () => { close(); library.open(true); };
  ui.download.onclick = () => { download(project()); status("exported"); };
  ui.fresh.onclick = () => { if (!busy && discard()) reset(blank(),null,null,false); };
  ui.load.onclick = () => { if (!busy) ui.chartFile.click(); };
  ui.chartFile.onchange = () => {
    const file = ui.chartFile.files?.[0];
    ui.chartFile.value = "";
    if (!file || !discard()) return;
    void run(async () => {
      const p = deserialize(await file.text());
      if (live) reset(p,null,null,true);
    },"invalid");
  };
  function attach(track: Track | null) {
    preview.attach(track);
    history = new History({...project(),audioName:track?.file.name ?? ""});
    dirty = true;
    select(-1);
  }
  ui.audio.onclick = () => ui.audioFile.click();
  ui.detach.onclick = () => attach(null);
  ui.audioFile.onchange = () => {
    const file = ui.audioFile.files?.[0];
    ui.audioFile.value = "";
    if (!file) return;
    void run(async () => {
      const track = await decodeTrack(file);
      if (live) attach(track);
    },"invalid");
  };

  function close() {
    stop();
    board.cancel();
    api.ui.closeDialog(ui.box);
    open.focus({preventScroll:true});
  }
  function show() {
    if (!live || api.getMode() !== "title") return;
    api.ui.openDialog(ui.box);
    ui.panel.focus({preventScroll:true});
    render();
  }
  function playtest(fromHere: boolean) {
    if (busy || !project().notes.length) return status(busy ? "loading" : "empty");
    if (api.getMode() !== "title") return;
    close();
    testSource ??= custom.registerSource({id:"editor-preview",title:"Untitled"});
    testSource.set(chartForPlay(project()),preview.track?.buffer);
    if (fromHere) custom.seekTo(cursor);
    testSource.play();
  }
  ui.test.onclick = () => playtest(false);
  ui.here.onclick = () => playtest(true);
  ui.close.onclick = close;
  ui.box.addEventListener("click", e => { if (e.target === ui.box) close(); });
  ui.box.addEventListener("keydown", e => {
    if (e.key === "Escape") { close(); return; }
    if (busy || board.dragging() || (e.target as HTMLElement).closest("input,select,textarea")) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (key === "z" || key === "y")) travel(e.shiftKey || key === "y");
    else if (e.ctrlKey || e.metaKey || e.altKey) return;
    else if (e.code === "Space") { if (!e.repeat) play(); }
    else if (/^[1-7]$/.test(key)) choose(Number(key));
    else if (key === "arrowleft" || key === "arrowright") {
      const delta = step(project()) * (key === "arrowleft" ? -1 : 1);
      const n = selectedNote();
      if (n && e.shiftKey) edit(selected,moveNote(n,round(n.t+delta)));
      else seek(cursor+delta);
    } else if ((key === "delete" || key === "backspace") && selected >= 0) edit(selected);
    else if (key === "enter" && !(e.target as HTMLElement).closest("button")) place();
    else return;
    e.preventDefault();
  });

  return {
    ...client,
    show,
    hide() { if (!ui.box.hidden) close(); },
    localize() { ui.localize(); render(); },
    returnFromTest() {
      if (!testSource) return;
      testSource.dispose();
      testSource = undefined;
      show();
    },
    dispose() {
      live = false;
      board.dispose();
      preview.attach(null);
      ui.box.remove();
      testSource?.dispose();
    }
  };
}

let dispose: (() => void) | undefined;
export const editorMod: KanaderuMod = {
  id: "editor",
  name: "Chart editor",
  version: "1.1.0",
  load(api) { dispose = mount(api); },
  unload() { dispose?.(); dispose = undefined; }
};
