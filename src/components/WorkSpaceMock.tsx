import { useEffect, useRef } from "react";
import {
  ArrowUp,
  CheckCircle2,
  FileText,
  Link2,
  Paperclip,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { AvatarStack, Em, Eyebrow, Section } from "./ui";

const channels = [
  "onboarding-v2",
  "api-architecture",
  "q3-roadmap",
  "design-crit",
];

export default function WorkspaceMock() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-msg]", {
        opacity: 0,
        y: 14,
        duration: 0.6,
        stagger: 0.35,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 65%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <Section id="product">
      <div className="text-center">
        <Eyebrow>Bespoke workspace</Eyebrow>
        <h2 className="display mt-3 text-[clamp(32px,4.2vw,44px)]">
          A living interface for your <Em>team's shared mind.</Em>
        </h2>
      </div>

      <div
        ref={root}
        className="mt-14 overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-line"
      >
        {/* window bar */}
        <div className="flex items-center justify-between bg-wash-2 px-4 py-2.5">
          <div className="flex items-center gap-4">
            <span className="flex gap-1.5" aria-hidden>
              {[0, 1, 2].map((i) => (
                <i key={i} className="size-2.5 rounded-full bg-black/10" />
              ))}
            </span>
            <p className="text-[11px] text-mute">
              Huddle Workspace /{" "}
              <b className="font-medium text-ink">Core Team Memory</b>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <AvatarStack size="sm" items={["RK", "TA", "EM", "+1"]} />
            <span className="hidden items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-brand sm:flex">
              <i className="size-1.5 rounded-full bg-brand" />
              Shared Memory Active (32 threads synced)
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-[240px_1fr]">
          {/* sidebar */}
          <aside className="hidden flex-col bg-wash p-4 md:flex">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-mute">
              Active channels
            </p>
            {channels.map((c, i) => (
              <div
                key={c}
                className={`flex items-center justify-between rounded-md px-2.5 py-2 text-xs ${i === 0 ? "bg-white font-medium text-brand shadow-sm" : "text-mute"}`}
              >
                <span>
                  <span className="mr-2 opacity-60">#</span>
                  {c}
                </span>
                {i === 0 && <i className="size-1.5 rounded-full bg-brand" />}
              </div>
            ))}
            <p className="mb-2 mt-7 text-[10px] font-medium uppercase tracking-wider text-mute">
              Connected context
            </p>
            <div className="space-y-2">
              <div className="rounded-lg bg-white p-3 shadow-sm">
                <p className="flex items-center gap-2 text-[11px] font-medium">
                  <FileText className="size-3.5 text-brand" />
                  User Research Synthesis
                </p>
                <p className="mt-1 text-[10px] text-brand">
                  4 docs parsed · Yesterday
                </p>
              </div>
              <div className="rounded-lg bg-white p-3 shadow-sm">
                <p className="flex items-center gap-2 text-[11px] font-medium">
                  <RefreshCw className="size-3.5 text-brand" />
                  Auth Flow Decisions
                </p>
                <p className="mt-1 text-[10px] text-brand">
                  Live sync · Updated 14m ago
                </p>
              </div>
            </div>
            <div className="mt-auto flex items-center gap-2.5 pt-28">
              <span className="grid size-8 place-items-center rounded-full bg-wash-2 text-[10px] font-semibold">
                AK
              </span>
              <div className="text-[11px] leading-4">
                <p className="font-medium">Alex Kim</p>
                <p className="text-mute">Product Lead</p>
              </div>
            </div>
          </aside>

          {/* chat */}
          <div className="space-y-4 p-5 md:p-6">
            <p
              data-msg
              className="flex items-center gap-2 rounded-md bg-brand/[0.07] px-3 py-2.5 text-[11px] text-mute"
            >
              <Sparkles className="size-3.5 text-brand" />
              <span className="font-medium text-brand">
                Synced with team memory
              </span>
              — Recalled 3 decisions from auth-refactor & PRD #12
            </p>

            <div data-msg className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-wash-2 text-[10px] font-semibold">
                AK
              </span>
              <div>
                <p className="text-[11px] font-medium">
                  Alex Kim{" "}
                  <span className="ml-1 font-normal text-mute">10:14 AM</span>
                </p>
                <p className="mt-1.5 rounded-xl bg-wash-2 px-3.5 py-2 text-xs">
                  Can we revisit the onboarding changes we discussed last week?
                </p>
              </div>
            </div>

            <div
              data-msg
              className="ml-11 max-w-[640px] rounded-2xl bg-wash-2 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 text-[11px] font-medium">
                  <span className="grid size-5 place-items-center rounded-md bg-brand text-white">
                    <Sparkles className="size-3" />
                  </span>
                  Huddle Intelligence
                </p>
                <span className="text-[10px] text-brand">Memory synthesis</span>
              </div>
              <p className="mt-3 font-serif text-[17px] leading-snug">
                Of course. In our previous discussion, the team identified three
                areas to improve:
              </p>
              <ol className="mt-3 list-inside list-decimal space-y-1.5 text-[11px] text-mute">
                <li>Reducing onboarding steps from 5 to 3</li>
                <li>Simplifying email verification via magic links</li>
                <li>Improving initial team dashboard time-to-value</li>
              </ol>
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 font-mono text-[10px] text-mute ring-1 ring-line">
                <Link2 className="size-3 text-brand" />
                Context drawn from #onboarding-v2 & #q3-roadmap (May 14)
              </p>
            </div>

            <div data-msg className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-500 text-[10px] font-semibold text-white">
                TA
              </span>
              <div>
                <p className="text-[11px] font-medium">
                  Tunde Adebayo{" "}
                  <span className="ml-1 font-normal text-mute">10:16 AM</span>
                </p>
                <p className="mt-1.5 rounded-xl bg-wash-2 px-3.5 py-2 text-xs">
                  That's the bug. Can you draft the fix?
                </p>
              </div>
            </div>

            <p
              data-msg
              className="ml-11 flex max-w-[560px] items-center gap-2 rounded-full bg-wash-2 px-3.5 py-2 text-[11px] text-mute"
            >
              <CheckCircle2 className="size-3.5 shrink-0 text-brand" />
              <span>
                Done. Patch submitted to <b className="text-ink">PR #402</b>{" "}
                with unit tests covering token revocation.
              </span>
            </p>

            <div className="pt-2">
              <p className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-mute">
                Quick Context:
                {["@PRD-v2", "@ReleaseNotes", "#auth-flow"].map((c) => (
                  <span
                    key={c}
                    className="rounded bg-wash-2 px-2 py-0.5 font-mono text-brand"
                  >
                    {c}
                  </span>
                ))}
              </p>
              <div className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 ring-1 ring-line">
                <span className="flex-1 text-xs text-mute">
                  Ask anything with your team's shared context…
                </span>
                <Paperclip className="size-3.5 text-mute" />
                <span className="grid size-7 place-items-center rounded-md bg-brand text-white">
                  <ArrowUp className="size-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
