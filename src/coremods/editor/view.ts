import type { NoteInput } from "../custom/types.ts";
import { beat, endOf, nailType, step, type Project } from "./model.ts";

type Point = [number, number];
type Vertex = [number, number, number];
type Hit = { index: number; release: boolean; a: Point; b: Point; radius: number };
export type Scene = {
  project: Project; cursor: number; selected: number; zoom: number; angle: number;
  peaks?: Float32Array; ghost?: NoteInput; moving?: number;
};

export function timestamp(value: number): string {
  const ms = Math.round(value * 1000);
  return Math.floor(ms / 60000) + ":" + (ms / 1000 % 60).toFixed(3).padStart(6, "0");
}

// Orthographic camera. Each 3D vertex is rotated around the vertical axis,
// then pitched toward the board. The ruler shares the lane's projected X.
export function camera(width: number, height: number, angle: number, zoom: number, cursor: number) {
  const cx = width * 0.28, cy = (height - 52) * 0.59;
  const yaw = angle * Math.PI / 180;
  const pitch = 0.62;
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const rise = Math.sin(pitch), up = Math.cos(pitch);
  const px = zoom * cos;
  function point(x: number, y = 0, z = 0): Point {
    return [cx + x * cos + z * sin, cy - y * up + (z * cos - x * sin) * rise];
  }
  function timeAt(x: number, y?: number): number {
    const offset = y === undefined ? (x - cx) / cos : (x - cx) * cos - (y - cy) / rise * sin;
    return cursor + offset / zoom;
  }
  return { point, timeAt, cx, cy, px };
}

export function paint(canvas: HTMLCanvasElement, scene: Scene) {
  const { project: p, cursor, angle, zoom, selected, peaks } = scene;
  const w = canvas.clientWidth || 600, h = canvas.clientHeight || 280;
  const ratio = Math.min(2, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * ratio)) canvas.width = Math.round(w * ratio);
  if (canvas.height !== Math.round(h * ratio)) canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const { point, timeAt, cx, px } = camera(w, h, angle, zoom, cursor);
  const ruler = h - 52;
  const xAt = (t: number) => (t - cursor) * zoom;
  const left = timeAt(-100), right = timeAt(w + 100);
  const hits: Hit[] = [];
  const half = Math.min(75, h * 0.22);
  function line(a: Point, b: Point, color: string, size = 1) {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b);
    ctx.strokeStyle = color; ctx.lineWidth = size; ctx.stroke();
  }
  function face(vertices: Vertex[], color: string) {
    ctx.beginPath();
    for (const v of vertices) ctx.lineTo(...point(...v));
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function disc(at: Point, radius: number, color: string, aspect = 1) {
    ctx.beginPath(); ctx.ellipse(...at, radius, radius * aspect, 0, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  }
  function strip(x: number, end: number, y: number, depth: number, color: string) {
    face([[x,y,-depth], [end,y,-depth], [end,y,depth], [x,y,depth]], color);
  }

  ctx.fillStyle = "#e9e4db"; ctx.fillRect(0,0,w,h);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,w,ruler); ctx.clip();
  const a = xAt(Math.max(0, left)), b = xAt(right);
  strip(a, b, -30, half + 4, "#46342126");
  face([[a,0,half], [b,0,half], [b,-19,half], [a,-19,half]], "#a66b40");
  face([[a,0,-half], [a,0,half], [a,-19,half], [a,-19,-half]], "#895733");
  strip(a,b,0,half,"#e8ba7d");
  for (let k = 0; k < 24; k++) {
    const z = half * (k / 12 - 1);
    line(point(a,0,z),point(b,0,z),k % 3 ? "#77441613" : "#fff8cb50",1 + k % 3);
  }
  line(point(a,0,half),point(b,0,half),"#ffdfa6",2);
  line(point(a,0),point(b,0),"#75411888",1);
  const origin = p.offsetMs / 1000, interval = p.grid ? step(p) : beat(p);
  const subdivisions = p.grid || 1;
  const stride = px * interval < 6 ? subdivisions : 1;
  const first = Math.floor((Math.max(left,0) - origin) / interval / stride) * stride;
  const marks: { x: number; beat: number }[] = [];
  for (let i = first; origin + i * interval <= right; i += stride) {
    const t = origin + interval * i;
    if (t < 0) continue;
    const x = xAt(t), strong = i % subdivisions === 0;
    const bar = i % (4 * subdivisions) === 0;
    line(point(x,0,-half),point(x,0,half),bar ? "#5c371daf" : strong ? "#703b2366" : "#ffffff80",bar ? 2 : 1);
    if (bar) line(point(x,0,half),point(x,-19,half),"#58371e",2);
    if (strong) marks.push({ x: point(x)[0], beat: i / subdivisions });
  }
  strip(-1.5,1.5,0,half,"#bd3d25");
  const colors = ["", "#455466", "#a95f22", "#25252a", "#91452f", "#467181", "#d39412"];
  // Revolve cross sections into faceted shafts, domes and bent heads.
  function nail(x: number, note: NoteInput, index: number) {
    const type = nailType(note), color = colors[type];
    const scale = Math.min(1.75, note.scale ?? 1) * Math.min(1, h / 280);
    const height = [0,47,40,68,56,47,68][type] * scale;
    const r = [0,8,9,12,13,8,15][type] * scale;
    const bend = type === 4 ? -r * 1.25 : 0;
    const base = point(x), head = point(x + bend,height);
    const active = index === selected || index < 0;
    const end = xAt(endOf(note));
    if (note.kind === "plate") {
      strip(x,end,0,15,"#435361");
      strip(x,end,2,13,"#94a7ad");
      for (let j = 1; j < note.count; j++) {
        const u = x + (end-x)*j/(note.count-1);
        const top = point(u,15*scale);
        line(point(u),top,"#344654",5*scale);
        disc(top,5*scale,"#253c47",0.6);
        disc(top,3.5*scale,"#d6e6eb",0.6);
      }
      disc(point(end),9,"#164c59");
      disc(point(end),5,"#dcfcff");
      hits.push({index,release:true,a:point(end),b:point(end),radius:17});
      hits.push({index,release:false,a:base,b:point(end - Math.min(10, (end-x)/2)),radius:10});
    }
    if (type === 4) {
      strip(x,end,1,9,"#8d3823");
      strip(x,end,1.2,4,"#f9b698");
      disc(point(end),9,"#772c1e");
      disc(point(end),5,"#fff1d5");
      hits.push({index,release:true,a:point(end),b:point(end),radius:17});
    }
    if (index >= 0) hits.push({index,release:false,a:base,b:head,radius:Math.max(11,r+3)});
    line(base,point(x+height*0.5,0,18),"#4c291f38",r*0.8);
    disc(base,r*1.1,"#49281970",0.58);
    if (active) {
      disc(base,r+6,"#006d69",0.58); disc(base,r+3,"#fff9ee",0.58);
      line(head,base,"#00766d",r*1.3);
    }
    const rings = [[0,0,r*0.34],[0,height*0.5,r*0.33],[bend,height-6,r*0.33],
      [bend,height-6,r],[bend,height,type===2 ? r*0.65 : r]];
    if (type===2) rings.push([bend,height+2,r*0.24]);
    const sides = 16;
    const vertex = (ring: number, k: number): Vertex => {
      const [dx,y,size] = rings[ring];
      const phi = k * 2 * Math.PI / sides;
      return [x + dx + Math.cos(phi)*size,y,Math.sin(phi)*size];
    };
    for (let j = 1; j < rings.length; j++) {
      for (let k = 0; k < sides; k++) {
        const phi = (k+0.5)*2*Math.PI/sides;
        if (Math.sin(phi - angle*Math.PI/180) < 0) continue;
        const quad = [vertex(j-1,k), vertex(j-1,k+1), vertex(j,k+1), vertex(j,k)];
        face(quad, color);
        const light = Math.sin(phi-0.95);
        face(quad, light > 0 ? "rgba(255,255,255," + (light**5*0.68) + ")" : "#0004");
      }
    }
    face(Array.from({length:sides},(_,k)=>vertex(rings.length-1,k)), active ? "#006d69" : color);
    if (type !== 2) disc(head,r*0.62,active ? "#67dacf" : ["","#adbac7","#ffc875","#78787b","#d0895c","#b8dfed","#ffdf66"][type],0.58);
  }
  for (let i = p.notes.length - 1; i >= 0; i--) {
    const n = p.notes[i];
    if (n.t > right || scene.moving === i) continue;
    if (endOf(n) < left) break;
    nail(xAt(n.t),n,i);
  }
  if (scene.ghost) {
    ctx.globalAlpha = 0.65;
    nail(xAt(scene.ghost.t),scene.ghost,-1);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  ctx.fillStyle = "#f9f7f3"; ctx.fillRect(0,ruler,w,52);
  ctx.fillStyle = "#67645f"; ctx.font = "bold 12px Georgia,serif";
  let previous = -60;
  for (const mark of marks) {
    const bar = mark.beat % 4 === 0;
    line([mark.x,ruler],[mark.x,ruler+(bar ? 10 : 5)],bar ? "#35312c" : "#afa99f");
    if (mark.x - previous > 46) {
      ctx.fillText(String(mark.beat+1), mark.x+4, ruler+13);
      previous = mark.x;
    }
  }
  if (peaks) {
    for (let x = 0; x < w; x+=2) {
      const i = Math.floor(timeAt(x)*100);
      if (i<0 || i>=peaks.length) continue;
      const v = 14*Math.sqrt(peaks[i]);
      line([x,h-18-v],[x,h-18+v],"#476e69",1.5);
    }
  } else line([0,h-18],[w,h-18],"#d0c8bf");
  for (const n of p.notes) {
    if (n.t > right) break;
    if (endOf(n) < left) continue;
    const x = point(xAt(n.t))[0];
    ctx.fillStyle = colors[nailType(n)];
    ctx.fillRect(x-1.5,h-6,Math.max(3,(endOf(n)-n.t)*px),5);
  }
  line([cx,ruler],[cx,h],"#bd3d25",2);
  disc([cx,ruler+3],4,"#bd3d25");

  function pick(x: number, y: number) {
    let best: Hit | undefined, distance = Infinity;
    for (const hit of hits) {
      const [ax,ay] = hit.a, dx = hit.b[0]-ax, dy = hit.b[1]-ay;
      const k = Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy || 1)));
      const d = Math.hypot(x-ax-k*dx, y-ay-k*dy);
      if (d < hit.radius && d < distance) { distance = d; best = hit; }
    }
    return best;
  }
  return { pick, timeAt, ruler, px };
}
