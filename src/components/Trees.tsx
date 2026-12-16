import { useEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { buildForest, LW } from "@/lib/forest";

const BASE_W = 1440; // world units visible at minimum
const BASE_H = 240; // world height of the trees slot
const RADIUS = 170; // how far from the cursor the grass still reacts
const LEAN = 34; // max sideways bend at full strength
const GRASS_AMP = 0.7; // how strongly the grass reacts (trees stay still)
const STIFF = 60; // spring stiffness: higher = snappier
const DAMP = 7; // spring damping: lower = bouncier
const LEAF_COUNT = 22;
const LEAF_COLORS = [
  "#8ebcf7",
  "#dcecff",
  "#2a68d6",
  "#1b55c2",
  "#a9caf8",
  "#0e3180",
];

const COMMON = /* glsl */ `
  uniform float uTime;
  uniform float uMouse;
  uniform float uPush;
  uniform float uWobble;
  uniform float uRadius;
  uniform float uActive;
  uniform float uIdle;
`;

const LAYER_VERT = /* glsl */ `
  ${COMMON}
  uniform float uAmp;
  uniform float uRef;
  varying vec2 vUv;
  varying float vY;
  void main() {
    vUv = uv;
    vec3 p = position;
    vY = p.y;
    float s = clamp(p.y / uRef, 0.0, 1.0);
    s *= s;
    // only the stretch of grass near the cursor reacts (uAmp is 0 for the trees)
    float infl = 1.0 - smoothstep(0.0, uRadius, abs(p.x - uMouse));
    infl *= infl * uActive;
    float wob = sin(uTime * (9.0 + p.x * 0.01) + p.x * 0.07) * uWobble * 0.25;
    float bend = (uPush + wob) * infl * uAmp * ${LEAN.toFixed(1)}
               + sin(uTime * 0.6 + p.x * 0.015) * 1.6 * uIdle * uAmp;
    p.x += s * bend;
    p.y -= s * abs(bend) * 0.12;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const LAYER_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFade;
  uniform float uTopY;
  varying vec2 vUv;
  varying float vY;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    // soft fade where the canvas ends, so tall edge trees never get a hard cut
    float top = 1.0 - smoothstep(uTopY - 46.0, uTopY, vY);
    gl_FragColor = vec4(c.rgb, c.a * uFade * top);
  }
`;

const LEAF_VERT = /* glsl */ `
  ${COMMON}
  attribute vec4 aSeed;  // x0, y0, drift speed, sway amount
  attribute vec4 aMore;  // phase, size, spin, flip speed
  attribute vec3 aColor;
  varying vec3 vColor;
  void main() {
    float t = uTime * uIdle;
    float x = mod(aSeed.x + 780.0 + t * aSeed.z, 1560.0) - 780.0 + sin(t * 0.7 + aMore.x) * aSeed.w;
    float y = aSeed.y + sin(t * 0.9 + aMore.x * 1.7) * 14.0 + sin(t * 0.37 + aMore.x) * 8.0;
    float ang = sin(t * 0.8 + aMore.x) * 0.9 + t * aMore.z;
    float flip = 0.35 + 0.65 * abs(cos(t * aMore.w + aMore.x));
    vec2 q = position.xy * aMore.y;
    q.y *= flip;
    float c = cos(ang);
    float s = sin(ang);
    q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(x + q.x, y + q.y, 0.0, 1.0);
    vColor = aColor;
  }
`;
const LEAF_FRAG = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  void main() { gl_FragColor = vec4(vColor, 0.92 * uFade); }
`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function buildLeaves() {
  let seed = 77;
  const r = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const shape = new THREE.Shape();
  shape.moveTo(-0.8, 0);
  shape.quadraticCurveTo(-0.2, -0.5, 0.8, 0);
  shape.quadraticCurveTo(-0.2, 0.5, -0.8, 0);
  const base = new THREE.ShapeGeometry(shape);

  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", base.getAttribute("position"));
  g.setIndex(base.getIndex());
  base.dispose();

  const aSeed = new Float32Array(LEAF_COUNT * 4);
  const aMore = new Float32Array(LEAF_COUNT * 4);
  const aColor = new Float32Array(LEAF_COUNT * 3);
  for (let i = 0; i < LEAF_COUNT; i++) {
    aSeed.set(
      [-780 + r() * 1560, 26 + r() * 130, 5 + r() * 9, 8 + r() * 22],
      i * 4,
    );
    aMore.set(
      [r() * 6.28, 3 + r() * 3.6, (r() - 0.5) * 0.8, 0.8 + r() * 1.4],
      i * 4,
    );
    aColor.set(
      hexToRgb(LEAF_COLORS[Math.floor(r() * LEAF_COLORS.length)]),
      i * 3,
    );
  }
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(aSeed, 4));
  g.setAttribute("aMore", new THREE.InstancedBufferAttribute(aMore, 4));
  g.setAttribute("aColor", new THREE.InstancedBufferAttribute(aColor, 3));
  g.instanceCount = LEAF_COUNT;
  return g;
}

type Props = {
  className?: string;
  /** Tailwind height class for the solid band under the trees */
  ground?: string;
  /** Rendered inside the ground band (footer text, links) */
  children?: ReactNode;
  /** How far tall edge trees may rise above the slot, as a fraction of its height */
  rise?: number;
  /** Different seed = a different forest */
  variant?: number;
};

export default function Trees({
  className = "",
  ground = "h-8",
  children,
  rise = 0.6,
  variant = 0,
}: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      return; // no WebGL: the ground band still renders
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    // the canvas is taller than the slot and overflows upward; it never takes pointer events
    Object.assign(renderer.domElement.style, {
      position: "absolute",
      left: "0",
      bottom: "0",
      width: "100%",
      height: `${(1 + rise) * 100}%`,
      pointerEvents: "none",
    });
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, 0, -10, 10);
    const reduce = prefersReducedMotion();

    const shared = {
      uTime: { value: 0 },
      uMouse: { value: 0 },
      uPush: { value: 0 },
      uWobble: { value: 0 },
      uRadius: { value: RADIUS },
      uActive: { value: 0 },
      uIdle: { value: reduce ? 0 : 1 },
      uFade: { value: 0 },
      uTopY: { value: 400 },
    };

    const draw = () => renderer.render(scene, camera);

    const resize = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      const canvasH = ch * (1 + rise);
      renderer.setSize(cw, canvasH, false);
      // "cover": keep the forest proportional, crop the sides or the top
      const s = Math.max(cw / BASE_W, ch / BASE_H);
      const vw = cw / s;
      const vh = canvasH / s;
      camera.left = -vw / 2;
      camera.right = vw / 2;
      camera.top = vh;
      camera.bottom = 0;
      camera.updateProjectionMatrix();
      shared.uTopY.value = vh;
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    // paint the forest in chunks, then build the layers as it arrives
    const disposables: { dispose(): void }[] = [];
    let cancelled = false;
    buildForest(variant).then((arts) => {
      if (cancelled) return;

      arts.forEach((art, i) => {
        const isGrass = i === arts.length - 1; // the grass is the last layer
        const tex = new THREE.CanvasTexture(art.canvas);
        tex.minFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        const geo = new THREE.PlaneGeometry(
          LW,
          art.worldH,
          Math.round(LW / 10),
          Math.max(2, Math.round(art.worldH / 10)),
        );
        geo.translate(0, art.worldH / 2, 0);
        const mat = new THREE.ShaderMaterial({
          vertexShader: LAYER_VERT,
          fragmentShader: LAYER_FRAG,
          uniforms: {
            ...shared,
            uMap: { value: tex },
            uAmp: { value: isGrass ? GRASS_AMP : 0 }, // trees stand still
            uRef: { value: art.ref },
          },
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = i; // grass (last) draws on top
        mesh.frustumCulled = false;
        scene.add(mesh);
        disposables.push(tex, geo, mat);
      });

      // floating leaves sit between the front trees and the grass
      const leafGeo = buildLeaves();
      const leafMat = new THREE.ShaderMaterial({
        vertexShader: LEAF_VERT,
        fragmentShader: LEAF_FRAG,
        uniforms: shared,
        side: THREE.DoubleSide,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });
      const leaves = new THREE.Mesh(leafGeo, leafMat);
      leaves.renderOrder = 4.5;
      leaves.frustumCulled = false;
      scene.add(leaves);
      disposables.push(leafGeo, leafMat);

      if (reduce) {
        shared.uFade.value = 1;
        draw();
      } else {
        gsap.to(shared.uFade, { value: 1, duration: 1.4, ease: "power2.out" });
      }
    });

    const dispose = () => {
      cancelled = true;
      gsap.killTweensOf(shared.uFade);
      ro.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };

    // reduced motion: static forest, no interaction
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

    // listeners live on the trees slot only, not the window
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

      smoothX += (targetX - smoothX) * Math.min(1, dt * 7);

      // tanh soft-limits the push: slow moves stay proportional, hard flicks flatten out
      const drive = Math.tanh(hovering ? (targetX - smoothX) / 140 : 0);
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
  }, [rise, variant]);

  return (
    <div className={`w-full ${className}`}>
      <div
        ref={host}
        aria-hidden
        className="relative h-[clamp(110px,15vw,210px)] touch-pan-y"
      />
      <div className={`-mt-px bg-ground ${ground}`}>{children}</div>
    </div>
  );
}
