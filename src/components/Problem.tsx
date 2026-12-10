import { problems } from "@/lib/content";
import { Em, Eyebrow, Section } from "./ui";

export default function Problem() {
  return (
    <Section tone="warm">
      <div className="grid items-start gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <Eyebrow>The problem with AI today</Eyebrow>
          <h2 className="display mt-4 text-[clamp(32px,4.2vw,44px)]">
            Your team's knowledge shouldn't <Em tone="ink">reset</Em> with every
            conversation.
          </h2>
          <p className="mt-8 text-[15px] leading-7 text-mute">
            Your team is constantly thinking, discussing, planning, and
            building. But valuable context gets buried in individual chats.
            Decisions are forgotten. Ideas get repeated.
          </p>
          <p className="mt-5 text-sm leading-7 text-mute">
            And every new conversation means explaining things all over again.
            Your team already knows the context. Your AI should too.
          </p>
        </div>

        <div className="space-y-4">
          {problems.map(({ tag, icon: Icon, rose, channel, q, a }) => (
            <div key={tag} className="rounded-xl bg-wash-2 p-3.5">
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-medium ${rose ? "bg-rose text-rose-ink" : "bg-line text-mute"}`}
                >
                  <Icon className="size-3" />
                  {tag}
                </span>
                <span className="text-[10px] text-mute">
                  Channel: {channel}
                </span>
              </div>
              <p className="mt-3 text-[13px] font-medium">{q}</p>
              <p className="mt-3 rounded-lg bg-white px-3.5 py-3 text-[11px] leading-5 text-accent/80">
                <b className="font-semibold text-ink">Generic LLM:</b> {a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
