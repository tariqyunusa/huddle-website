import type { ComponentType, ReactNode } from "react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-serif text-xl tracking-tight ${className}`}
    >
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <i key={i} className="size-2 rounded-full bg-brand" />
        ))}
      </span>
      Huddle
    </span>
  );
}

export function Eyebrow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.12em] text-brand ${className}`}
    >
      {children}
    </p>
  );
}

export function Em({
  children,
  tone = "accent",
}: {
  children: ReactNode;
  tone?: "accent" | "mute" | "ink";
}) {
  const c = { accent: "text-accent", mute: "text-mute", ink: "" }[tone];
  return <em className={c}>{children}</em>;
}

const bgs = {
  white: "bg-white",
  wash: "bg-wash",
  wash2: "bg-wash-2",
  warm: "bg-warm",
};

export function Section({
  id,
  tone = "white",
  children,
}: {
  id?: string;
  tone?: keyof typeof bgs;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${bgs[tone]} py-24`}>
      <div className="mx-auto max-w-[1120px] px-6">{children}</div>
    </section>
  );
}

export function Button({
  href,
  variant = "primary",
  icon: Icon,
  className = "",
  children,
}: {
  href: string;
  variant?: "primary" | "ghost";
  icon?: ComponentType<{ className?: string }>;
  className?: string;
  children: ReactNode;
}) {
  const v =
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-deep"
      : "bg-wash-2 text-ink hover:bg-line";
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-md px-5 py-3 text-xs font-semibold transition-colors ${v} ${className}`}
    >
      {children}
      {Icon && <Icon className="size-3.5" />}
    </a>
  );
}

const tones = [
  "bg-brand text-white",
  "bg-slate-500 text-white",
  "bg-slate-700 text-white",
  "bg-white text-slate-600",
];

export function AvatarStack({
  items,
  size = "md",
}: {
  items: string[];
  size?: "sm" | "md";
}) {
  const s = size === "sm" ? "size-6 text-[8px]" : "size-8 text-[10px]";
  return (
    <span className="flex -space-x-2">
      {items.map((t, i) => (
        <span
          key={t}
          className={`grid place-items-center rounded-full font-semibold ring-2 ring-white ${s} ${tones[i % 4]}`}
        >
          {t}
        </span>
      ))}
    </span>
  );
}
