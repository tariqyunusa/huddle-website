import { footerCols } from "@/lib/content";
import { Logo } from "./ui";
import Trees from "./Trees";

export default function Footer() {
  return (
    <footer id="about" className="bg-white pt-16">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-6 pb-16 lg:grid-cols-[1.7fr_repeat(4,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 font-serif text-[15px] text-mute">
            AI that remembers what your team is building.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-wash-2 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-mute">
            <i className="size-1.5 rounded-full bg-brand" />
            System operational
          </span>
        </div>
        {Object.entries(footerCols).map(([group, links]) => (
          <div key={group}>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.12em]">
              {group}
            </h4>
            <ul className="mt-4 space-y-3">
              {links.map((l) => (
                <li key={l}>
                  <a
                    href="#"
                    className="text-[11px] text-mute transition-colors hover:text-ink"
                  >
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <Trees ground="h-[88px]">
        <div className="mx-auto flex h-full max-w-[1120px] flex-col justify-end px-6 pb-3 text-white">
          <p className="pb-3 text-center font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80">
            The collective intelligence archive · Built for shared thought
          </p>
          <div className="flex items-center justify-between border-t border-white/20 pt-3 text-[11px]">
            <p className="font-medium">© 2026 Huddle. All rights reserved.</p>
            <p className="flex gap-5 font-semibold">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </p>
          </div>
        </div>
      </Trees>
    </footer>
  );
}
