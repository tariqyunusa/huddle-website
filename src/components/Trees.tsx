import { useEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const BASE_W = 1440; // world units visible at minimum
const BASE_H = 240;
const SPAN = 1900; // trees are generated from -SPAN to +SPAN
const RADIUS = 170; // how far from the cursor trees still react (world units)
const LEAN = 34; // max sideways bend of a tree top
const STIFF = 60; // spring stiffness: higher = snappier
const DAMP = 7; // spring damping: lower = bouncier

type Rgb = [number, number, number];
type Layer = {
  token: string;
  fallback: string;
  base: number;
  step: number;
  h: [number, number];
  depth: number;
  seed: number;
};

// back to front; depth scales how strongly a row reacts
const LAYERS: Layer[] = [
  {
    token: "--color-tree-1",
    fallback: "#cfe1ff",
    base: 70,
    step: 44,
    h: [100, 150],
    depth: 0.25,
    seed: 1,
  },
  {
    token: "--color-tree-2",
    fallback: "#9ec4ff",
    base: 50,
    step: 40,
    h: [90, 135],
    depth: 0.5,
    seed: 2,
  },
  {
    token: "--color-tree-3",
    fallback: "#3f89ff",
    base: 28,
    step: 36,
    h: [78, 118],
    depth: 0.75,
    seed: 3,
  },
  {
    token: "--color-tree-4",
    fallback: "#0a35a8",
    base: 2,
    step: 32,
    h: [62, 100],
    depth: 1,
    seed: 4,
  },
];

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uMouse;   // cursor x in world units
  uniform float uPush;    // spring-driven push, about -1..1
  uniform float uWobble;  // spring energy, drives the per-tree jiggle
  uniform float uRadius;
  uniform float uActive;  // 0 when nothing is reacting
  uniform float uIdle;
  uniform float uAmp;     // per-row strength
  attribute float aSway;  // 0 at the base, 1 at the tip
  attribute float aPhase;
  attribute float aCx;    // trunk x of the tree this vertex belongs to
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    float s = aSway * aSway;
    // only trees near the cursor feel the push
    float infl = 1.0 - smoothstep(0.0, uRadius, abs(aCx - uMouse));
    infl *= infl * uActive;
    // each tree rings at its own frequency during the rebound
    float wob = sin(uTime * (9.0 + aPhase) + aPhase * 3.0) * uWobble * 0.25;
    float bend = (uPush + wob) * infl * uAmp * ${LEAN.toFixed(1)}
               + sin(uTime * 0.9 + aPhase) * 1.2 * uIdle;
    vec3 p = position;
    p.x += s * bend;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const FRAG = /* glsl */ `
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor, 1.0); }
`;

// seeded PRNG: the forest is identical on every load
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): Rgb {
  let h = hex.trim().replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// One side of a spruce, from the tip down. dx = distance from the trunk, dy = distance below the tip.
function profile(
  r: () => number,
  h: number,
  w: number,
  tiers: number,
): [number, number][] {
  const env = (y: number) => (w / 2) * Math.pow(Math.max(y, 0) / h, 0.88);
  const pts: [number, number][] = [];
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const t1 = (i + 1) / tiers;
    const yIn = h * (t0 + 0.025 + 0.02 * r());
    const yOut = h * (t1 - 0.01 - 0.06 * r());
    const xIn = env(yIn) * (0.22 + 0.12 * r());
    const xOut = env(yOut) * (0.9 + 0.18 * r());
    pts.push([xIn, yIn]);
    // arched middle point so each branch droops instead of running straight
    pts.push([xIn + (xOut - xIn) * 0.55, yIn + (yOut - yIn) * 0.36]);
    pts.push([xOut, yOut]);
  }
  return pts;
}

type Buf = {
  pos: number[];
  sway: number[];
  phase: number[];
  cx: number[];
  col: number[];
  idx: number[];
};

function addHalf(
  b: Buf,
  pts: THREE.Vector2[],
  cx: number,
  base: number,
  h: number,
  phase: number,
  rgb: Rgb,
  mul: number,
) {
  const faces = THREE.ShapeUtils.triangulateShape(pts, []);
  const start = b.pos.length / 3;
  for (const p of pts) {
    const s = THREE.MathUtils.clamp((p.y - base) / h, 0, 1);
    const k = mul * (0.86 + 0.14 * s); // darker toward the base
    b.pos.push(p.x, p.y, 0);
    b.sway.push(s);
    b.phase.push(phase);
    b.cx.push(cx);
    b.col.push(
      Math.min(1, rgb[0] * k),
      Math.min(1, rgb[1] * k),
      Math.min(1, rgb[2] * k),
    );
  }
  for (const f of faces) b.idx.push(start + f[0], start + f[1], start + f[2]);
}

function buildLayer(cfg: Layer, rgb: Rgb) {
  const r = rng(cfg.seed * 9973);
  const b: Buf = { pos: [], sway: [], phase: [], cx: [], col: [], idx: [] };

  for (let x = -SPAN; x < SPAN; x += cfg.step * (0.65 + r() * 0.7)) {
    let h = cfg.h[0] + r() * (cfg.h[1] - cfg.h[0]);
    if (r() < 0.12) h *= 1.22; // the odd tall one
    const w = h * (0.4 + r() * 0.16);
    const tiers = Math.round(6 + h / 16);
    const tone = 0.96 + r() * 0.08;
    const phase = r() * Math.PI * 2;
    const tipOff = (r() - 0.5) * w * 0.14;

    for (const sign of [1, -1] as const) {
      const pts = (
        [[0, 0], ...profile(r, h, w, tiers), [0, h]] as [number, number][]
      ).map(
        ([dx, dy]) =>
          new THREE.Vector2(
            x + sign * dx + tipOff * (1 - dy / h),
            cfg.base + h - dy,
          ),
      );
      // light from the upper left: left face lit, right face shaded
      addHalf(
        b,
        pts,
        x,
        cfg.base,
        h,
        phase,
        rgb,
        tone * (sign === -1 ? 1.05 : 0.93),
      );
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
  g.setAttribute("aSway", new THREE.Float32BufferAttribute(b.sway, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(b.phase, 1));
  g.setAttribute("aCx", new THREE.Float32BufferAttribute(b.cx, 1));
  g.setAttribute("aColor", new THREE.Float32BufferAttribute(b.col, 3));
  g.setIndex(b.idx);
  return g;
}

type Props = {
  className?: string;
  /** Tailwind height class for the solid band under the trees */
  ground?: string;
  /** Rendered inside the ground band (footer text, links) */
  children?: ReactNode;
};

export default function Trees({
  className = "",
  ground = "h-8",
  children,
}: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // no WebGL: the ground band still renders
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    Object.assign(renderer.domElement.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
    });
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, 0, -10, 10);
    const reduce = prefersReducedMotion();

    // shared by every row; only uAmp differs per row
    const shared = {
      uTime: { value: 0 },
      uMouse: { value: 0 },
      uPush: { value: 0 },
      uWobble: { value: 0 },
      uRadius: { value: RADIUS },
      uActive: { value: 0 },
      uIdle: { value: reduce ? 0 : 1 },
    };

    const css = getComputedStyle(document.documentElement);
    const materials: THREE.ShaderMaterial[] = [];
    const meshes = LAYERS.map((cfg, i) => {
      const rgb = hexToRgb(css.getPropertyValue(cfg.token) || cfg.fallback);
      const material = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: { ...shared, uAmp: { value: 0.5 + 0.5 * cfg.depth } },
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
      });
      materials.push(material);
      const mesh = new THREE.Mesh(buildLayer(cfg, rgb), material);
      mesh.renderOrder = i;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });

    const draw = () => renderer.render(scene, camera);

    const resize = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      renderer.setSize(cw, ch, false);
      // "cover": keep trees proportional, crop the sides or the top
      const s = Math.max(cw / BASE_W, ch / BASE_H);
      const vw = cw / s;
      const vh = ch / s;
      camera.left = -vw / 2;
      camera.right = vw / 2;
      camera.top = vh;
      camera.bottom = 0;
      camera.updateProjectionMatrix();
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const dispose = () => {
      ro.disconnect();
      meshes.forEach((m) => m.geometry.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };

    // reduced motion: one static frame
    if (reduce) return dispose;

    let targetX = 0; // cursor in world units
    let smoothX = 0;
    let push = 0; // spring state
    let pushVel = 0;
    let eased = 0; // smoothed drive
    let hovering = false;
    let visible = true;

    const toWorld = (clientX: number) => {
      const rect = el.getBoundingClientRect();
      const t = (clientX - rect.left) / (rect.width || 1);
      return camera.left + t * (camera.right - camera.left);
    };
    const onEnter = (e: PointerEvent) => {
      targetX = smoothX = toWorld(e.clientX); // no sweep on first contact
      hovering = true;
    };
    const onMove = (e: PointerEvent) => {
      targetX = toWorld(e.clientX);
      hovering = true;
    };
    const onLeave = () => {
      hovering = false;
    };

    // listeners live on the trees only, not the window
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: "100px" },
    );
    io.observe(el);

    const tick = (time: number, delta: number) => {
      if (!visible) return;
      const dt = Math.min(delta / 1000, 0.033);

      // the gap between cursor and its smoothed follower is the "wind"
      smoothX += (targetX - smoothX) * Math.min(1, dt * 7);

      // tanh soft-limits the push: slow moves stay proportional, hard flicks flatten out
      const drive = Math.tanh(hovering ? (targetX - smoothX) / 140 : 0);

      // low-pass the drive so sudden flicks ramp in instead of snapping
      eased += (drive - eased) * Math.min(1, dt * 8);

      // gently underdamped spring: a soft overshoot, then it settles
      pushVel += ((eased - push) * STIFF - pushVel * DAMP) * dt;
      push += pushVel * dt;

      // keep the reaction alive until the spring has settled
      const energy = Math.abs(push) + Math.abs(pushVel) * 0.1;
      const wantActive = hovering || energy > 0.02 ? 1 : 0;
      shared.uActive.value +=
        (wantActive - shared.uActive.value) * Math.min(1, dt * 5);

      shared.uMouse.value = smoothX;
      shared.uPush.value = push;
      shared.uWobble.value = THREE.MathUtils.clamp(
        Math.abs(pushVel) * 0.06,
        0,
        1,
      );
      shared.uTime.value = time;
      draw();
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      io.disconnect();
      dispose();
    };
  }, []);

  return (
    <div className={`w-full ${className}`}>
      <div
        ref={host}
        aria-hidden
        className="relative h-[clamp(110px,15vw,210px)] touch-pan-y overflow-hidden"
      />
      <div className={`-mt-px bg-ground ${ground}`}>{children}</div>
    </div>
  );
}
