import { ArrowRight, Network } from "lucide-react";
import { streams } from "@/lib/content";
import { Em, Eyebrow, Section } from "./ui";

export default function SharedMemory() {
  return (
    <Section id="how">
      <div className="text-center">
        <Eyebrow>Introducing Huddle</Eyebrow>
        <h2 className="display mt-4 text-[clamp(32px,4.2vw,44px)]">
          One shared memory.
          <br />
          <Em>Every conversation connected.</Em>
        </h2>
        <p className="mx-auto mt-8 max-w-[600px] text-[15px] leading-7 text-mute">
          Huddle brings your team's conversations together through a shared AI
          memory. Instead of isolated chats that know nothing about each other,
          Huddle gives your team a common foundation to think, explore, and
          build on. The more your team works together, the more connected its
          conversations become.
        </p>
      </div>

      <div className="mt-14 rounded-3xl bg-wash p-6 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {streams.map(({ n, channel, body, icon: Icon }) => (
            <div key={n} className="rounded-xl bg-white p-5 shadow-card">
              <div className="flex items-start justify-between">
                <Eyebrow>Stream {n}</Eyebrow>
                <Icon className="size-3.5 text-brand" />
              </div>
              <h3 className="mt-3 font-serif text-lg">{channel}</h3>
              <p className="mt-1.5 text-[11px] leading-5 text-mute">{body}</p>
              <p className="mt-4 flex items-center gap-1.5 text-[10px] font-medium text-brand">
                <ArrowRight className="size-3" />
                Synced into Core
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-wash-2 p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-brand text-white">
            <Network className="size-5" />
          </span>
          <div className="mr-auto">
            <p className="font-serif text-[15px]">The Huddle Synaptic Core</p>
            <p className="text-[11px] text-mute">
              Continuous cross-vector memory indexing across all 4 streams.
            </p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-[10px] font-medium text-brand">
            100% Context Fidelity
          </span>
          <span className="rounded-full bg-brand px-3 py-1 text-[10px] font-semibold text-white">
            Zero Hallucinated Drift
          </span>
        </div>
      </div>
    </Section>
  );
}
