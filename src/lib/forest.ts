// Procedural painter for the forest. Everything is drawn once to 2D canvases
// (one per depth layer) and rendered as textured planes in three.js.
export const LW = 1600; // world width each layer covers
export const LH = 360; // world height of the tree layers

const TAU = Math.PI * 2;

type Ctx = CanvasRenderingContext2D;
type Rand = () => number;
type Pt = { x: number; y: number; w: number };
type Cluster = { x: number; y: number; r: number };

export type LayerArt = {
  canvas: HTMLCanvasElement;
  worldH: number; // plane height in world units
  amp: number; // hover strength
  ref: number; // height at which bending reaches full strength
};

type Pal = { shadow: string; mid: string; light: string; leaf: string; bark: string; barkLight: string };

// pale icy blue -> sky -> cobalt -> royal -> deep navy
const P0: Pal = { shadow: "#bcd4f5", mid: "#d3e5fb", light: "#e9f3ff", leaf: "#dcebff", bark: "#c2d8f4", barkLight: "#e4efff" };
const P1: Pal = { shadow: "#8fb6ef", mid: "#a9caf8", light: "#cfe3fd", leaf: "#bcd8fb", bark: "#86aee6", barkLight: "#c4dcfa" };
const P2: Pal = { shadow: "#3b78dd", mid: "#5b92ee", light: "#9ac0fa", leaf: "#74a4f2", bark: "#2d62c4", barkLight: "#7fadf0" };
const P3: Pal = { shadow: "#173f9c", mid: "#2461cf", light: "#5b94f0", leaf: "#3b79e0", bark: "#122f78", barkLight: "#4a82e4" };
const P4: Pal = { shadow: "#081a45", mid: "#0e3180", light: "#2a67d8", leaf: "#1a4bb4", bark: "#06143a", barkLight: "#2b5fcf" };

type LayerCfg = {
  pal: Pal; base: number; px: number; scale: number;
  detail: number; amp: number; mist: number; limbDepth: number;
};

// back to front. px = canvas pixels per world unit (back layers are softer and cheaper)
const LAYERS: LayerCfg[] = [
  { pal: P0, base: 68, px: 1.0, scale: 1.08, detail: 0.45, amp: 0.3, mist: 0.5, limbDepth: 1 },
  { pal: P1, base: 52, px: 1.3, scale: 1.0, detail: 0.65, amp: 0.45, mist: 0.34, limbDepth: 1 },
  { pal: P2, base: 36, px: 1.6, scale: 0.92, detail: 0.85, amp: 0.65, mist: 0.18, limbDepth: 2 },
  { pal: P3, base: 20, px: 1.8, scale: 0.82, detail: 1, amp: 0.85, mist: 0.06, limbDepth: 2 },
  { pal: P4, base: 4, px: 2.0, scale: 0.7, detail: 1, amp: 1, mist: 0, limbDepth: 2 },
];

function rng(seed: number): Rand {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function newCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
}

/* ---------- drawing primitives ---------- */

// filled tapered ribbon along a polyline (trunks and limbs)
function fillTaper(ctx: Ctx, pts: Pt[], color: string) {
  const L: [number, number][] = [];
  const R: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b.x - a.x;
    let dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    const hw = pts[i].w / 2;
    L.push([pts[i].x - dy * hw, pts[i].y + dx * hw]);
    R.push([pts[i].x + dy * hw, pts[i].y - dx * hw]);
  }
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// lumpy organic blob
function blob(ctx: Ctx, cx: number, cy: number, rad: number, r: Rand, color: string, alpha = 1) {
  const n = 11;
  const p: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const rr = rad * (0.8 + 0.32 * r());
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]);
  }
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = mid(p[n - 1], p[0]);
  ctx.beginPath();
  ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(p[i], p[(i + 1) % n]);
    ctx.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]);
  }
  ctx.closePath();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;
}

// single leaf pointing along +x, rotated by ang
function leaf(ctx: Ctx, x: number, y: number, ang: number, s: number, color: string) {
  const c = Math.cos(ang);
  const sn = Math.sin(ang);
  ctx.setTransform(c, sn, -sn, c, x, y);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(s * 0.55, -s * 0.5, s * 1.6, 0);
  ctx.quadraticCurveTo(s * 0.55, s * 0.5, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// shadow -> mid -> highlight passes across all clusters, then a rim of leaves for texture
function paintClusters(ctx: Ctx, pal: Pal, cl: Cluster[], detail: number, r: Rand) {
  for (const c of cl) blob(ctx, c.x + c.r * 0.1, c.y + c.r * 0.16, c.r * 1.06, r, pal.shadow);
  for (const c of cl) blob(ctx, c.x, c.y, c.r * 0.94, r, pal.mid);
  for (const c of cl) blob(ctx, c.x - c.r * 0.2, c.y - c.r * 0.26, c.r * 0.6, r, pal.light, 0.92);
  const K = Math.max(4, Math.round(18 * detail));
  for (const c of cl) {
    for (let k = 0; k < K; k++) {
      const a = r() * TAU;
      const d = c.r * (0.55 + 0.55 * r());
      const lit = Math.cos(a - Math.PI * 1.25); // 1 toward the upper left
      const col = lit > 0.35 ? pal.light : lit < -0.3 ? pal.shadow : pal.leaf;
      leaf(ctx, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.92, a + (r() - 0.5) * 0.8, c.r * (0.14 + 0.1 * r()), col);
    }
  }
}

/* ---------- trees ---------- */

function limb(
  ctx: Ctx, pal: Pal, x: number, y: number, a: number, len: number, w: number,
  depth: number, tips: Cluster[], r: Rand
) {
  const steps = 7;
  const bend = (r() - 0.5) * 0.9;
  const pts: Pt[] = [];
  let cx = x;
  let cy = y;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: cx, y: cy, w: Math.max(w * (1 - 0.7 * t), 0.6) });
    const ang = a + bend * t;
    cx += (Math.sin(ang) * len) / steps;
    cy -= (Math.cos(ang) * len) / steps;
  }
  fillTaper(ctx, pts, pal.bark);
  if (r() < 0.5) tips.push({ x: pts[5].x, y: pts[5].y, r: 0 });
  const end = pts[steps];
  if (depth > 0) {
    const n = 2 + (r() < 0.4 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const ca = a + bend + (k - (n - 1) / 2) * 0.8 + (r() - 0.5) * 0.3;
      limb(ctx, pal, end.x, end.y, ca, len * (0.6 + 0.14 * r()), w * 0.5, depth - 1, tips, r);
    }
  } else {
    tips.push({ x: end.x, y: end.y, r: 0 });
  }
}

function drawTree(ctx: Ctx, L: LayerCfg, canvasH: number, x: number, H: number, r: Rand) {
  const S = L.px;
  const pal = L.pal;
  const bx = (x + LW / 2) * S;
  const by = canvasH - L.base * S;
  const total = H * S;
  const trunkH = total * (0.32 + 0.1 * r());
  const crownH = total - trunkH;
  const crownW = crownH * (0.95 + 0.4 * r());
  const lean = (r() - 0.5) * 0.14;
  const ph = r() * TAU;
  const wb = Math.max(2.4 * S, total * 0.05);
  const wt = wb * 0.5;

  // trunk with root flare and a lit left edge
  const pts: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    pts.push({
      x: bx + Math.sin(t * 3 + ph) * wb * 0.3 + lean * trunkH * t,
      y: by + 2 * S - (trunkH + 2 * S) * t,
      w: lerp(wb, wt, t) + wb * 0.8 * Math.pow(1 - t, 7),
    });
  }
  fillTaper(ctx, pts, pal.bark);
  ctx.globalAlpha = 0.55;
  fillTaper(ctx, pts.map((p) => ({ x: p.x - p.w * 0.22, y: p.y, w: p.w * 0.4 })), pal.barkLight);
  ctx.globalAlpha = 1;

  const fork = pts[10];
  const tips: Cluster[] = [];
  const nL = 4 + Math.floor(r() * 3);
  for (let i = 0; i < nL; i++) {
    const a = lerp(-1.1, 1.1, (i + 0.5) / nL) + (r() - 0.5) * 0.3;
    limb(ctx, pal, fork.x, fork.y, a, crownH * (0.34 + 0.2 * r()), wt * (0.7 + 0.3 * r()), L.limbDepth, tips, r);
  }

  // foliage clusters: at limb tips plus fillers, kept inside the crown ellipse
  const ccx = fork.x;
  const ccy = fork.y - crownH * 0.5;
  const rx = crownW * 0.5;
  const ry = crownH * 0.5;
  const R = crownW * 0.2;
  const cl: Cluster[] = [];
  const add = (px: number, py: number, rad: number) => {
    let dx = (px - ccx) / rx;
    let dy = (py - ccy) / ry;
    const d = Math.hypot(dx, dy);
    if (d > 0.92) { dx *= 0.92 / d; dy *= 0.92 / d; }
    cl.push({ x: ccx + dx * rx, y: ccy + dy * ry, r: rad });
  };
  tips.forEach((t) => add(t.x, t.y, R * (0.85 + 0.4 * r())));
  const extra = 9 + Math.floor(r() * 6);
  for (let i = 0; i < extra; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * 0.85;
    add(ccx + Math.cos(a) * d * rx, ccy + Math.sin(a) * d * ry, R * (0.8 + 0.55 * r()));
  }
  paintClusters(ctx, pal, cl, L.detail, r);
}

function drawBush(ctx: Ctx, L: LayerCfg, canvasH: number, x: number, r: Rand) {
  const S = L.px;
  const bx = (x + LW / 2) * S;
  const by = canvasH - L.base * S;
  const rad = (10 + 10 * r()) * S;
  const n = 4 + Math.floor(r() * 3);
  const cl: Cluster[] = [];
  for (let i = 0; i < n; i++) {
    cl.push({
      x: bx + (i - (n - 1) / 2) * rad * 0.9 + (r() - 0.5) * rad * 0.3,
      y: by - rad * (0.35 + 0.5 * r()),
      r: rad * (0.7 + 0.4 * r()),
    });
  }
  paintClusters(ctx, L.pal, cl, L.detail * 0.8, r);
}

function paintLayer(L: LayerCfg, seed: number): LayerArt {
  const S = L.px;
  const canvas = newCanvas(LW * S, LH * S);
  const ctx = canvas.getContext("2d")!;
  const r = rng(seed);

  // lay trees across the full width; tall at the edges, low through the middle
  const trees: { x: number; H: number }[] = [];
  for (let x = -LW / 2 - 40; x < LW / 2 + 40; ) {
    const e = smooth(0.1, 1, Math.min(1, Math.abs(x) / 760));
    const H = Math.min(LH - L.base - 8, (60 + 170 * Math.pow(e, 1.1)) * L.scale * (0.86 + 0.3 * r()));
    trees.push({ x, H });
    x += Math.max(14, H * 0.78 * (0.42 + 0.2 * r()));
  }
  trees.sort(() => r() - 0.5);
  for (const t of trees) drawTree(ctx, L, canvas.height, t.x, t.H, r);

  // understory bushes tie the trunks together
  for (let x = -LW / 2 - 20; x < LW / 2 + 20; x += 38 * (0.7 + 0.6 * r())) drawBush(ctx, L, canvas.height, x, r);

  // aerial perspective: pull far layers toward pale icy blue, strongest low down
  if (L.mist > 0) {
    ctx.globalCompositeOperation = "source-atop";
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "rgba(234,243,255,0)");
    g.addColorStop(1, `rgba(234,243,255,${L.mist})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "source-over";
  }

  return { canvas, worldH: LH, amp: L.amp, ref: 220 };
}

/* ---------- grass and wildflowers ---------- */

function paintGrass(seed: number): LayerArt {
  const S = 2.2;
  const worldH = 80;
  const canvas = newCanvas(LW * S, worldH * S);
  const ctx = canvas.getContext("2d")!;
  const r = rng(seed);
  const W = canvas.width;
  const base = canvas.height;

  // wildflowers first, so the grass overlaps their stems
  for (let i = 0; i < 95; i++) {
    const x = r() * W;
    const h = (12 + 20 * r()) * S;
    const lean = (r() - 0.5) * 6 * S;
    const tx = x + lean;
    const ty = base - h;
    ctx.strokeStyle = r() < 0.5 ? "#2461cf" : "#3b78dd";
    ctx.lineWidth = 0.9 * S;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + lean * 0.2, base - h * 0.55, tx, ty);
    ctx.stroke();
    leaf(ctx, x + lean * 0.1, base - h * 0.35, -0.9, 3 * S, "#3b78dd");
    leaf(ctx, x + lean * 0.1, base - h * 0.45, -Math.PI + 0.9, 3 * S, "#3b78dd");

    const kind = r();
    const rad = (2 + 2.2 * r()) * S;
    const petal = kind < 0.55 ? "#eaf4ff" : kind < 0.8 ? "#cfe3fd" : "#9ac0fa";
    ctx.fillStyle = petal;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU + r() * 0.3;
      ctx.beginPath();
      ctx.ellipse(tx + Math.cos(a) * rad * 0.8, ty + Math.sin(a) * rad * 0.8, rad * 0.75, rad * 0.5, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "#1b55c2";
    ctx.beginPath();
    ctx.arc(tx, ty, rad * 0.38, 0, TAU);
    ctx.fill();
  }

  // tiny buds
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    const h = (6 + 10 * r()) * S;
    ctx.fillStyle = r() < 0.6 ? "#cfe3fd" : "#8ebcf7";
    ctx.beginPath();
    ctx.arc(x, base - h, (0.9 + 0.8 * r()) * S, 0, TAU);
    ctx.fill();
  }

  // blades, light to dark so the dark ones sit in front
  const cols = ["#8ebcf7", "#5b94f0", "#2a67d8", "#1a4bb4", "#0e3180", "#081a45"];
  const counts = [260, 380, 420, 420, 300, 160];
  const blade = (x: number, h: number, w: number, lean: number, color: string) => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, base);
    ctx.quadraticCurveTo(x - w * 0.35 + lean * 0.4, base - h * 0.6, x + lean, base - h);
    ctx.quadraticCurveTo(x + w * 0.35 + lean * 0.4, base - h * 0.6, x + w / 2, base);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  cols.forEach((color, ci) => {
    for (let i = 0; i < counts[ci]; i++) {
      blade(r() * W, (5 + 20 * Math.pow(r(), 1.6)) * S, (1.1 + 1.1 * r()) * S, (r() - 0.5) * 9 * S, color);
    }
    // taller tufts toward the edges, where the forest is tallest
    for (let i = 0; i < 40; i++) {
      const edge = r() < 0.5 ? r() * 0.22 : 1 - r() * 0.22;
      blade(edge * W, (16 + 22 * r()) * S, (1.2 + 1.1 * r()) * S, (r() - 0.5) * 12 * S, color);
    }
  });

  return { canvas, worldH, amp: 1.3, ref: 36 };
}

/* ---------- public ---------- */

const cache = new Map<number, Promise<LayerArt[]>>();
const nextTask = () => new Promise<void>((res) => setTimeout(res, 0));

// five tree layers back to front, then the grass layer. Painted once per variant,
// one layer per task so the page never freezes.
export function buildForest(variant = 0): Promise<LayerArt[]> {
  let p = cache.get(variant);
  if (!p) {
    p = (async () => {
      const out: LayerArt[] = [];
      for (let i = 0; i < LAYERS.length; i++) {
        out.push(paintLayer(LAYERS[i], variant * 1000 + i * 17 + 3));
        await nextTask();
      }
      out.push(paintGrass(variant * 1000 + 991));
      return out;
    })();
    cache.set(variant, p);
  }
  return p;
}