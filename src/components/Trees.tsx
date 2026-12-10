import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const W = 1440;
const H = 240;

// back to front; each layer is one <path> holding every tree in that row
const LAYERS = [
  { fill: "var(--color-tree-1)", base: 170, step: 46, h: [95, 135], seed: 1 },
  { fill: "var(--color-tree-2)", base: 190, step: 42, h: [85, 125], seed: 2 },
  { fill: "var(--color-tree-3)", base: 212, step: 38, h: [75, 110], seed: 3 },
  { fill: "var(--color-tree-4)", base: 238, step: 34, h: [60, 95], seed: 4 },
];

// seeded PRNG so server and client render the same trees
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// a three-tier fir
function fir(cx: number, base: number, w: number, h: number) {
  const top = base - h,
    y1 = base - h * 0.64,
    y2 = base - h * 0.34;
  const pts = [
    [cx, top],
    [cx + w * 0.17, y1],
    [cx + w * 0.08, y1],
    [cx + w * 0.31, y2],
    [cx + w * 0.15, y2],
    [cx + w * 0.5, base],
    [cx - w * 0.5, base],
    [cx - w * 0.15, y2],
    [cx - w * 0.31, y2],
    [cx - w * 0.08, y1],
    [cx - w * 0.17, y1],
  ];
  return (
    "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z"
  );
}

function build() {
  return LAYERS.map((l) => {
    const r = rng(l.seed * 9973);
    let d = "";
    for (let x = -l.step; x < W + l.step; x += l.step * (0.7 + r() * 0.6)) {
      const h = l.h[0] + r() * (l.h[1] - l.h[0]);
      d += fir(x, l.base, h * (0.5 + r() * 0.2), h);
    }
    return { fill: l.fill, d };
  });
}

type Props = {
  className?: string;
  /** Tailwind height class for the solid band under the trees */
  ground?: string;
  /** Subtle scroll parallax between the tree rows */
  parallax?: boolean;
  /** Rendered inside the ground band (footer text, links) */
  children?: ReactNode;
};

export default function Trees({
  className = "",
  ground = "h-8",
  parallax = false,
  children,
}: Props) {
  const layers = useMemo(build, []);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!parallax || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<SVGGElement>("[data-layer]").forEach((g, i) => {
        gsap.to(g, {
          y: (LAYERS.length - 1 - i) * 9,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [parallax]);

  return (
    <div ref={root} className={`w-full ${className}`}>
      <div
        className="relative h-[clamp(110px,15vw,210px)] overflow-hidden"
        aria-hidden
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 size-full"
        >
          {layers.map((l, i) => (
            <g key={i} data-layer style={{ fill: l.fill }}>
              <path d={l.d} />
            </g>
          ))}
        </svg>
      </div>
      <div className={`-mt-px bg-ground ${ground}`}>{children}</div>
    </div>
  );
}
