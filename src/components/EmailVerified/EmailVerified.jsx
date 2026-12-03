import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";

export default function EmailVerified() {
  const API_PORT = import.meta.env.VITE_API_PORT;
  const { verificationToken } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function verify() {
      try {
        const response = await fetch(
          `${API_PORT}/api/v1/auth/verify-email/${verificationToken}`,
          { method: "GET", credentials: "include" }
        );

        if (response.redirected) {
          window.location.href = response.url;
        } else if (response.ok) {
          navigate("/login");
        } else {
          navigate("/register");
        }
      } catch (error) {
        console.error("Email verification failed:", error);
        navigate("/register");
      }
    }

    if (verificationToken) verify();
    else navigate("/register");
  }, [verificationToken, navigate, API_PORT]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <BlurFade delay={0.05} className="w-full max-w-md">
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl p-8 text-center shadow-xl">
          <BorderBeam
            size={120}
            duration={6}
            colorFrom="#312e81"
            colorTo="#a3e635"
          />

          <div className="mx-auto mb-5 w-10 h-10 border-2 border-[#84cc16] dark:border-[#a3e635] border-t-transparent rounded-full animate-spin" />

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
            Verifying your account...
          </h1>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
            Please wait while we confirm your verification token.
          </p>
        </div>
      </BlurFade>
    </div>
  );
}
