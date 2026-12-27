"use client";
import { useEffect, useRef } from "react";

/**
 * Cinematic background scenes. One engine, one visual language (deep black, soft
 * aurora light, thin luminous wireframe, sparse data glyphs), with a different
 * motif per OBSID feature:
 *   helix     – hero: a diagonal double helix turning slowly
 *   sphere    – Intelligence: a rotating neural sphere
 *   streams   – Agents: flowing paths with moving agent lights
 *   waves     – Finance: a calm wireframe wave surface
 *   lattice   – Infrastructure: a 3D lattice with travelling signals
 *   ring      – Ecosystem: a tilted torus of particles
 * Landing worlds: structure (hero), network (interactive), brain, orbits, modules, core.
 * (helix and streams are also used on the landing page, enriched with light pulses / data packets.)
 * Pauses off-screen and in hidden tabs; draws one still frame for reduced motion.
 */
export type SceneVariant =
  | "helix" | "sphere" | "streams" | "waves" | "lattice" | "ring"
  // landing-page worlds
  | "structure" | "network" | "brain" | "orbits" | "modules" | "core";
type Focus = "left" | "center" | "right";

interface P3 { x: number; y: number; z: number }
interface Ctx2 {
  ctx: CanvasRenderingContext2D; w: number; h: number; t: number; dt: number;
  /** pointer, normalised -1..1 (smoothed) */ px: number; py: number;
  /** pointer in canvas pixels; hover=false when the pointer is outside the canvas */ mx: number; my: number; hover: boolean;
  cx: number; cy: number; small: boolean; anchors: { x: number; y: number }[];
  /** per-scene persistent state, reset on resize */ state: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const LIME = "245,245,245";
const STRAND = "235,235,235";

const rotY = (p: P3, a: number): P3 => ({ x: p.x * Math.cos(a) + p.z * Math.sin(a), y: p.y, z: -p.x * Math.sin(a) + p.z * Math.cos(a) });
const rotX = (p: P3, a: number): P3 => ({ x: p.x, y: p.y * Math.cos(a) - p.z * Math.sin(a), z: p.y * Math.sin(a) + p.z * Math.cos(a) });
const project = (p: P3, cx: number, cy: number, fov: number) => {
  const s = fov / (fov + p.z);
  return { x: cx + p.x * s, y: cy + p.y * s, s, z: p.z };
};

/** Draw a line twice: a wide faint pass for glow, then a thin bright pass. */
function glowLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, a: number, color = STRAND, width = 1) {
  ctx.strokeStyle = `rgba(${color},${a * 0.16})`;
  ctx.lineWidth = width * 3.2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = `rgba(${color},${a})`;
  ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, color = LIME, halo = 0) {
  if (halo > 0) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, halo);
    g.addColorStop(0, `rgba(${color},${a * 0.45})`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, halo, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = `rgba(${color},${a})`;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

/* ------------------------------ motifs ------------------------------ */

function helix(c: Ctx2) {
  const { ctx, w, h, t, small } = c;
  const A = 0.36; // axis tilt: bottom-left → top-right
  const len = Math.hypot(w, h) * 1.15;
  const seg = small ? 110 : 170;
  const R = Math.min(h * 0.085, 64) * (small ? 0.85 : 1);
  const freq = (Math.PI * 2) / (len / (small ? 5 : 7.5));
  const spin = t * 0.00055 + c.px * 0.4;
  const cosA = Math.cos(A), sinA = Math.sin(A);
  const pts: { x: number; y: number; d: number }[][] = [[], []];
  for (let i = 0; i <= seg; i++) {
    const u = -len / 2 + (len * i) / seg;
    const theta = u * freq + spin;
    for (let s = 0; s < 2; s++) {
      const phi = theta + s * Math.PI;
      const v = R * Math.cos(phi);
      const d = Math.sin(phi); // depth -1..1
      pts[s].push({ x: c.cx + u * cosA + v * sinA, y: c.cy - u * sinA + v * cosA + c.py * 10, d });
    }
  }
  ctx.lineCap = "round";
  // rungs first so strands sit on top
  for (let i = 0; i <= seg; i += 2) {
    const a = pts[0][i], b = pts[1][i];
    const depth = (a.d + b.d) / 2;
    glowLine(ctx, a.x, a.y, b.x, b.y, 0.12 + 0.18 * (1 - Math.abs(depth)), STRAND, 0.7);
  }
  for (let s = 0; s < 2; s++) {
    for (let i = 1; i < pts[s].length; i++) {
      const p = pts[s][i - 1], q = pts[s][i];
      const a = 0.22 + 0.55 * ((p.d + 1) / 2);
      glowLine(ctx, p.x, p.y, q.x, q.y, a, STRAND, 1 + 0.6 * ((p.d + 1) / 2));
    }
  }
  // emerald light travelling through the helix
  const at = (strand: number, f: number) => {
    const x = Math.min(seg, Math.max(0, f * seg)), i = Math.floor(x), k = x - i, a = pts[strand][i], b = pts[strand][Math.min(seg, i + 1)];
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  };
  for (let m = 0; m < 4; m++) {
    const s = (t * 0.00006 + m / 4) % 1;
    const strand = m % 2;
    const edge = Math.min(1, s * 12, (1 - s) * 12); // fade in/out at the ends instead of popping
    for (let tr = 14; tr >= 0; tr--) {
      const p = at(strand, s - tr * 0.0035);
      dot(ctx, p.x, p.y, tr === 0 ? 2.4 : 1.5 - tr * 0.05, (tr === 0 ? 0.95 : 0.13 * (15 - tr) / 15) * edge, LIME, tr === 0 ? 20 : 0);
    }
  }
  for (let i = 0; i <= seg; i += 6) c.anchors.push(pts[i % 12 === 0 ? 0 : 1][i]);
}

function makeSphere(n: number) {
  const pts: P3[] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    pts.push({ x: Math.cos(g * i) * r, y, z: Math.sin(g * i) * r });
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const near = pts.map((p, j) => ({ j, d: (p.x - pts[i].x) ** 2 + (p.y - pts[i].y) ** 2 + (p.z - pts[i].z) ** 2 })).filter((o) => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 3);
    for (const o of near) if (o.j > i) edges.push([i, o.j]);
  }
  return { pts, edges };
}

function sphere(c: Ctx2, model: ReturnType<typeof makeSphere>) {
  const { ctx, w, h, t } = c;
  const R = Math.min(w, h) * (c.small ? 0.36 : 0.32);
  const ay = t * 0.00014 + c.px * 0.35, ax = 0.32 + c.py * 0.2;
  const proj = model.pts.map((p) => project(rotX(rotY({ x: p.x * R, y: p.y * R, z: p.z * R }, ay), ax), c.cx, c.cy, R * 3.2));
  for (const [i, j] of model.edges) {
    const a = proj[i], b = proj[j];
    const depth = ((-a.z - b.z) / 2 / R + 1) / 2; // 0 back … 1 front
    glowLine(ctx, a.x, a.y, b.x, b.y, 0.05 + 0.32 * depth, STRAND, 0.6 + 0.5 * depth);
  }
  proj.forEach((p, i) => {
    const depth = (-p.z / R + 1) / 2;
    const hub = i % 17 === 0;
    dot(ctx, p.x, p.y, (hub ? 2 : 1) * p.s, (hub ? 0.9 : 0.35) * (0.3 + depth), hub ? LIME : STRAND, hub ? 12 * p.s : 0);
    if (i % 9 === 0) c.anchors.push(p);
  });
  // equatorial orbit
  ctx.strokeStyle = `rgba(${LIME},0.18)`;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.ellipse(c.cx, c.cy, R * 1.35, R * 0.38, -0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const o = t * 0.0004;
  dot(ctx, c.cx + Math.cos(o) * R * 1.35 * Math.cos(-0.18) - Math.sin(o) * R * 0.38 * Math.sin(-0.18), c.cy + Math.cos(o) * R * 1.35 * Math.sin(-0.18) + Math.sin(o) * R * 0.38 * Math.cos(-0.18), 2.2, 0.9, LIME, 14);
}

function streams(c: Ctx2) {
  const { ctx, w, h, t, small } = c;
  const lines = small ? 4 : 6;
  const steps = small ? 70 : 110;
  for (let k = 0; k < lines; k++) {
    const ph = k * 1.7, f1 = 1.1 + k * 0.17, f2 = 0.8 + k * 0.11;
    const amp = h * (0.12 + 0.05 * Math.sin(k));
    const off = (k - (lines - 1) / 2) * h * 0.05;
    const pt = (s: number) => {
      const p: P3 = { x: -w * 0.65 + s * w * 1.3, y: Math.sin(s * Math.PI * 2 * f1 + ph + t * 0.00028) * amp + off + c.py * 12, z: Math.cos(s * Math.PI * 2 * f2 + ph * 0.7 + t * 0.0002) * 260 };
      return project(p, c.cx, c.cy, 700);
    };
    let prev = pt(0);
    for (let i = 1; i <= steps; i++) {
      const cur = pt(i / steps);
      const depth = ((-cur.z / 260) + 1) / 2;
      glowLine(ctx, prev.x, prev.y, cur.x, cur.y, 0.06 + 0.22 * depth, STRAND, 0.6 + 0.6 * depth);
      if (i % 22 === 0) c.anchors.push(cur);
      prev = cur;
    }
    // data packets: small luminous blocks drifting along the stream
    for (let m = 0; m < 3; m++) {
      const s = (t * (0.00003 + k * 0.000005) + m / 3 + k * 0.21) % 1;
      const q = pt(s);
      const sz = (2.5 + (m % 2) * 2) * q.s;
      ctx.strokeStyle = `rgba(${STRAND},${0.35 * q.s})`;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(q.x - sz, q.y - sz * 0.6, sz * 2, sz * 1.2);
    }
    // agent lights travelling along the path with short trails
    for (let m = 0; m < 2; m++) {
      const s = (t * (0.00005 + k * 0.000008) + m * 0.5 + k * 0.13) % 1;
      for (let tr = 6; tr >= 0; tr--) {
        const q = pt(Math.max(0, s - tr * 0.006));
        dot(ctx, q.x, q.y, tr === 0 ? 2.2 * q.s : 1.2 * q.s, tr === 0 ? 0.95 : 0.12 * (7 - tr) / 7, LIME, tr === 0 ? 16 * q.s : 0);
      }
    }
  }
}

function waves(c: Ctx2) {
  const { ctx, w, h, t, small } = c;
  const cols = small ? 20 : 34, rows = small ? 13 : 20;
  const W = w * 0.95, D = 1000, fov = 480, camY = h * 0.5;
  const horizon = c.cy - h * 0.2;
  const grid: { x: number; y: number; z: number }[][] = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    const z = (r / (rows - 1)) * D;
    for (let k = 0; k < cols; k++) {
      const x = -W + (k / (cols - 1)) * W * 2;
      const y = Math.sin(x * 0.005 + t * 0.0006) * Math.cos(z * 0.006 + t * 0.00042) * 70 + Math.sin((x + z) * 0.0035 + t * 0.0003) * 32;
      const s = fov / (fov + z);
      row.push({ x: c.cx + (x + c.px * 30) * s, y: horizon + (camY - y) * s, z });
    }
    grid.push(row);
  }
  const fade = (z: number) => 0.04 + 0.3 * (1 - z / D);
  for (let r = 0; r < rows; r++) for (let k = 1; k < cols; k++) {
    const a = grid[r][k - 1], b = grid[r][k];
    glowLine(ctx, a.x, a.y, b.x, b.y, fade(a.z), STRAND, 0.8);
  }
  for (let k = 0; k < cols; k += 2) for (let r = 1; r < rows; r++) {
    const a = grid[r - 1][k], b = grid[r][k];
    glowLine(ctx, a.x, a.y, b.x, b.y, fade(a.z) * 0.6, STRAND, 0.6);
  }
  // a few lit crests
  for (let i = 0; i < 5; i++) {
    const rf = (Math.sin(t * 0.0002 + i * 2.1) * 0.5 + 0.5) * (rows - 3) + 1;
    const r = Math.floor(rf), f = rf - r;
    const k = Math.floor((i * 0.19 + 0.12) * cols) % cols;
    const a = grid[r][k], b = grid[Math.min(rows - 1, r + 1)][k];
    const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    dot(ctx, p.x, p.y, 1.8, 0.85, LIME, 12);
    c.anchors.push(p);
  }
}

function makeLattice(nx: number, ny: number, nz: number) {
  const pts: P3[] = [];
  const idx = (x: number, y: number, z: number) => x * ny * nz + y * nz + z;
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) pts.push({ x: x - (nx - 1) / 2, y: y - (ny - 1) / 2, z: z - (nz - 1) / 2 });
  const edges: [number, number][] = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
    if (x + 1 < nx) edges.push([idx(x, y, z), idx(x + 1, y, z)]);
    if (y + 1 < ny) edges.push([idx(x, y, z), idx(x, y + 1, z)]);
    if (z + 1 < nz) edges.push([idx(x, y, z), idx(x, y, z + 1)]);
  }
  return { pts, edges };
}

function lattice(c: Ctx2, model: ReturnType<typeof makeLattice>) {
  const { ctx, w, h, t } = c;
  const S = Math.min(w, h) * (c.small ? 0.13 : 0.11);
  const ay = t * 0.0001 + 0.6 + c.px * 0.3, ax = -0.5 + c.py * 0.15;
  const proj = model.pts.map((p) => project(rotX(rotY({ x: p.x * S, y: p.y * S, z: p.z * S }, ay), ax), c.cx, c.cy, S * 9));
  const maxZ = S * 3;
  model.edges.forEach(([i, j], e) => {
    const a = proj[i], b = proj[j];
    const depth = Math.min(1, Math.max(0, ((-a.z - b.z) / 2 / maxZ + 1) / 2));
    glowLine(ctx, a.x, a.y, b.x, b.y, 0.05 + 0.24 * depth, STRAND, 0.6 + 0.5 * depth);
    // travelling signals on a rotating subset of edges
    if ((e + Math.floor(t / 1600)) % 11 === 0) {
      const k = ((t / 1600) % 1);
      const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
      dot(ctx, x, y, 1.8, 0.9 * Math.sin(Math.PI * k), LIME, 10);
    }
  });
  proj.forEach((p, i) => {
    dot(ctx, p.x, p.y, 1.1 * p.s, 0.45 * p.s, STRAND);
    if (i % 7 === 0) c.anchors.push(p);
  });
}

function ring(c: Ctx2) {
  const { ctx, w, h, t, small } = c;
  const R = Math.min(w, h) * (small ? 0.34 : 0.3), r = R * 0.26;
  const U = small ? 46 : 72, V = small ? 9 : 12;
  const ay = t * 0.00012 + c.px * 0.3, ax = 1.05 + c.py * 0.15, spin = t * 0.0002;
  for (let i = 0; i < U; i++) {
    const u = (i / U) * Math.PI * 2 + spin;
    for (let j = 0; j < V; j++) {
      const v = (j / V) * Math.PI * 2 + i * 0.13;
      const p0: P3 = { x: (R + r * Math.cos(v)) * Math.cos(u), y: r * Math.sin(v), z: (R + r * Math.cos(v)) * Math.sin(u) };
      const p = project(rotX(rotY(p0, ay), ax), c.cx, c.cy, R * 3.4);
      const depth = Math.min(1, Math.max(0, (-p.z / (R + r) + 1) / 2));
      const lit = (i + j * 3) % 29 === 0;
      dot(ctx, p.x, p.y, (lit ? 1.8 : 0.9) * p.s, (lit ? 0.9 : 0.4) * (0.25 + depth), lit ? LIME : STRAND, lit ? 10 : 0);
      if ((i * V + j) % 37 === 0) c.anchors.push(p);
    }
  }
  // core
  dot(ctx, c.cx, c.cy, 3, 0.9, LIME, 40);
}

/* ------------------------------ landing worlds ------------------------------ */

/** Nearest-neighbour edges for a point cloud (computed once per resize). */
function knn(pts: P3[], k: number, maxD = Infinity) {
  const edges: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const near = pts.map((p, j) => ({ j, d: (p.x - pts[i].x) ** 2 + (p.y - pts[i].y) ** 2 + (p.z - pts[i].z) ** 2 }))
      .filter((o) => o.j !== i && o.d < maxD).sort((a, b) => a.d - b.d).slice(0, k);
    for (const o of near) if (o.j > i || !near.length) edges.push([i, o.j]);
  }
  return edges;
}

/** Travelling light pulses along a set of projected edges. */
function pulses(c: Ctx2, key: string, edges: [number, number][], proj: { x: number; y: number }[], every = 260, max = 18) {
  const st = c.state;
  st[key] ??= { list: [] as { i: number; j: number; k: number; v: number }[], last: 0 };
  const p = st[key];
  if (c.t - p.last > every && edges.length) {
    p.last = c.t;
    const [i, j] = edges[Math.floor(Math.random() * edges.length)];
    p.list.push({ i, j, k: 0, v: 0.0008 + Math.random() * 0.0009 });
    if (p.list.length > max) p.list.shift();
  }
  p.list = p.list.filter((q: { k: number; v: number }) => (q.k += q.v * c.dt) < 1);
  for (const q of p.list as { i: number; j: number; k: number }[]) {
    const a = proj[q.i], b = proj[q.j];
    if (!a || !b) continue;
    // ease along the link, with a short trail behind the head
    const e = q.k * q.k * (3 - 2 * q.k);
    const env = Math.sin(Math.PI * q.k);
    for (let tr = 3; tr >= 1; tr--) {
      const k = Math.max(0, e - tr * 0.05);
      dot(c.ctx, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 1.2, 0.16 * env * (4 - tr) / 3, LIME);
    }
    dot(c.ctx, a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, 1.9, 0.95 * env, LIME, 13);
  }
}

/** 01 Hero: a mysterious interconnected structure floating in darkness. */
function structure(c: Ctx2) {
  const { ctx, w, h, t, small, state } = c;
  const R = Math.min(w, h) * (small ? 0.4 : 0.36);
  if (!state.pts) {
    const n = small ? 90 : 150;
    const pts: P3[] = [];
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const lump = 0.62 + 0.38 * Math.abs(Math.sin(th * 2 + u * 3)) + (Math.random() - 0.5) * 0.14;
      const inner = i % 6 === 0 ? 0.45 : 1;
      pts.push({ x: r * Math.cos(th) * lump * inner, y: u * lump * inner * 0.92, z: r * Math.sin(th) * lump * inner });
    }
    state.pts = pts;
    state.edges = knn(pts, 3, 0.2);
  }
  const ay = t * 0.00009 + c.px * 0.4, ax = 0.3 + Math.sin(t * 0.00012) * 0.12 + c.py * 0.2;
  const bob = Math.sin(t * 0.0007) * h * 0.012;
  const proj = (state.pts as P3[]).map((p) => project(rotX(rotY({ x: p.x * R, y: p.y * R, z: p.z * R }, ay), ax), c.cx, c.cy + bob, R * 3));
  for (const [i, j] of state.edges as [number, number][]) {
    const a = proj[i], b = proj[j];
    const d = Math.min(1, Math.max(0, ((-a.z - b.z) / 2 / R + 1) / 2));
    glowLine(ctx, a.x, a.y, b.x, b.y, 0.05 + 0.3 * d, STRAND, 0.55 + 0.6 * d);
  }
  pulses(c, "p", state.edges, proj, small ? 420 : 240);
  proj.forEach((p, i) => {
    const d = Math.min(1, Math.max(0, (-p.z / R + 1) / 2));
    const hub = i % 13 === 0;
    const breathe = hub ? 0.7 + 0.3 * Math.sin(t * 0.0012 + i) : 1;
    dot(ctx, p.x, p.y, (hub ? 2.2 : 1) * p.s, (hub ? 0.95 : 0.4) * (0.3 + d) * breathe, hub ? LIME : STRAND, hub ? 16 * p.s : 0);
    if (i % 8 === 0) c.anchors.push(p);
  });
}

/** 03 Network: a wide neural field. Nodes drift, link, carry light, and reach toward the cursor. */
function network(c: Ctx2) {
  const { ctx, w, h, small, state } = c;
  if (!state.nodes) {
    const n = Math.round(Math.min(small ? 70 : 140, (w * h) / 7000));
    state.nodes = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h, z: 0.35 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, hub: i % 9 === 0, ph: Math.random() * 6,
    }));
  }
  const nodes = state.nodes as { x: number; y: number; z: number; vx: number; vy: number; hub: boolean; ph: number }[];
  const f = c.dt / 16.67, damp = Math.pow(0.985, f);
  for (const n of nodes) {
    n.vx += Math.sin(c.t * 0.0003 + n.ph) * 0.002 * f; n.vy += Math.cos(c.t * 0.00035 + n.ph) * 0.002 * f;
    if (c.hover) { const dx = c.mx - n.x, dy = c.my - n.y, d = Math.hypot(dx, dy); if (d < 220 && d > 1) { const pull = (1 - d / 220) * 0.014 * n.z * f; n.vx += (dx / d) * pull; n.vy += (dy / d) * pull; } }
    n.vx *= damp; n.vy *= damp;
    n.x += n.vx * n.z * c.dt * 0.06; n.y += n.vy * n.z * c.dt * 0.06;
    if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
    if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
  }
  const max = small ? 110 : 150;
  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i], b = nodes[j];
    const dz = Math.abs(a.z - b.z);
    if (dz > 0.35) continue;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < max) {
      edges.push([i, j]);
      const near = 1 - d / max, layer = 1 - dz / 0.35;
      glowLine(ctx, a.x, a.y, b.x, b.y, near * near * Math.min(1, layer * 2.5) * (a.hub || b.hub ? 0.42 : 0.2) * ((a.z + b.z) / 2), STRAND, 0.7);
    }
  }
  state.edges = edges;
  pulses(c, "p", edges, nodes, small ? 300 : 160, 26);
  // cursor connections
  if (c.hover) {
    for (const n of nodes) {
      const d = Math.hypot(c.mx - n.x, c.my - n.y);
      if (d < 170) { const k = 1 - d / 170; glowLine(ctx, c.mx, c.my, n.x, n.y, k * k * 0.6, LIME, 0.9); }
    }
    dot(ctx, c.mx, c.my, 2.6, 0.9, LIME, 30);
  }
  nodes.forEach((n, i) => {
    const pulse = n.hub ? 0.65 + 0.35 * Math.sin(c.t * 0.001 + n.ph) : 1;
    dot(ctx, n.x, n.y, (n.hub ? 2.4 : 1.1) * (0.6 + n.z * 0.5), (n.hub ? 0.95 : 0.5) * n.z * pulse, n.hub ? LIME : STRAND, n.hub ? 16 : 0);
    if (i % 10 === 0) c.anchors.push(n);
  });
}

/** 04 Neural core: an abstract two-lobed digital brain with a pulsing energy wave. */
function brain(c: Ctx2) {
  const { ctx, w, h, t, small, state } = c;
  const R = Math.min(w * 0.42, h * 0.5) * (small ? 0.95 : 0.85);
  if (!state.pts) {
    const n = small ? 200 : 380;
    const pts: P3[] = [];
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const shell = i % 5 === 0 ? 0.55 + Math.random() * 0.3 : 0.92 + Math.random() * 0.08;
      let x = r * Math.cos(th) * 0.56 * shell, y = u * 0.5 * shell, z = r * Math.sin(th) * 0.62 * shell;
      y += Math.sin(x * 14 + z * 9) * 0.025; // cortical folds
      x = x + side * 0.4;
      if (side * x < 0.05) x = side * (0.05 + Math.random() * 0.04); // keep the fissure between lobes
      pts.push({ x, y: y - 0.04, z });
    }
    state.pts = pts;
    state.edges = knn(pts, 4, 0.04);
  }
  const ay = Math.sin(t * 0.00018) * 0.55 + c.px * 0.35, ax = -0.18 + c.py * 0.15;
  const proj = (state.pts as P3[]).map((p) => project(rotX(rotY({ x: p.x * R, y: p.y * R, z: p.z * R }, ay), ax), c.cx, c.cy, R * 3.2));
  // expanding energy wave from the centre
  const wk = (t * 0.00025) % 1;
  const wave = wk * R * 1.1, wfade = Math.min(1, wk * 6, (1 - wk) * 4);
  const energy = (p: P3) => { const d = Math.hypot(p.x * R, p.y * R, p.z * R); return Math.max(0, 1 - Math.abs(d - wave) / (R * 0.12)) * wfade; };
  (state.edges as [number, number][]).forEach(([i, j]) => {
    const a = proj[i], b = proj[j];
    const d = Math.min(1, Math.max(0, ((-a.z - b.z) / 2 / R + 1) / 2));
    const e = Math.max(energy(state.pts[i]), energy(state.pts[j]));
    glowLine(ctx, a.x, a.y, b.x, b.y, 0.05 + 0.22 * d + 0.45 * e, e > 0.2 ? LIME : STRAND, 0.55 + 0.5 * d);
  });
  pulses(c, "p", state.edges, proj, small ? 260 : 140, 30);
  proj.forEach((p, i) => {
    const d = Math.min(1, Math.max(0, (-p.z / R + 1) / 2));
    const e = energy(state.pts[i]);
    dot(ctx, p.x, p.y, (1 + e * 1.4) * p.s, (0.3 + 0.4 * d + 0.5 * e), e > 0.3 ? LIME : STRAND, e > 0.5 ? 10 : 0);
    if (i % 12 === 0) c.anchors.push(p);
  });
  dot(ctx, c.cx, c.cy, 0, 0.35, LIME, R * 0.55 * (0.85 + 0.15 * Math.sin(t * 0.0015)));
}

/** 05 Ecosystem: tilted orbital rings, each its own system, exchanging light. */
function orbits(c: Ctx2) {
  const { ctx, w, h, t, small, state } = c;
  const R = Math.min(w, h) * (small ? 0.4 : 0.36);
  const rings = [
    { r: 0.42, tilt: 1.15, roll: 0.25, speed: 0.00028, nodes: 3 },
    { r: 0.66, tilt: 1.3, roll: -0.45, speed: -0.00018, nodes: 4 },
    { r: 0.88, tilt: 1.05, roll: 0.6, speed: 0.00012, nodes: 5 },
    { r: 1.06, tilt: 1.42, roll: -0.1, speed: -0.00008, nodes: 3 },
  ];
  const ay = t * 0.00005 + c.px * 0.25;
  const pos = (ring: (typeof rings)[number], a: number) => {
    let p: P3 = { x: Math.cos(a) * ring.r * R, y: 0, z: Math.sin(a) * ring.r * R };
    p = rotX(p, ring.tilt + c.py * 0.1);
    const cr = Math.cos(ring.roll), sr = Math.sin(ring.roll);
    p = { x: p.x * cr - p.y * sr, y: p.x * sr + p.y * cr, z: p.z };
    return project(rotY(p, ay), c.cx, c.cy, R * 3.4);
  };
  const nodePts: { x: number; y: number; s: number; ring: number }[] = [];
  rings.forEach((ring, ri) => {
    let prev = pos(ring, 0);
    for (let k = 1; k <= 96; k++) {
      const cur = pos(ring, (k / 96) * Math.PI * 2);
      const d = Math.min(1, Math.max(0, (-cur.z / R + 1) / 2));
      glowLine(ctx, prev.x, prev.y, cur.x, cur.y, 0.06 + 0.22 * d, STRAND, 0.6 + 0.5 * d);
      prev = cur;
    }
    for (let n = 0; n < ring.nodes; n++) {
      const p = pos(ring, t * ring.speed + (n / ring.nodes) * Math.PI * 2 + ri);
      nodePts.push({ ...p, ring: ri });
      dot(ctx, p.x, p.y, 2.3 * p.s, 0.9, n === 0 ? LIME : STRAND, (n === 0 ? 18 : 8) * p.s);
      c.anchors.push(p);
    }
  });
  // beams between systems
  state.beams ??= [] as { a: number; b: number; born: number }[];
  if (!state.last || t - state.last > 900) {
    state.last = t;
    let a = Math.floor(Math.random() * nodePts.length), b = Math.floor(Math.random() * nodePts.length);
    if (nodePts[a]?.ring === nodePts[b]?.ring) b = (b + 3) % nodePts.length;
    state.beams.push({ a, b, born: t });
    if (state.beams.length > 4) state.beams.shift();
  }
  for (const beam of state.beams as { a: number; b: number; born: number }[]) {
    const k = (t - beam.born) / 2200;
    if (k > 1) continue;
    const A = nodePts[beam.a], B = nodePts[beam.b];
    if (!A || !B) continue;
    glowLine(ctx, A.x, A.y, B.x, B.y, 0.4 * Math.sin(Math.PI * k), LIME, 0.8);
    dot(ctx, A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k, 2, 0.9 * Math.sin(Math.PI * k), LIME, 12);
  }
  dot(ctx, c.cx, c.cy, 4, 0.95, LIME, R * 0.28 * (0.9 + 0.1 * Math.sin(t * 0.0013)));
}

/** 07 Applications: modular intelligence. Wireframe modules switch on, connect, and hand off. */
function modules(c: Ctx2) {
  const { ctx, w, h, t, small } = c;
  const S = Math.min(w, h) * (small ? 0.09 : 0.075);
  const layout: P3[] = [
    { x: -2.4, y: -1.1, z: 0.4 }, { x: 0, y: -1.5, z: -0.6 }, { x: 2.4, y: -0.9, z: 0.2 },
    { x: -1.3, y: 0.9, z: -0.5 }, { x: 1.3, y: 1.1, z: 0.6 }, { x: -3.2, y: 1.4, z: -1 }, { x: 3.3, y: 1.5, z: -0.8 },
  ];
  const phase = Math.floor(t / 2600);
  const within = (t % 2600) / 2600;
  const activeSet = (p: number) => new Set([p % 7, (p * 3 + 1) % 7, (p * 5 + 2) % 7]);
  const active = activeSet(phase);
  const ay = Math.sin(t * 0.00015) * 0.35 + c.px * 0.3, ax = 0.25 + c.py * 0.15;
  const cube = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  const cubeEdges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const centres = layout.map((m, i) => {
    const float = Math.sin(t * 0.0008 + i * 1.3) * 0.12;
    return rotX(rotY({ x: m.x * S * 1.65, y: (m.y + float) * S * 1.75, z: m.z * S * 1.65 }, ay), ax);
  });
  const cp = centres.map((p) => project(p, c.cx, c.cy, S * 30));
  // connections between active modules
  const act = [...active];
  for (let i = 0; i < act.length; i++) {
    const a = cp[act[i]], b = cp[act[(i + 1) % act.length]];
    const env = Math.min(1, within * 4, (1 - within) * 4);
    const ease = env * env * (3 - 2 * env);
    glowLine(ctx, a.x, a.y, b.x, b.y, 0.32 * ease, LIME, 0.8);
    const k = (within + i / act.length) % 1;
    dot(ctx, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 1.8, 0.9 * ease * Math.sin(Math.PI * k), LIME, 12);
  }
  layout.forEach((_, i) => {
    const on = active.has(i);
    const wasOn = activeSet(phase - 1).has(i);
    const sm = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
    const grow = on ? (wasOn ? 1 : 0.55 + 0.45 * sm(within * 2.5)) : wasOn ? 1 - 0.45 * sm(within * 2.5) : 0.55;
    const spin = t * 0.0003 * (i % 2 ? 1 : -1) + i;
    const verts = cube.map(([x, y, z]) => {
      const v = rotX(rotY({ x: x * S * 0.5 * grow, y: y * S * 0.5 * grow, z: z * S * 0.5 * grow }, spin), spin * 0.6);
      return project({ x: v.x + centres[i].x, y: v.y + centres[i].y, z: v.z + centres[i].z }, c.cx, c.cy, S * 30);
    });
    const lit = (grow - 0.55) / 0.45; // 0 idle … 1 fully on, eased with the module's growth
    for (const [a, b] of cubeEdges) glowLine(ctx, verts[a].x, verts[a].y, verts[b].x, verts[b].y, 0.14 + 0.46 * lit, LIME, 0.6 + 0.4 * lit);
    if (lit > 0.02) dot(ctx, cp[i].x, cp[i].y, 2.2, 0.95 * lit, LIME, S * 0.9);
    c.anchors.push(cp[i]);
  });
}

/** 08 Final: a single emerald core with slow pulse and expanding energy waves. */
/** Regular polygon outline (used for faceted energy waves instead of circles). */
function polygon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, sides: number, rot: number) {
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
}

/**
 * 08 Final: an emerald obsidian crystal (hexagonal bipyramid) turning slowly in darkness,
 * with faceted octagonal energy waves expanding outward. No circles, no solid disc.
 */
function core(input: Ctx2) {
  let c = input;
  const { ctx, w, h, t, small } = c;
  const R = Math.min(w, h) * (small ? 0.15 : 0.13);
  const pulse = 0.85 + 0.15 * Math.sin(t * 0.0011);
  c = { ...c, cy: h * (small ? 0.3 : 0.37) };

  // faceted energy waves (octagons, echoing the OBSID mark)
  for (let k = 0; k < 4; k++) {
    const p = (t * 0.00014 + k / 4) % 1;
    ctx.strokeStyle = `rgba(${LIME},${0.32 * (1 - p)})`;
    ctx.lineWidth = 1.1 * (1 - p) + 0.3;
    polygon(ctx, c.cx, c.cy, R * (1.1 + p * 4.6), 8, Math.PI / 8 + p * 0.25);
    ctx.stroke();
  }
  // soft emerald atmosphere behind the crystal (diffuse, not a disc)
  dot(ctx, c.cx, c.cy, 0, 0.32 * pulse, LIME, R * 3.4);

  // hexagonal bipyramid
  const verts: P3[] = [{ x: 0, y: -1.55, z: 0 }, { x: 0, y: 1.25, z: 0 }];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; verts.push({ x: Math.cos(a), y: 0, z: Math.sin(a) }); }
  const faces: [number, number, number][] = [];
  for (let i = 0; i < 6; i++) { const a = 2 + i, b = 2 + ((i + 1) % 6); faces.push([0, a, b], [1, b, a]); }
  const ay = t * 0.00022 + c.px * 0.4, ax = 0.18 + Math.sin(t * 0.0003) * 0.06 + c.py * 0.15;
  const bob = Math.sin(t * 0.0008) * R * 0.06;
  const P = verts.map((v) => project(rotX(rotY({ x: v.x * R, y: v.y * R, z: v.z * R }, ay), ax), c.cx, c.cy + bob, R * 6));
  const W = verts.map((v) => rotX(rotY(v, ay), ax));
  // faces, back to front, lit by how much they face the viewer
  const sorted = faces.map((f) => ({ f, z: (W[f[0]].z + W[f[1]].z + W[f[2]].z) / 3 })).sort((a, b) => b.z - a.z);
  for (const { f } of sorted) {
    const [a, b, d] = f.map((i) => W[i]);
    const nx = (b.y - a.y) * (d.z - a.z) - (b.z - a.z) * (d.y - a.y);
    const ny = (b.z - a.z) * (d.x - a.x) - (b.x - a.x) * (d.z - a.z);
    const nz = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
    const facing = -nz / (Math.hypot(nx, ny, nz) || 1); // 1 = facing the camera
    const light = Math.max(0, facing);
    ctx.fillStyle = `rgba(${LIME},${(0.03 + 0.16 * light) * pulse})`;
    ctx.beginPath();
    ctx.moveTo(P[f[0]].x, P[f[0]].y); ctx.lineTo(P[f[1]].x, P[f[1]].y); ctx.lineTo(P[f[2]].x, P[f[2]].y);
    ctx.closePath();
    ctx.fill();
  }
  const edges = new Set<string>();
  for (const f of faces) for (let i = 0; i < 3; i++) {
    const a = f[i], b = f[(i + 1) % 3];
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (edges.has(key)) continue;
    edges.add(key);
    const front = (W[a].z + W[b].z) / 2 < 0;
    glowLine(ctx, P[a].x, P[a].y, P[b].x, P[b].y, front ? 0.85 : 0.22, front ? "255,255,255" : STRAND, front ? 1.3 : 0.7);
  }
  // light gathering at the apex
  dot(ctx, P[0].x, P[0].y, 1.8, 0.95, "255,255,255", R * 0.35);

  // drifting motes rising past the crystal
  for (let i = 0; i < (small ? 14 : 26); i++) {
    const life = (t * 0.00005 + i * 0.137) % 1;
    const x = c.cx + Math.sin(i * 12.9) * R * (1.4 + (i % 4) * 0.5);
    const y = c.cy + R * 2.2 - life * R * 4.6;
    dot(ctx, x, y, 1, 0.55 * Math.sin(Math.PI * life), STRAND);
    if (i % 5 === 0) c.anchors.push({ x, y });
  }
}

/* ------------------------------ component ------------------------------ */

const GLYPHS = ["01", "10", "::", "//", "0x", "+", "◦", "▪", "—", "∆", "λ", "Σ", "#", "··"];

export function CinematicScene({ variant, className, focus = "center", aurora = true, intensity = 1 }: {
  variant: SceneVariant; className?: string; focus?: Focus; aurora?: boolean; intensity?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced";
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let w = 0, h = 0, raf = 0, visible = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, mx: -9999, my: -9999, hover: false };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let state: Record<string, any> = {};
    let sphereModel: ReturnType<typeof makeSphere> | null = null;
    let latticeModel: ReturnType<typeof makeLattice> | null = null;
    let glyphs: { x: number; y: number; ch: string; life: number; max: number; dx: number; dy: number }[] = [];
    let anchors: { x: number; y: number }[] = [];
    let dpr = 1, sizeClass = "";

    // Bloom: the frame is copied into a quarter-size buffer, blurred, and added back on top,
    // so bright lines and lights get a soft, lens-like glow. Skipped on touch devices.
    const bloomOn = !coarse && !reduced;
    const bloom = bloomOn ? document.createElement("canvas") : null;
    const bctx = bloom?.getContext("2d") ?? null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      const pw = w, ph = h;
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (bloom) { bloom.width = Math.max(1, Math.round(w / 4)); bloom.height = Math.max(1, Math.round(h / 4)); }
      const small = w < 700;
      const cls = `${small}`;
      if (cls !== sizeClass) {
        // Only rebuild the scene when the layout class changes. Small resizes (a mobile
        // address bar sliding away, a scrollbar appearing) keep the same shapes and motion.
        sizeClass = cls;
        if (variant === "sphere") sphereModel = makeSphere(small ? 110 : 190);
        if (variant === "lattice") latticeModel = small ? makeLattice(4, 3, 4) : makeLattice(5, 4, 5);
        glyphs = [];
        state = {};
      } else if (pw && ph && state.nodes) {
        // pixel-space nodes (network) follow the new size instead of jumping
        for (const n of state.nodes as { x: number; y: number }[]) { n.x *= w / pw; n.y *= h / ph; }
      }
      if (reduced) frame(4000, true);
    };

    const center = () => {
      const small = w < 700;
      const fx = small ? 0.5 : focus === "left" ? 0.3 : focus === "right" ? 0.7 : 0.5;
      return { cx: w * fx, cy: h * 0.5 };
    };

    const drawAurora = (t: number, cx: number, cy: number) => {
      const blobs = [
        { x: cx + Math.sin(t * 0.00011) * w * 0.12, y: cy + Math.cos(t * 0.00009) * h * 0.08, r: Math.max(w, h) * (0.42 + 0.02 * Math.sin(t * 0.00017)), a: 0.085 },
        { x: cx - w * 0.18 + Math.cos(t * 0.00013) * w * 0.1, y: cy + h * 0.12, r: Math.max(w, h) * 0.3, a: 0.06 },
        { x: cx + w * 0.2 + Math.sin(t * 0.00008 + 2) * w * 0.08, y: cy - h * 0.14, r: Math.max(w, h) * 0.26, a: 0.05 },
      ];
      for (const b of blobs) {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(140,140,140,${b.a * intensity})`);
        g.addColorStop(0.55, `rgba(70,70,70,${b.a * 0.35 * intensity})`);
        g.addColorStop(1, "rgba(70,70,70,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    };

    const drawGlyphs = (dt: number) => {
      const max = w < 700 ? 9 : 18;
      // spawn rate in time, not per frame, so 60 Hz and 120 Hz screens look the same
      if (anchors.length && glyphs.length < max && Math.random() < 1 - Math.exp(-dt / 85)) {
        const a = anchors[Math.floor(Math.random() * anchors.length)];
        glyphs.push({ x: a.x + (Math.random() - 0.5) * 34, y: a.y + (Math.random() - 0.5) * 22, ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], life: 0, max: 1400 + Math.random() * 1800, dx: (Math.random() - 0.5) * 0.01, dy: -0.006 - Math.random() * 0.01 });
      }
      ctx.font = "9px ui-monospace, SFMono-Regular, Menlo, monospace";
      glyphs = glyphs.filter((g) => {
        g.life += dt;
        g.x += g.dx * dt; g.y += g.dy * dt;
        const k = g.life / g.max;
        if (k >= 1) return false;
        const e = Math.sin(Math.PI * k);
        const a = e * e * 0.55 * intensity;
        ctx.fillStyle = `rgba(${LIME},${a})`;
        ctx.fillText(g.ch, g.x, g.y);
        return true;
      });
    };

    // The scene keeps its own clock: it only advances while the canvas is drawn, so motion
    // resumes exactly where it paused (off-screen, hidden tab) instead of jumping ahead.
    let last = 0, clock = 0, smoothDt = 16.67;
    const frame = (now: number, still = false) => {
      const raw = last ? now - last : 16.67;
      last = now;
      // ignore long gaps and low-pass the frame time so uneven frames don't cause stutter
      smoothDt += (Math.min(50, Math.max(4, raw)) - smoothDt) * 0.2;
      const dt = still ? 16.67 : smoothDt;
      clock = still ? now : clock + dt;
      const t = clock;
      // pointer easing in time (≈ 250 ms), independent of refresh rate
      const ease = 1 - Math.exp(-dt / 250);
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      ctx.clearRect(0, 0, w, h);
      const { cx, cy } = center();
      if (aurora) drawAurora(t, cx, cy);
      anchors = [];
      const c: Ctx2 = { ctx, w, h, t, dt, px: pointer.x, py: pointer.y, mx: pointer.mx, my: pointer.my, hover: pointer.hover, cx, cy, small: w < 700, anchors, state };
      ctx.globalAlpha = intensity;
      if (variant === "helix") helix(c);
      else if (variant === "sphere" && sphereModel) sphere(c, sphereModel);
      else if (variant === "streams") streams(c);
      else if (variant === "waves") waves(c);
      else if (variant === "lattice" && latticeModel) lattice(c, latticeModel);
      else if (variant === "ring") ring(c);
      else if (variant === "structure") structure(c);
      else if (variant === "network") network(c);
      else if (variant === "brain") brain(c);
      else if (variant === "orbits") orbits(c);
      else if (variant === "modules") modules(c);
      else if (variant === "core") core(c);
      ctx.globalAlpha = 1;
      if (bloom && bctx) {
        bctx.clearRect(0, 0, bloom.width, bloom.height);
        bctx.filter = "blur(3px)";
        bctx.drawImage(canvas, 0, 0, bloom.width, bloom.height);
        bctx.filter = "none";
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.55 * intensity;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bloom, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
      if (!reduced) drawGlyphs(dt);
    };

    const loop = (t: number) => {
      if (visible && !document.hidden) frame(t);
      else last = 0; // the next visible frame starts fresh instead of seeing a huge gap
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      const rect = canvas.getBoundingClientRect();
      pointer.mx = e.clientX - rect.left;
      pointer.my = e.clientY - rect.top;
      pointer.hover = pointer.mx >= 0 && pointer.my >= 0 && pointer.mx <= rect.width && pointer.my <= rect.height;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(canvas);
    if (!reduced) {
      raf = requestAnimationFrame(loop);
      if (!coarse) window.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [variant, focus, aurora, intensity]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
