import { lazy, Suspense, useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "../../lib/gsap";
import Home from "../Home/Home.jsx";
import WorkflowShowcase from "./WorkflowShowcase.jsx";
import DomainMarquee from "./DomainMarquee.jsx";
import About from "../About/About.jsx";
import Contact from "../Contact/Contact.jsx";
import More from "../more/more.jsx";

const HardwareLab3D = lazy(() => import("./HardwareLab3D.jsx"));

function LandingPage() {
  const lenis = useLenis();
  const mainRef = useRef(null);
  const progressBarRef = useRef(null);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const el = document.getElementById(hash);
    if (!el) return;

    const timer = setTimeout(() => {
      if (lenis) {
        lenis.scrollTo(el, { offset: -72, duration: 1.0 });
      } else {
        el.scrollIntoView({ behavior: "auto", block: "start" });
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [lenis]);

  useGSAP(
    () => {
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: mainRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray(".landing-chapter").forEach((section) => {
          gsap.fromTo(
            section,
            { y: 22, opacity: 0.7 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "expo.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: section,
                start: "top 88%",
                once: true,
              },
            }
          );
        });
      });
    },
    { scope: mainRef }
  );

  return (
    <main
      ref={mainRef}
      className="min-h-screen w-full bg-transparent text-slate-900 dark:text-slate-100 relative overflow-x-clip"
    >
      {/* Top Scroll Progress */}
      <div
        ref={progressBarRef}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#a3e635] z-50 origin-left pointer-events-none"
        aria-hidden="true"
      />

      {/* Hero */}
      <section
        id="home"
        className="min-h-[88svh] flex items-center pt-16 pb-20 sm:py-24 px-4 sm:px-6 lg:px-8"
      >
        <div className="w-full max-w-6xl mx-auto">
          <Home />
        </div>
      </section>

      {/* Pinned / Sticky-Split Lab Lifecycle Chapter (30% Deep Cobalt / Near-Black dark band on desktop) */}
      <section
        id="workflow"
        className="landing-chapter py-20 sm:py-24 px-4 sm:px-6 lg:px-8 lg:border-y lg:border-indigo-950/10 lg:dark:border-slate-800/80 lg:bg-indigo-950/[0.03] lg:dark:bg-[#090d16]/90"
      >
        <div className="w-full max-w-6xl mx-auto">
          <WorkflowShowcase />
        </div>
      </section>

      {/* Interactive 3D Hardware Lab Showcase */}
      <section id="hardware-3d" className="landing-chapter py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <Suspense fallback={null}>
            <HardwareLab3D />
          </Suspense>
        </div>
      </section>

      {/* Domains & Hardware Marquee */}
      <section className="landing-chapter py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <DomainMarquee />
        </div>
      </section>

      {/* About & Lab Manifesto */}
      <section id="about" className="landing-chapter py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <About />
        </div>
      </section>

      {/* Contact (30% Deep Cobalt / Near-Black dark band on desktop) */}
      <section
        id="contact"
        className="landing-chapter py-20 sm:py-24 px-4 sm:px-6 lg:px-8 lg:border-y lg:border-indigo-950/10 lg:dark:border-slate-800/80 lg:bg-indigo-950/[0.03] lg:dark:bg-[#090d16]/90"
      >
        <div className="w-full max-w-6xl mx-auto">
          <Contact />
        </div>
      </section>

      {/* Workspace Quick Entry (pb-32 clears the bottom FloatingDock) */}
      <section id="more" className="landing-chapter py-20 sm:py-24 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <More />
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
