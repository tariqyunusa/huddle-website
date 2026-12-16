import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Button, Em, Eyebrow } from "./ui";
import WorkspaceMock from "./WorkspaceMock";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero-in", {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hero-bg pb-24 pt-44">
      <div className="mx-auto max-w-[900px] px-6 text-center">
        <Eyebrow className="hero-in">
          AI built for teams — Shared memory architecture
        </Eyebrow>
        <h1 className="display hero-in mt-9 text-[clamp(44px,7vw,72px)] leading-[1.15]">
          Your team thinks together.
          <br />
          <Em>Now your AI can too.</Em>
        </h1>
        <p className="hero-in mx-auto mt-8 max-w-[580px] text-[17px] leading-8 text-mute">
          An AI chat built around your team's shared memory. Every conversation
          adds context, so everyone can pick up right where the team left off.
        </p>
        <div className="hero-in mt-9 flex flex-wrap justify-center gap-3">
          <Button href="#cta" icon={ArrowRight}>
            Join the waitlist
          </Button>
          <Button href="#product" variant="ghost" icon={ArrowDown}>
            Explore live workspace
          </Button>
        </div>
        <p className="hero-in mt-6 text-[10.5px] uppercase tracking-[0.1em] text-mute">
          No more starting from scratch · Instant team sync · SOC2 Type II
          certified
        </p>
      </div>

      <div className="hero-in mx-auto mt-16 max-w-[1120px] px-6">
        <WorkspaceMock />
      </div>
    </section>
  );
}
