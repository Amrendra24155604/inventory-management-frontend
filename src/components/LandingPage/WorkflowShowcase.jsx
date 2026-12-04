import { useRef, useState } from "react";
import { Boxes, ClipboardCheck, BadgeCheck } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "../../lib/gsap";
import { AnimatedList } from "@/components/ui/animated-list";
import { BorderBeam } from "@/components/ui/border-beam";
import { SplitHeading } from "@/components/ui/split-heading";

const WORKFLOW_STEPS = [
  {
    id: "01",
    title: "Browse stock and build a request",
    body: "Members check real-time component availability in Inventory, select quantities needed for their prototype or fest build, and attach a clear project purpose and return date.",
    icon: Boxes,
    panelTitle: "Inventory Request Cart",
    panelSubtitle: "/inventory",
    rows: [
      { label: "Item", value: "ESP32 DevKit V1 (30-pin)" },
      { label: "Requested Qty", value: "2 units" },
      { label: "Purpose", value: "Autonomous Rover Telemetry" },
    ],
    badge: "Submitted to Queue",
    badgeTone: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  },
  {
    id: "02",
    title: "Tied to verified KIIT roll numbers",
    body: "Every account completes email verification and binds to a KIIT roll number and domain team (IoT, ML, Web, Robotics, and more). No anonymous spreadsheets or mystery checkouts.",
    icon: BadgeCheck,
    panelTitle: "Member Accountability Record",
    panelSubtitle: "/profile/:rollNumber",
    rows: [
      { label: "Identity", value: "Verified KIIT Member" },
      { label: "Domain Team", value: "IoT & Embedded Systems" },
      { label: "Audit Trail", value: "Linked to active borrow ID" },
    ],
    badge: "Identity Verified",
    badgeTone: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
  },
  {
    id: "03",
    title: "Coordinator approval and clean returns",
    body: "Lab admins review pending requests, approve or hold checkouts, and verify partial or full returns. Stock counts update automatically so nothing goes missing between builds.",
    icon: ClipboardCheck,
    panelTitle: "Admin Borrow Approvals",
    panelSubtitle: "/borrow-approval",
    rows: [
      { label: "Action", value: "Approve Borrow / Verify Return" },
      { label: "Overdue Check", value: "Automatic expiry flagging" },
      { label: "Stock Sync", value: "Available count restored" },
    ],
    badge: "Zero Lost Parts",
    badgeTone: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  },
];

function WorkflowShowcase() {
  const containerRef = useRef(null);
  const progressRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const stepEls = gsap.utils.toArray(".workflow-step-trigger");

          stepEls.forEach((el, idx) => {
            ScrollTrigger.create({
              trigger: el,
              start: "top center",
              end: "bottom center",
              onEnter: () => setActiveIndex(idx),
              onEnterBack: () => setActiveIndex(idx),
            });
          });

          if (progressRef.current) {
            gsap.fromTo(
              progressRef.current,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: containerRef.current,
                  start: "top 25%",
                  end: "bottom 75%",
                  scrub: true,
                },
              }
            );
          }
        }
      );
    },
    { scope: containerRef }
  );

  const activeStep = WORKFLOW_STEPS[activeIndex] || WORKFLOW_STEPS[0];
  const ActiveIcon = activeStep.icon;

  return (
    <div ref={containerRef} className="w-full">
      <div className="mb-10 lg:mb-14 max-w-2xl">
        <SplitHeading
          variant="underline"
          highlightWord="request to return."
          className="type-section font-bold text-slate-900 dark:text-white font-display"
        >
          Built around accountability from request to return.
        </SplitHeading>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Three connected stages keep shared hardware moving between student
          teams without losing track of a single sensor.
        </p>
      </div>

      {/* Desktop: Sticky-split scrollytelling (zero CLS) */}
      <div className="hidden lg:grid lg:grid-cols-12 lg:gap-12 items-start">
        <div className="lg:col-span-6 relative pl-6">
          <div
            className="absolute left-0 top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              ref={progressRef}
              className="w-full h-full bg-[#84cc16] dark:bg-[#a3e635] origin-top"
            />
          </div>

          <div className="space-y-32 py-8">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={step.id}
                  className={`workflow-step-trigger transition-opacity duration-300 ${isActive ? "opacity-100" : "opacity-40"
                    }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono font-bold text-indigo-700 dark:text-[#a3e635] tabular-nums">
                      {step.id}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 sticky top-28">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-[#0a0e17]/95 backdrop-blur-xl p-7 shadow-xl shadow-slate-900/5 transition-all duration-300">
            <BorderBeam
              size={140}
              duration={9}
              colorFrom="#312e81"
              colorTo="#a3e635"
            />

            <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <ActiveIcon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white font-display">
                    {activeStep.panelTitle}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {activeStep.panelSubtitle}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${activeStep.badgeTone}`}
              >
                {activeStep.badge}
              </span>
            </div>

            <AnimatedList
              key={activeStep.id}
              delay={350}
              className="mt-6 gap-3"
            >
              {activeStep.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800 px-4 py-3"
                >
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {row.label}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 text-right">
                    {row.value}
                  </span>
                </div>
              ))}
            </AnimatedList>

            <div className="mt-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/70 dark:border-slate-800">
              <span>Stage {activeStep.id} of 03</span>
              <div className="flex gap-1.5">
                {WORKFLOW_STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    aria-label={`View stage ${s.id}`}
                    className={`h-1.5 rounded-full transition-all ${i === activeIndex
                      ? "w-6 bg-[#84cc16] dark:bg-[#a3e635]"
                      : "w-2 bg-slate-300 dark:bg-slate-700"
                      }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet: Clean stacked cards */}
      <div className="grid gap-5 lg:hidden">
        {WORKFLOW_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article
              key={step.id}
              className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400">
                    {step.id}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${step.badgeTone}`}
                >
                  {step.badge}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.body}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default WorkflowShowcase;
