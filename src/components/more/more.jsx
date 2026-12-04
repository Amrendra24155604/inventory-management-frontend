import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, Package, Users } from "lucide-react";
import { motion as Motion, useReducedMotion } from "motion/react";
import { BorderBeam } from "@/components/ui/border-beam";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";
import { SplitHeading } from "@/components/ui/split-heading";

const workspaceLinks = [
  {
    title: "Component Inventory",
    desc: "Browse available sensors, microcontrollers, and lab tools, and submit a borrow request.",
    to: "/inventory",
    cta: "Open inventory",
    icon: Package,
    featured: true,
  },
  {
    title: "Lab Teams & Members",
    desc: "Explore IoT Labs domain teams and view verified KIIT roll-number member profiles.",
    to: "/teams",
    cta: "Explore teams",
    icon: Users,
    featured: false,
  },
  {
    title: "My Borrows & Returns",
    desc: "Check approval status on your active requests and submit components back to the lab.",
    to: "/borrow",
    cta: "View borrows",
    icon: ClipboardCheck,
    featured: false,
  },
];

function More() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full space-y-10">
      <BlurFade delay={0.05} inView className="max-w-2xl">
        <SplitHeading
          variant="underline"
          highlightWord="workspace."
          className="type-section font-bold text-slate-900 dark:text-white font-display"
        >
          Jump straight into the workspace.
        </SplitHeading>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Everything you need to discover parts, coordinate with your domain
          team, and track active hardware checkouts.
        </p>
      </BlurFade>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {workspaceLinks.map((item, idx) => {
          const Icon = item.icon;
          return (
            <BlurFade key={item.title} delay={0.08 + idx * 0.08} inView>
              <Motion.div
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                className="h-full"
              >
                <MagicCard
                  className="group relative overflow-hidden h-full rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0e17]/95 p-6 shadow-sm"
                  gradientSize={200}
                  gradientColor="#a3e635"
                  gradientOpacity={0.14}
                  gradientFrom="#312e81"
                  gradientTo="#a3e635"
                >
                  {item.featured && (
                    <BorderBeam
                      size={120}
                      duration={7}
                      colorFrom="#312e81"
                      colorTo="#a3e635"
                    />
                  )}
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200/70 dark:bg-slate-900 dark:text-[#a3e635] dark:border-slate-800 transition-transform duration-300 group-hover:scale-105">
                        <Icon className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <div className="mt-6">
                      <Link
                        to={item.to}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 dark:text-[#a3e635] hover:opacity-85 transition-opacity rounded"
                      >
                        <span>{item.cta}</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </MagicCard>
              </Motion.div>
            </BlurFade>
          );
        })}
      </div>
    </div>
  );
}

export default More;
