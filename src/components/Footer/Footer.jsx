import { Link } from "react-router-dom";
import { Mail, ExternalLink } from "lucide-react";
import { DotPattern } from "@/components/ui/dot-pattern";
import { cn } from "@/lib/utils";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 bg-white/90 dark:border-slate-800/80 dark:bg-[#070b14]/95 backdrop-blur-xl mt-auto z-10 pb-28 sm:pb-24">
      <DotPattern
        className={cn(
          "opacity-25 dark:opacity-20 [mask-image:radial-gradient(500px_circle_at_center,white,transparent)]"
        )}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/image.png"
                alt="IoT Labs"
                className="h-9 w-9 flex-shrink-0 rounded-full ring-1 ring-slate-200/80 dark:ring-slate-700/80 bg-white dark:bg-slate-900"
              />
              <div>
                <p className="text-base font-bold text-slate-900 dark:text-slate-50 font-display">
                  InventoryPro
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  IoT Labs • KIIT Bhubaneswar
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Accountable hardware checkout, roll-number verification, and
              coordinator approvals for student builders.
            </p>
          </div>

          {/* Workspace Links */}
          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Workspace
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <li>
                <Link to="/inventory" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  Component Inventory
                </Link>
              </li>
              <li>
                <Link to="/borrow" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  My Borrows
                </Link>
              </li>
              <li>
                <Link to="/teams" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  Lab Teams
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Connect
            </p>
            <div className="flex flex-col gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <a
                href="mailto:iot.lab@kiit.ac.in"
                className="inline-flex items-center gap-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                <Mail className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                <span>iot.lab@kiit.ac.in</span>
              </a>
              <a
                href="https://www.linkedin.com/search/results/all/?fetchDeterministicClustersOnly=true&heroEntityKey=urn%3Ali%3Aorganization%3A14611540&keywords=iot%20lab%2C%20kiit&origin=RICH_QUERY_SUGGESTION&position=0"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
              >
                <ExternalLink className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                <span>IoT Lab, KIIT on LinkedIn</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>© {year} InventoryPro • IoT Labs, KIIT.</span>
          <span className="font-mono">Built for student builders.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
