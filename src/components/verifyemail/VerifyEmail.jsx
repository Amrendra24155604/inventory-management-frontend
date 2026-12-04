import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";
import { EmailVerifyIllustration } from "@/components/svg/ProductIllustrations";

export default function VerifyEmail() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <BlurFade delay={0.05} className="w-full max-w-md">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#0b101b]/95 backdrop-blur-xl p-7 sm:p-8 text-center shadow-xl">
          <BorderBeam
            size={120}
            duration={8}
            colorFrom="#312e81"
            colorTo="#a3e635"
          />

          <div className="flex justify-center mb-4">
            <EmailVerifyIllustration verified={false} className="w-36 h-28" />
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
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 dark:bg-[#a3e635] px-6 py-2.5 text-sm font-bold text-white dark:text-slate-950 hover:opacity-90 active:scale-[0.98] transition-all"
            >
              <span>Go to login</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </BlurFade>
    </div>
  );
}
