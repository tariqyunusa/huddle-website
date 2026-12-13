import { BadgeCheck, Check } from "lucide-react";
import { plans } from "@/lib/content";
import { Button, Eyebrow, Section } from "./ui";

export default function Pricing() {
  return (
    <Section id="pricing" tone="wash2">
      <div className="text-center">
        <Eyebrow>Plans that grow with your team</Eyebrow>
        <h2 className="display mt-3 text-[clamp(32px,4.2vw,44px)]">
          Room for every kind of team.
        </h2>
        <p className="mx-auto mt-5 max-w-[520px] text-[13px] leading-6 text-mute">
          Start with the essentials. Get more room, more connections, and more
          intelligence as your team grows.
        </p>
      </div>

      <div className="mt-16 grid gap-5 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`relative flex flex-col rounded-2xl bg-white p-7 ${p.featured ? "shadow-lift" : "shadow-card"}`}
          >
            {p.featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                Recommended
              </span>
            )}
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl">{p.name}</h3>
              <span
                className={`text-[9px] font-medium uppercase tracking-wider ${p.featured ? "text-brand" : "text-mute"}`}
              >
                {p.tier}
              </span>
            </div>
            <p
              className={`mt-5 text-sm ${p.featured ? "font-semibold" : "font-serif text-base"}`}
            >
              {p.title}
            </p>
            <p className="mt-2 text-[11px] leading-5 text-mute">{p.blurb}</p>
            <ul className="mt-6 space-y-3 text-[11px]">
              {p.lead && (
                <li className="flex items-center gap-2.5 font-medium text-brand">
                  <BadgeCheck className="size-3.5" />
                  {p.lead}
                </li>
              )}
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5">
                  <Check className="size-3.5 text-brand" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              href="#cta"
              variant={p.featured ? "primary" : "ghost"}
              className="mt-auto w-full justify-center"
            >
              Get started
            </Button>
          </div>
        ))}
      </div>
    </Section>
  );
}
