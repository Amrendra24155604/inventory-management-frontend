import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, DUR, STAGGER, EASE } from "../../lib/gsap";
import { MagicCard } from "@/components/ui/magic-card";
import {
  ClarityGridIcon,
  FrictionlessFlowIcon,
  KiitIotLabIcon,
} from "@/components/svg/LandingCardIcons";

const labPrinciples = [
  {
    icon: ClarityGridIcon,
    title: "Turn clutter into clarity",
    body: "InventoryPro replaces cardboard-box guesswork and scattered sheets with a searchable catalog built specifically for student hardware labs.",
  },
  {
    icon: FrictionlessFlowIcon,
    title: "Accountability without friction",
    body: "Borrowing a sensor takes seconds, while roll-number profiles and team records ensure coordinators always know where gear lives.",
  },
  {
    icon: KiitIotLabIcon,
    title: "Built at IoT Labs, KIIT",
    body: "Designed alongside real student builders, domain leads, and fest crews for how campus prototyping actually happens.",
  },
];

function About() {
  const rootRef = useRef(null);
  const manifestoRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (manifestoRef.current) {
          SplitText.create(manifestoRef.current, {
            type: "words",
            autoSplit: true,
            onSplit(self) {
              gsap.fromTo(
                self.words,
                { opacity: 0.25 },
                {
                  opacity: 1,
                  stagger: 0.05,
                  ease: "none",
                  scrollTrigger: {
                    trigger: manifestoRef.current,
                    start: "top 82%",
                    end: "bottom 45%",
                    scrub: true,
                  },
                }
              );
            },
          });
        }

        ScrollTrigger.batch(".about-card", {
          start: "top 85%",
          once: true,
          onEnter: (batch) =>
            gsap.from(batch, {
              y: 26,
              opacity: 0,
              duration: DUR.base,
              stagger: STAGGER.base,
              ease: EASE.out,
            }),
        });
      });
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="w-full space-y-12">
      <div className="max-w-4xl">
        <h2 className="type-section font-bold text-slate-900 dark:text-white font-display">
          The operating layer for IoT Labs.
        </h2>
        <p
          ref={manifestoRef}
          className="mt-5 text-xl sm:text-2xl font-medium text-slate-800 dark:text-slate-100 leading-snug max-w-3xl"
        >
          From first-year breadboard experiments to final-year capstones,
          shared hardware only scales when every component is discoverable,
          approved, and returned on time.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {labPrinciples.map((item) => {
          const PrincipleIcon = item.icon;
          return (
            <MagicCard
              key={item.title}
              className="group about-card rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0e17]/95 p-6 shadow-sm"
              gradientSize={220}
              gradientColor="#a3e635"
              gradientOpacity={0.14}
              gradientFrom="#312e81"
              gradientTo="#a3e635"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 via-white to-lime-400/15 dark:from-indigo-500/20 dark:via-[#0b101b] dark:to-[#a3e635]/15 border border-indigo-900/15 dark:border-slate-700/80 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-[#a3e635]/60">
                <PrincipleIcon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </MagicCard>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2.5">
        {[
          "Roll-number profiles",
          "Role-based approvals",
          "Partial & full returns",
          "Overdue tracking",
        ].map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-3.5 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-300"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

export default About;
