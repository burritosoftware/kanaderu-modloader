import { MAX_SECONDS } from "../custom/runtime/constants.ts";
import type { NoteInput } from "../custom/types.ts";
import { beat, clamp, createNote, moveNote, round, snap, step, type Nail, type Project } from "./model.ts";
import { paint } from "./view.ts";
import type { EditorUi } from "./ui.ts";

type Controller = {
  project(): Project;
  cursor(): number;
  selected(): number;
  brush(): number;
  peaks(): Float32Array | undefined;
  seek(time: number): void;
  stop(): void;
  select(index: number): void;
  edit(index: number, note?: NoteInput): void;
};

export function bindBoard(ui: EditorUi, app: Controller) {
  const canvas = ui.canvas;
  let view: ReturnType<typeof paint>;
  let ghost: NoteInput | undefined;
  let drag: {
    pointer: number; x: number; y: number; time: number; index: number;
    release: boolean; ruler: boolean; moved: boolean; note?: NoteInput;
  } | undefined;

  function draw() {
    if (ui.box.hidden || ui.workspace.hidden || !canvas.clientWidth) return;
    view = paint(canvas, { project: app.project(), cursor: app.cursor(), selected: app.selected(),
      zoom: Number(ui.zoom.value), angle: Number(ui.camera.value), peaks: app.peaks(),
      ghost, moving: ghost ? drag?.index : undefined });
  }
  function cancel() {
    ghost = drag = undefined;
    draw();
  }
  function xy(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * canvas.clientWidth / rect.width,
      y: (e.clientY - rect.top) * canvas.clientHeight / rect.height };
  }

  canvas.oncontextmenu = event => event.preventDefault();
  canvas.onpointerdown = e => {
    if (!view || drag || !e.isPrimary) return;
    e.preventDefault();
    canvas.focus({preventScroll:true});
    app.stop();
    const { x, y } = xy(e);
    const ruler = y >= view.ruler;
    const hit = !ruler ? view.pick(x,y) : undefined;
    if (!ruler && (app.brush() === 7 || e.button === 2)) {
      if (hit) app.edit(hit.index);
      return;
    }
    const time = clamp(view.timeAt(x),0,MAX_SECONDS);
    const index = hit?.index ?? -1;
    drag = { pointer:e.pointerId, x, y, time, index, moved:false, ruler, release:!!hit?.release, note:app.project().notes[index] };
    canvas.setPointerCapture(e.pointerId);
    if (ruler) app.seek(time);
    else if (!hit) {
      const p = app.project();
      const t = snap(p,time);
      ghost = createNote(app.brush() as Nail,t,round(t+beat(p)));
      draw();
    }
  };
  canvas.onpointermove = e => {
    if (!view) return;
    const {x,y} = xy(e);
    if (!drag) {
      canvas.style.cursor = y >= view.ruler ? "ew-resize" : view.pick(x,y) ? "grab" : "crosshair";
      return;
    }
    if (e.pointerId !== drag.pointer) return;
    const delta = (x - drag.x) / view.px;
    if (drag.ruler) {
      app.seek(drag.time + delta);
      return;
    }
    if (Math.hypot(x-drag.x,y-drag.y) < 4 && !drag.moved) return;
    drag.moved = true;
    const p = app.project();
    const note = drag.note;
    if (note) {
      ghost = drag.release && note.kind !== "tap"
        ? { ...note, end: snap(p,note.end + delta) }
        : moveNote(note,snap(p,note.t + delta));
    } else {
      const a = snap(p,drag.time), b = snap(p,drag.time+delta);
      ghost = app.brush() === 4 || app.brush() === 5
        ? createNote(app.brush() as Nail,Math.min(a,b),a === b ? round(a + beat(p)) : Math.max(a,b))
        : createNote(app.brush() as Nail,b,b);
    }
    draw();
  };
  canvas.onpointerup = e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const action = drag, next = ghost;
    drag = ghost = undefined;
    if (action.ruler) return;
    if (next) app.edit(action.index,next);
    else app.select(action.index);
  };
  canvas.onlostpointercapture = () => { if (drag) cancel(); };
  canvas.onpointercancel = cancel;
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    if (drag) return;
    const delta = e.deltaY || e.deltaX;
    if (e.ctrlKey || e.metaKey) {
      ui.zoom.value = String(Number(ui.zoom.value) * Math.exp(-delta/500));
      draw();
    } else app.seek(app.cursor() + Math.sign(delta)*Math.max(step(app.project()),Math.abs(delta)/view.px));
  }, { passive:false });
  ui.camera.oninput = ui.zoom.oninput = draw;
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  return { draw, cancel, dragging: () => !!drag, dispose: () => observer.disconnect() };
}
