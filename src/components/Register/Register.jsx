import { lazy, Suspense, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { AlertCircle, ArrowLeft, UserCheck, MailOpen, Users } from "lucide-react";
import { toast } from "sonner";
import { auth, provider } from "../../../firebase.js";
import { signInWithPopup } from "firebase/auth";
import { DotPattern } from "@/components/ui/dot-pattern";
import { BorderBeam } from "@/components/ui/border-beam";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { BlurFade } from "@/components/ui/blur-fade";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/brand-logo";

const AuthShowcase3D = lazy(() => import("@/components/ui/auth-showcase-3d"));

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessages, setErrorMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_PORT = (import.meta.env.VITE_API_PORT || "http://localhost:8000").trim();

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    setErrorMessages([]);
    setLoading(true);

    try {
      const response = await fetch(`${API_PORT}/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: name, email, password }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Registration successful! Please check your email to verify your account.");
        navigate("/verify-email");
      } else {
        const messages = Array.isArray(result.errors)
          ? result.errors
          : [result.message || "Registration failed"];
        setErrorMessages(messages);
      }
    } catch (error) {
      console.error("Registration error:", error);
      setErrorMessages(["Registration failed. Please try again."]);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessages([]);
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const response = await fetch(`${API_PORT}/api/v1/auth/google-register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: user.email,
          username: user.displayName
            ? user.displayName.toLowerCase().replace(/\s+/g, "")
            : user.email.split("@")[0],
          googleId: user.uid,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const payload = data.data || data;
        const token = payload.accessToken;
        const refresh = payload.refreshToken;
        const regUser = payload.user;
        if (token) localStorage.setItem("accessToken", token);
        if (refresh) localStorage.setItem("refreshToken", refresh);
        if (regUser) localStorage.setItem("cachedUser", JSON.stringify(regUser));
        localStorage.setItem("loginExpiry", Date.now() + 90 * 24 * 60 * 60 * 1000);
        localStorage.setItem("justRegistered", "true");
        window.location.href = "/";
      } else {
        const messages = Array.isArray(data.errors)
          ? data.errors
          : [data.message || "Google registration failed"];
        setErrorMessages(messages);
      }
    } catch (error) {
      console.error("Google registration error:", error);
      setErrorMessages([error.message || "Google registration failed. Please try again."]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex items-center justify-center">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
        {/* Left: Onboarding Identity Panel */}
        <BlurFade
          delay={0.05}
          className="hidden lg:flex lg:col-span-5 relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-slate-950 dark:bg-[#090d16] text-white p-6 xl:p-7 flex-col justify-between shadow-xl"
        >
          <DotPattern
            className={cn(
              "opacity-25 [mask-image:radial-gradient(360px_circle_at_center,white,transparent)]"
            )}
          />
          <BorderBeam
            size={150}
            duration={10}
            colorFrom="#312e81"
            colorTo="#a3e635"
          />

          <div className="relative z-10 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <span>Back to overview</span>
            </Link>

            <div className="flex items-center gap-3">
              <BrandLogo
                alt="IoT Labs logo"
                className="w-9 h-9 ring-1 ring-white/20 bg-white/10"
              />
              <div>
                <p className="text-base font-bold font-display leading-tight">InventoryPro</p>
                <p className="text-xs text-slate-400">IoT Labs • KIIT</p>
              </div>
            </div>

            <h2 className="text-xl xl:text-2xl font-bold tracking-tight font-display leading-snug">
              Join the IoT Labs hardware workspace.
            </h2>

            <Suspense fallback={<div className="h-[210px]" />}>
              <AuthShowcase3D variant="register" />
            </Suspense>
          </div>

          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/[0.04] divide-y divide-white/10 mt-3">
            {[
              {
                icon: MailOpen,
                text: "Verify your institute email to activate borrowing access",
              },
              {
                icon: UserCheck,
                text: "Bind your KIIT roll number and domain in your profile",
              },
              {
                icon: Users,
                text: "Collaborate across 11 student engineering & creative teams",
              },
            ].map((item) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={item.text}
                  className="flex items-center gap-2.5 px-3 py-2 text-[11px] text-slate-200"
                >
                  <ItemIcon className="w-3.5 h-3.5 text-[#a3e635] flex-shrink-0" aria-hidden="true" />
                  <span className="leading-snug">{item.text}</span>
                </div>
              );
            })}
          </div>
        </BlurFade>

        {/* Right: Registration Form */}
        <BlurFade delay={0.1} className="lg:col-span-7 flex items-center">
          <div className="relative w-full overflow-hidden rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/5 px-6 py-5 sm:px-8 sm:py-7 backdrop-blur-md">
            <div className="flex items-center justify-between mb-6 lg:hidden">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-[#a3e635]"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                <span>Home</span>
              </Link>
              <BrandLogo
                alt="IoT Labs"
                className="w-8 h-8 ring-1 ring-slate-200 dark:ring-slate-700"
              />
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-display">
              Create your account
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Request components, track active borrows, and keep lab gear organized.
            </p>

            <form className="mt-5 space-y-3.5" onSubmit={handleRegister}>
              <div className="space-y-1.5">
                <label
                  htmlFor="register-name"
                  className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                >
                  Full name
                </label>
                <input
                  id="register-name"
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="register-email"
                  className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                >
                  Institute email
                </label>
                <input
                  id="register-email"
                  type="email"
                  placeholder="you@kiit.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="register-password"
                  className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                />
              </div>

              {errorMessages.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/50 p-3 space-y-1"
                >
                  {errorMessages.map((msg, idx) => (
                    <p
                      key={idx}
                      className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300"
                    >
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>{msg}</span>
                    </p>
                  ))}
                </div>
              )}

              <ShimmerButton
                type="submit"
                disabled={loading}
                background="#a3e635"
                shimmerColor="#f7fee7"
                className="w-full text-sm font-bold text-slate-950 disabled:opacity-60 disabled:cursor-wait"
              >
                {loading ? "Creating account..." : "Create account"}
              </ShimmerButton>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200 dark:border-slate-700" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white dark:bg-slate-900 px-2.5 text-[11px] font-mono uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                    or sign up with
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className={`w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/60 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  loading
                    ? "opacity-60 cursor-wait"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <FcGoogle size={18} aria-hidden="true" />
                <span>Sign up with Google</span>
              </button>
            </form>

            <p className="mt-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
              >
                Log in
              </Link>
            </p>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}

export default Register;
