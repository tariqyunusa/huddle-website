import { ArrowRight } from "lucide-react";
import { useCases } from "@/lib/content";
import { Em, Eyebrow, Section } from "./ui";

export default function UseCases() {
  return (
    <Section tone="wash">
      <Eyebrow>Made for teams that move together</Eyebrow>
      <h2 className="display mt-3 text-[clamp(32px,4.2vw,44px)]">
        Good work is <Em tone="ink">rarely built</Em> in isolation.
      </h2>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {useCases.map(({ tag, title, body, link }) => (
          <div
            key={title}
            className="flex flex-col rounded-xl bg-white p-5 shadow-card"
          >
            <span className="w-fit rounded bg-wash-2 px-2 py-1 text-[9px] font-medium uppercase tracking-wider text-mute">
              {tag}
            </span>
            <h3 className="mt-4 font-serif text-xl">{title}</h3>
            <p className="mt-2 text-[11px] leading-5 text-mute">{body}</p>
            <a
              href="#"
              className="mt-5 inline-flex items-center gap-1.5 pt-1 text-[11px] font-medium text-brand"
            >
              {link}
              <ArrowRight className="size-3" />
            </a>
          </div>
        ))}
      </div>
    </Section>
  );
}
