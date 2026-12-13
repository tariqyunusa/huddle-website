import { Em, Section } from "./ui";

export default function FinalCTA() {
  return (
    <Section id="cta">
      <div className="py-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-wash-2 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-mute">
          <i className="size-1.5 rounded-full bg-brand" />
          Early access cohort
        </span>
        <h2 className="display mt-8 text-[clamp(48px,8vw,84px)]">
          Stop starting over.
          <br />
          <Em>Start building together.</Em>
        </h2>
        <p className="mt-8 text-[15px] text-mute">
          Give your team an AI that understands the bigger picture.
        </p>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto mt-10 flex max-w-[440px] gap-2.5"
        >
          <input
            type="email"
            required
            aria-label="Team email"
            placeholder="Enter your team email…"
            className="min-w-0 flex-1 rounded-md px-3.5 py-3 text-xs ring-1 ring-slate-300 outline-none focus:ring-2 focus:ring-brand"
          />
          <button className="rounded-md bg-brand px-5 text-xs font-semibold text-white transition-colors hover:bg-brand-deep">
            Join the waitlist
          </button>
        </form>
        <p className="mt-6 text-[10px] uppercase tracking-[0.1em] text-mute">
          Huddle. Better conversations, shared understanding.
        </p>
      </div>
    </Section>
  );
}
