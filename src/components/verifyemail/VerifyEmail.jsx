import { Link } from "react-router-dom";
import { MailOpen, ArrowRight } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";

export default function VerifyEmail() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <BlurFade delay={0.05} className="w-full max-w-md">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl p-8 text-center shadow-xl">
          <BorderBeam
            size={120}
            duration={8}
            colorFrom="#312e81"
            colorTo="#a3e635"
          />

          <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-indigo-950/10 dark:bg-indigo-500/15 border border-indigo-900/15 dark:border-indigo-400/20 text-indigo-900 dark:text-[#a3e635] flex items-center justify-center">
            <MailOpen className="w-6 h-6" strokeWidth={1.85} aria-hidden="true" />
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
            Verify your email
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            We&apos;ve sent a verification link to your inbox. Click the link in
            that email to activate your IoT Labs account.
          </p>

          <div className="mt-7">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#a3e635] px-6 py-2.5 text-sm font-bold text-slate-950 hover:bg-[#bef264] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span>Go to login</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </BlurFade>
    </div>
  );
}
