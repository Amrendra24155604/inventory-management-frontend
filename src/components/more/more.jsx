import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";
import { SplitHeading } from "@/components/ui/split-heading";
import { TiltCard } from "@/components/ui/tilt-card";
import {
  InventoryShelfIcon,
  LabTeamsNetworkIcon,
  BorrowsReturnIcon,
} from "@/components/svg/LandingCardIcons";

const workspaceLinks = [
  {
    title: "Component Inventory",
    desc: "Browse available sensors, microcontrollers, and lab tools, and submit a borrow request.",
    to: "/inventory",
    cta: "Open inventory",
    icon: InventoryShelfIcon,
    featured: true,
  },
  {
    title: "Lab Teams & Members",
    desc: "Explore IoT Labs domain teams and view verified KIIT roll-number member profiles.",
    to: "/teams",
    cta: "Explore teams",
    icon: LabTeamsNetworkIcon,
    featured: false,
  },
  {
    title: "My Borrows & Returns",
    desc: "Check approval status on your active requests and submit components back to the lab.",
    to: "/borrow",
    cta: "View borrows",
    icon: BorrowsReturnIcon,
    featured: false,
  },
];

function More() {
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
              <TiltCard className="h-full">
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
                      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/10 via-white to-lime-400/15 dark:from-indigo-500/20 dark:via-[#0b101b] dark:to-[#a3e635]/15 border border-indigo-900/15 dark:border-slate-700/80 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-[#a3e635]/60">
                        <Icon className="w-6 h-6" />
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
              </TiltCard>
            </BlurFade>
          );
        })}
      </div>
    </div>
  );
}

export default More;
