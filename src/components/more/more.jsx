import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";

const workspaceLinks = [
  {
    title: "Component Inventory",
    desc: "Browse available sensors, microcontrollers, and lab tools, and submit a borrow request.",
    to: "/inventory",
    cta: "Open inventory",
    featured: true,
  },
  {
    title: "Lab Teams & Members",
    desc: "Explore IoT Labs domain teams and view verified KIIT roll-number member profiles.",
    to: "/teams",
    cta: "Explore teams",
    featured: false,
  },
  {
    title: "My Borrows & Returns",
    desc: "Check approval status on your active requests and submit components back to the lab.",
    to: "/borrow",
    cta: "View borrows",
    featured: false,
  },
];

function More() {
  return (
    <div className="w-full space-y-10">
      <BlurFade delay={0.05} inView className="max-w-2xl">
        <h2 className="type-section font-bold text-slate-900 dark:text-white font-display">
          Jump straight into the workspace.
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Everything you need to discover parts, coordinate with your domain
          team, and track active hardware checkouts.
        </p>
      </BlurFade>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {workspaceLinks.map((item, idx) => (
          <BlurFade key={item.title} delay={0.08 + idx * 0.08} inView>
            <MagicCard
              className="relative overflow-hidden h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0e17]/95 p-6 shadow-sm"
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
                    className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 dark:text-[#a3e635] hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </MagicCard>
          </BlurFade>
        ))}
      </div>
    </div>
  );
}

export default More;
