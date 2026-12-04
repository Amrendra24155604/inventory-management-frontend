import { Marquee } from "@/components/ui/marquee";
import { BlurFade } from "@/components/ui/blur-fade";
import { SplitHeading } from "@/components/ui/split-heading";

const LAB_DOMAINS = [
  "IOT & Embedded",
  "Machine Learning",
  "Web Development",
  "App Development",
  "Android / Spring Boot",
  "Competitive Programming",
  "Administration",
  "Graphic Design / UIUX",
  "Content Writing",
  "Marketing & Management",
  "Video Editing / Photography",
];

const HARDWARE_CATEGORIES = [
  "Microcontrollers & SBCs",
  "Environmental Sensors",
  "Motor Drivers & Actuators",
  "RF & Wireless Modules",
  "Power & LiPo Packs",
  "Oscilloscopes & Multimeters",
  "Soldering & Prototyping Kits",
];

function MarqueePill({ label, mono = false }) {
  return (
    <span
      className={`inline-flex items-center px-4 py-2 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 shadow-xs hover:border-sky-500/50 hover:text-sky-600 dark:hover:text-sky-400 transition-colors ${
        mono ? "font-mono" : ""
      }`}
    >
      {label}
    </span>
  );
}

function DomainMarquee() {
  return (
    <div className="w-full space-y-6">
      <BlurFade delay={0.05} inView className="max-w-2xl">
        <SplitHeading
          variant="wave"
          highlightWord="hardware bench."
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-display"
        >
          Built for every domain team and hardware bench.
        </SplitHeading>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Shared equipment across 11 student engineering and creative domains at
          IoT Labs.
        </p>
      </BlurFade>

      <div className="relative flex flex-col gap-3 overflow-hidden py-2">
        <Marquee pauseOnHover className="[--duration:34s]">
          {LAB_DOMAINS.map((domain) => (
            <MarqueePill key={domain} label={domain} />
          ))}
        </Marquee>

        <Marquee reverse pauseOnHover className="[--duration:30s]">
          {HARDWARE_CATEGORIES.map((category) => (
            <MarqueePill key={category} label={category} mono />
          ))}
        </Marquee>

        {/* Left / right fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-slate-50 dark:from-slate-950 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-slate-50 dark:from-slate-950 to-transparent" />
      </div>
    </div>
  );
}

export default DomainMarquee;
