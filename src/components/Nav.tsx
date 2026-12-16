import { useEffect, useState } from "react";
import { navLinks } from "@/lib/content";
import { Button, Logo } from "./ui";

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        // ignore tiny jitters; always show near the top
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 80);
          last = y;
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-50 border-b bg-hero transition-transform duration-300 ease-out motion-reduce:transition-none ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${scrolled ? "border-line" : "border-transparent"}`}
    >
      <nav className="mx-auto flex h-16 max-w-[1120px] items-center gap-8 px-6">
        <a href="#" aria-label="Huddle home">
          <Logo />
        </a>
        <ul className="mx-auto hidden gap-7 text-xs md:flex">
          {navLinks.map((l, i) => (
            <li key={l.href}>
              <a
                href={l.href}
                className={
                  i === 0
                    ? "border-b-2 border-brand pb-1.5 font-medium text-ink"
                    : "pb-1.5 text-mute transition-colors hover:text-ink"
                }
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-4 md:ml-0">
          <a href="#" className="hidden text-xs text-mute sm:block">
            Sign in
          </a>
          <Button href="#cta" className="!px-4 !py-2.5">
            Join the waitlist
          </Button>
          <span
            className="hidden size-8 rounded-full bg-white/70 sm:block"
            aria-hidden
          />
        </div>
      </nav>
    </header>
  );
}
