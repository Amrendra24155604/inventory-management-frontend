import { useRef, useState } from "react";
import emailjs from "emailjs-com";
import { toast } from "sonner";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Meteors } from "@/components/ui/meteors";
import { BorderBeam } from "@/components/ui/border-beam";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { BlurFade } from "@/components/ui/blur-fade";
import { SplitHeading } from "@/components/ui/split-heading";
import { cn } from "@/lib/utils";

function Contact() {
  const formRef = useRef(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const sendEmail = (e) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);

    emailjs
      .sendForm(
        "service_nabix63",
        "template_5ta0i7k",
        formRef.current,
        "MYjA4I_zQtRwXLWhQ"
      )
      .then(
        () => {
          const msg = "Message sent. Lab coordinators will get back to you soon.";
          setStatus({ type: "success", text: msg });
          toast.success(msg);
          formRef.current?.reset();
        },
        () => {
          const msg = "Failed to send message. Please email iot.lab@kiit.ac.in.";
          setStatus({ type: "error", text: msg });
          toast.error(msg);
        }
      )
      .finally(() => setSending(false));
  };

  return (
    <div className="w-full relative overflow-hidden rounded-3xl p-1">
      <DotPattern
        className={cn(
          "opacity-40 dark:opacity-30 [mask-image:radial-gradient(520px_circle_at_center,white,transparent)]"
        )}
      />
      <div className="hidden dark:block pointer-events-none">
        <Meteors number={10} />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Lab Contact Details */}
        <BlurFade delay={0.05} inView className="lg:col-span-5 space-y-5">
          <SplitHeading
            variant="decode"
            highlightWord="lab network."
            className="type-section font-bold text-slate-900 dark:text-white font-display"
          >
            Plug into the lab network.
          </SplitHeading>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Questions about borrowing components, joining a domain team, or
            coordinating hardware for a campus event? Drop a note—the
            coordinators read every message.
          </p>

          <dl className="space-y-3 pt-2 text-sm">
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 backdrop-blur-sm p-4">
              <dt className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Lab Location
              </dt>
              <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                IOT LABS, KIIT, Bhubaneswar, Odisha
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 backdrop-blur-sm p-4">
              <dt className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Coordinator Email
              </dt>
              <dd className="mt-1 font-semibold text-sky-600 dark:text-sky-400">
                <a
                  href="mailto:iot.lab@kiit.ac.in"
                  className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  iot.lab@kiit.ac.in
                </a>
              </dd>
            </div>
          </dl>
        </BlurFade>

        {/* Right: EmailJS Form */}
        <BlurFade delay={0.14} inView className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-[#0a0e17]/95 backdrop-blur-xl p-6 sm:p-8 shadow-lg shadow-slate-900/5">
            <BorderBeam
              size={130}
              duration={10}
              colorFrom="#312e81"
              colorTo="#a3e635"
            />

            <form ref={formRef} onSubmit={sendEmail} className="space-y-5 text-sm">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="user_name"
                    required
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="user_email"
                    required
                    placeholder="you@kiit.ac.in"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  required
                  placeholder="Share what you're building, or how we can help..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none transition-colors"
                />
              </div>

              {status && (
                <div
                  role="status"
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border ${
                    status.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200"
                      : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200"
                  }`}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <ShimmerButton
                type="submit"
                disabled={sending}
                background="#a3e635"
                shimmerColor="#f7fee7"
                className="gap-2 text-sm font-bold text-slate-950 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                <span>{sending ? "Sending..." : "Send message"}</span>
              </ShimmerButton>
            </form>
          </div>
        </BlurFade>
      </div>
    </div>
  );
}

export default Contact;
