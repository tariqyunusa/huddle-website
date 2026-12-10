import { steps } from "@/lib/content";
import { Em, Eyebrow, Section } from "./ui";

export default function Steps() {
  return (
    <Section tone="wash2">
      <div className="text-center">
        <Eyebrow>Good work starts with shared understanding</Eyebrow>
        <h2 className="display mt-3 text-[clamp(32px,4.2vw,44px)]">
          A little less explaining.
          <br />
          <Em>A lot more building.</Em>
        </h2>
      </div>
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ n, icon: Icon, title, body }) => (
          <div
            key={n}
            className="flex min-h-[184px] flex-col rounded-xl bg-white p-5 shadow-card"
          >
            <p className="text-[10px] font-semibold text-brand">{n}</p>
            <h3 className="mt-4 font-serif text-[17px]">{title}</h3>
            <p className="mt-2 text-[11px] leading-5 text-mute">{body}</p>
            <Icon className="mt-auto size-5 pt-4 text-brand" />
          </div>
        ))}
      </div>
    </Section>
  );
}
