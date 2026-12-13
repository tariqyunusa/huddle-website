import { Link2, Orbit, Quote, TrendingUp, Users } from "lucide-react";
import { AvatarStack, Em, Eyebrow, Section } from "./ui";

const label = "text-[10px] font-semibold uppercase tracking-[0.1em] text-brand";
const card = "rounded-2xl bg-white p-6 shadow-card";
const title = "mt-4 font-serif text-[22px] leading-tight";
const body = "mt-3 text-xs leading-5 text-mute";

export default function Features() {
  return (
    <Section tone="wash">
      <Eyebrow>Built for the way teams work</Eyebrow>
      <h2 className="display mt-3 text-[clamp(32px,4.2vw,44px)]">
        Less repetition.
        <br />
        <Em tone="mute">More meaningful conversations.</Em>
      </h2>

      <div className="mt-14 grid gap-4 lg:grid-cols-12">
        <div className={`${card} lg:col-span-8`}>
          <div className="flex justify-between">
            <p className={label}>Feature // 01</p>
            <Users className="size-4 text-brand" />
          </div>
          <h3 className={title}>Shared context, not isolated chats.</h3>
          <p className={`${body} max-w-[440px]`}>
            Your team's conversations share a common memory, giving AI a better
            understanding of what you're working on together. Every insight
            builds the collective intelligence.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-lg bg-wash-2 px-4 py-3 text-[10px] text-mute">
            Active Thread Links:
            {[
              "PRD Revision #4",
              "Token Revocation Spec",
              "Customer Feedback Batch",
            ].map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 rounded bg-white px-2 py-1 font-medium text-brand shadow-sm"
              >
                <Link2 className="size-3" />
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className={`${card} lg:col-span-4`}>
          <div className="flex justify-between">
            <p className={label}>Feature // 02</p>
            <Orbit className="size-4 text-brand" />
          </div>
          <h3 className={title}>Everyone starts on the same page.</h3>
          <p className={body}>
            Bring your team's collective context into conversations instead of
            relying on individual chat histories.
          </p>
          <div className="mt-6 flex items-center justify-between rounded-lg bg-wash-2 px-3 py-2.5">
            <AvatarStack items={["RK", "LM", "JS"]} />
            <span className="text-[10px] text-brand">Synchronized</span>
          </div>
        </div>

        <div className={`${card} flex flex-col lg:col-span-4`}>
          <div className="flex justify-between">
            <p className={label}>Feature // 03</p>
            <TrendingUp className="size-4 text-brand" />
          </div>
          <h3 className={title}>Never lose the thread.</h3>
          <p className={body}>
            Move between discussions without losing sight of the bigger picture.
            Your team's thinking stays connected.
          </p>
          <div className="mt-auto space-y-1.5 rounded-lg bg-wash-2 px-3 py-2.5 pt-3 text-[10px] text-mute">
            {["Sprint Kickoff", "Database Migration"].map((t) => (
              <p key={t} className="flex justify-between">
                <span>{t}</span>
                <span className="text-brand">Linked</span>
              </p>
            ))}
          </div>
        </div>

        <div className={`${card} lg:col-span-8`}>
          <div className="flex justify-between">
            <p className={label}>Feature // 04</p>
            <Quote className="size-4 text-brand" />
          </div>
          <h3 className={title}>Ideas that build on each other.</h3>
          <p className={`${body} max-w-[440px]`}>
            Give previous discussions a place in future conversations. Less
            repetition, more meaningful progress.
          </p>
          <div className="mt-6 rounded-lg bg-wash-2 px-4 py-3.5">
            <p className="font-serif text-[15px] italic">
              “We chose SQLite with WAL mode on May 12 for edge deployments.”
            </p>
            <p className="mt-2 text-[10px] text-brand">
              Automatic reference citation retrieved across 18 team prompts
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
