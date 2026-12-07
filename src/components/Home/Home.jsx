import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "motion/react";
import {
  ArrowRight,
  Boxes,
  BadgeCheck,
  GraduationCap,
  UserCheck,
} from "lucide-react";
import { gsap, useGSAP, DUR, STAGGER, EASE } from "../../lib/gsap";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { BorderBeam } from "@/components/ui/border-beam";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { BlurFade } from "@/components/ui/blur-fade";
import { DotPattern } from "@/components/ui/dot-pattern";
import { BrandLogo } from "@/components/ui/brand-logo";
import { SplitHeading } from "@/components/ui/split-heading";
import { TiltCard } from "@/components/ui/tilt-card";
import {
  LiveStockIcon,
  RollAccountabilityIcon,
  CoordinatorSignOffIcon,
} from "@/components/svg/LandingCardIcons";
import { cn } from "@/lib/utils";

const HeroHardwareCanvas = lazy(() => import("./HeroHardwareCanvas.jsx"));

const heroCapabilities = [
  {
    icon: LiveStockIcon,
    title: "Live lab stock",
    desc: "See what IoT Labs has on the shelf before you start prototyping.",
  },
  {
    icon: RollAccountabilityIcon,
    title: "Roll-number accountability",
    desc: "Every checkout is tied to a verified KIIT student profile and team.",
  },
  {
    icon: CoordinatorSignOffIcon,
    title: "Coordinator sign-off",
    desc: "Structured borrow approvals and return checks keep zero parts lost.",
  },
];

const FLOW_STAGES = [
  {
    id: 0,
    tag: "01 REQUEST",
    text: "Member selects components & project purpose",
    endpoint: "POST /api/v1/auth/borrow",
  },
  {
    id: 1,
    tag: "02 IDENTITY",
    text: "Bound to verified KIIT roll number & team",
    endpoint: "GET /api/v1/auth/profile/:roll",
  },
  {
    id: 2,
    tag: "03 APPROVAL",
    text: "Coordinator reviews & approves checkout",
    endpoint: "PATCH /borrow/:id/approve",
  },
  {
    id: 3,
    tag: "04 STOCK SYNC",
    text: "Lab inventory decrements & tracks return",
    endpoint: "PATCH /:id/return/approve",
  },
];

function Home() {
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const beamContainerRef = useRef(null);
  const memberRef = useRef(null);
  const rollRef = useRef(null);
  const hubRef = useRef(null);
  const adminRef = useRef(null);
  const stockRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const [heroHovered, setHeroHovered] = useState(false);
  const [mount3D, setMount3D] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const enable3D = () => {
      if (!cancelled) setMount3D(true);
    };
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const id = window.requestIdleCallback(enable3D, { timeout: 750 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(enable3D, 650);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % FLOW_STAGES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: EASE.out } });

        tl.fromTo(
          ".hero-stagger",
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            clearProps: "transform,opacity",
          },
          0
        );

        tl.fromTo(
          ".hero-panel",
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            clearProps: "transform,opacity",
          },
          0.06
        );
      });

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(".hero-3d-layer", {
          yPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    },
    { scope: rootRef }
  );

  const currentStage = FLOW_STAGES[activeStage] || FLOW_STAGES[0];
  const stageTag = currentStage.tag2 || currentStage.tag;

  return (
    <div ref={rootRef} className="space-y-12 sm:space-y-16 lg:space-y-20">
      {/* Row 1: Editorial Hero Copy + Unobstructed 3D GLSL Telemetry Core */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Editorial Hero Copy */}
        <div className="lg:col-span-6 space-y-6">
          <SplitHeading
            as="h1"
            variant="kinetic"
            highlightWord="lab component."
            immediate
            className="type-hero font-bold text-slate-900 dark:text-white font-display"
          >
            Track, borrow, and return every lab component.
          </SplitHeading>

          <p className="hero-stagger text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            InventoryPro is the hardware checkout system for IoT Labs at KIIT.
            Discover available gear, submit roll-number-linked requests, and
            keep shared society equipment accounted for from pickup to return.
          </p>

          <div className="hero-stagger flex flex-col sm:flex-row gap-3.5 pt-1">
            <ShimmerButton
              type="button"
              onClick={() => navigate("/inventory")}
              background="#a3e635"
              shimmerColor="#f7fee7"
              className="gap-2.5 text-sm font-bold text-slate-950 shadow-sm border-lime-500/40"
            >
              <span>Browse Inventory</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </ShimmerButton>
            <a
              href="#workflow"
              className="inline-flex items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/65 px-6 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
            >
              See how it works
            </a>
          </div>
        </div>

        {/* Right: Dedicated Unobstructed 3D GLSL Hardware Core */}
        <div
          className="hero-panel relative lg:col-span-6"
          onMouseEnter={() => setHeroHovered(true)}
          onMouseLeave={() => setHeroHovered(false)}
        >
          <div className="hero-3d-layer relative h-[340px] sm:h-[390px] lg:h-[430px] w-full flex items-center justify-center">
            {mount3D && (
              <Suspense fallback={null}>
                <HeroHardwareCanvas
                  hovered={heroHovered}
                  className="w-full h-full"
                />
              </Suspense>
            )}
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-indigo-950/15 dark:border-slate-700/80 bg-white/80 dark:bg-[#0a0e17]/85 backdrop-blur-md px-3.5 py-1 text-[11px] font-mono text-slate-700 dark:text-slate-300 shadow-xs whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
              <span>Drag to orbit · Click any part to inspect</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Interactive Checkout Flow + Capability Cards Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Interactive Live System Architecture */}
        <div className="hero-panel lg:col-span-7 flex">
          <div
            ref={beamContainerRef}
            className="relative w-full overflow-hidden rounded-3xl border border-indigo-950/15 dark:border-slate-800 bg-white/95 dark:bg-[#0a0e17]/95 backdrop-blur-sm p-4 sm:p-7 shadow-2xl shadow-indigo-950/10 flex flex-col justify-between"
          >
            <DotPattern
              className={cn(
                "opacity-35 dark:opacity-25 [mask-image:radial-gradient(360px_circle_at_center,white,transparent)]"
              )}
            />
            <BorderBeam
              size={150}
              duration={6}
              colorFrom="#312e81"
              colorTo="#a3e635"
            />

            {/* Card Header */}
            <div className="relative z-10 flex items-center justify-between pb-4 mb-5 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <BrandLogo
                  alt="IoT Labs logo"
                  className="w-8 h-8 ring-1 ring-slate-200 dark:ring-slate-700"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white font-display">
                    IoT Labs Checkout Flow
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Click any node to inspect stage
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#a3e635]/25 text-slate-900 dark:bg-[#a3e635]/20 dark:text-[#bef264] border border-[#84cc16]/40">
                <span className="w-1.5 h-1.5 rounded-full bg-[#65a30d] dark:bg-[#a3e635] animate-ping" />
                Live
              </span>
            </div>

            {/* Interactive Beam Graph */}
            <div className="relative z-10 flex flex-col justify-between gap-6 sm:gap-7 py-1">
              {/* Top row */}
              <div className="flex items-center justify-between gap-2.5 sm:gap-4">
                <FlowNode
                  nodeRef={memberRef}
                  active={activeStage === 0}
                  onClick={() => setActiveStage(0)}
                  icon={<GraduationCap className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />}
                  iconTone="bg-indigo-950/10 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-300"
                  title="Member"
                  subtitle="Request"
                />
                <FlowNode
                  nodeRef={rollRef}
                  active={activeStage === 1}
                  onClick={() => setActiveStage(1)}
                  icon={<BadgeCheck className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />}
                  iconTone="bg-indigo-950/10 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-300"
                  title="KIIT Roll #"
                  subtitle="Identity"
                />
              </div>

              {/* Center Hub with Orbital Ring */}
              <div className="flex justify-center">
                <Motion.div
                  ref={hubRef}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveStage((s) => (s + 1) % FLOW_STAGES.length)}
                  className="relative cursor-pointer flex items-center gap-3 rounded-2xl border-2 border-slate-800 dark:border-slate-700/80 bg-slate-950 dark:bg-[#0a0e17] text-white px-4 sm:px-5 py-3 shadow-xl shadow-slate-950/20"
                >
                  <Motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute -inset-2 rounded-3xl border border-dashed border-[#a3e635]/50"
                  />
                  <BrandLogo
                    alt="InventoryPro Hub"
                    className="w-7 h-7 ring-1 ring-white/30"
                  />
                  <div>
                    <p className="text-xs font-bold text-white font-display">
                      InventoryPro Ledger
                    </p>
                    <p className="text-[10px] sm:text-[11px] font-mono text-[#a3e635]">
                      {currentStage.endpoint}
                    </p>
                  </div>
                </Motion.div>
              </div>

              {/* Bottom row */}
              <div className="flex items-center justify-between gap-2.5 sm:gap-4">
                <FlowNode
                  nodeRef={adminRef}
                  active={activeStage === 2}
                  onClick={() => setActiveStage(2)}
                  icon={<UserCheck className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />}
                  iconTone="bg-indigo-950/10 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-300"
                  title="Coordinator"
                  subtitle="Approval"
                />
                <FlowNode
                  nodeRef={stockRef}
                  active={activeStage === 3}
                  onClick={() => setActiveStage(3)}
                  icon={<Boxes className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />}
                  iconTone="bg-indigo-950/10 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-300"
                  title="Lab Stock"
                  subtitle="Auto-Sync"
                />
              </div>
            </div>

            {/* Live Stage Telemetry Footer */}
            <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-200/80 dark:border-slate-800">
              <AnimatePresence mode="wait">
                <Motion.div
                  key={activeStage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-100/90 dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5"
                >
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#a3e635] text-slate-950 flex-shrink-0">
                    {stageTag}
                  </span>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                    {currentStage.text}
                  </span>
                </Motion.div>
              </AnimatePresence>
            </div>

            {/* Fast Bidirectional Beams (first 3 move together, 4th moves alone) */}
            <AnimatedBeam
              containerRef={beamContainerRef}
              fromRef={memberRef}
              toRef={hubRef}
              curvature={24}
              pathWidth={2.4}
              gradientStartColor="#6366f1"
              gradientStopColor="#38bdf8"
              duration={1.4}
              repeatDelay={1.8}
              delay={0}
            />
            <AnimatedBeam
              containerRef={beamContainerRef}
              fromRef={rollRef}
              toRef={hubRef}
              curvature={-24}
              reverse
              pathWidth={2.4}
              gradientStartColor="#38bdf8"
              gradientStopColor="#a3e635"
              duration={1.4}
              repeatDelay={1.8}
              delay={0}
            />
            <AnimatedBeam
              containerRef={beamContainerRef}
              fromRef={hubRef}
              toRef={adminRef}
              curvature={24}
              pathWidth={2.4}
              gradientStartColor="#6366f1"
              gradientStopColor="#38bdf8"
              duration={1.4}
              repeatDelay={1.8}
              delay={0}
            />
            <AnimatedBeam
              containerRef={beamContainerRef}
              fromRef={hubRef}
              toRef={stockRef}
              curvature={-24}
              reverse
              pathWidth={2.4}
              gradientStartColor="#38bdf8"
              gradientStopColor="#a3e635"
              duration={1.4}
              repeatDelay={1.8}
              delay={1.6}
            />
          </div>
        </div>

        {/* Right: Capability Cards stacked to match Checkout Flow height */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          {heroCapabilities.map((item, idx) => {
            const CapIcon = item.icon;
            return (
              <BlurFade key={item.title} delay={0.1 + idx * 0.08} inView>
                <TiltCard className="h-full">
                  <div className="group h-full rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-white/95 dark:bg-[#0a0e17]/95 p-5 shadow-xs hover:border-indigo-500/40 transition-colors flex items-start gap-4">
                    <div className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 via-white to-lime-400/15 dark:from-indigo-500/20 dark:via-[#0b101b] dark:to-[#a3e635]/15 border border-indigo-900/15 dark:border-slate-700/80 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-[#a3e635]/60">
                      <CapIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </TiltCard>
              </BlurFade>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FlowNode({ nodeRef, active, onClick, icon, iconTone, title, subtitle }) {
  return (
    <Motion.button
      ref={nodeRef}
      type="button"
      onClick={onClick}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      className={cn(
        "relative flex items-center gap-2 sm:gap-2.5 rounded-2xl border px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-left transition-all min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
        active
          ? "border-[#84cc16] bg-[#a3e635]/15 dark:bg-[#a3e635]/15 shadow-md shadow-lime-400/15 ring-2 ring-[#a3e635]/60"
          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-xs hover:border-indigo-400/60"
      )}
    >
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
          active ? "bg-[#a3e635] text-slate-950" : iconTone
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
          {title}
        </p>
        <p className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
          {subtitle}
        </p>
      </div>
    </Motion.button>
  );
}

export default Home;
