import { useEffect, useRef, useState } from "react";
import { gsap, SplitText, useGSAP, EASE } from "../../lib/gsap";
import { useInView, useReducedMotion } from "motion/react";

/**
 * Varied editorial text heading animations powered by GSAP SplitText & Motion:
 * - "kinetic": 3D masked word/line rise for Hero h1
 * - "editorial": crisp masked line/word rise
 * - "wave": subtle staggered blur-slide wave across words
 * - "decode": masked reveal + hardware glyph scramble on the highlightWord
 * - "underline": masked reveal + animated SVG stroke underline under highlightWord
 */
export function SplitHeading({
  as = "h2",
  children,
  className = "",
  variant = "editorial",
  highlightWord = "",
  immediate = false,
  delay = 0,
}) {
  const Tag = as;
  const headingRef = useRef(null);
  const inView = useInView(headingRef, { once: true, margin: "-40px" });
  const prefersReducedMotion = useReducedMotion();
  const [decodedWord, setDecodedWord] = useState(highlightWord);

  useGSAP(
    () => {
      const el = headingRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const isDesktop =
          typeof window !== "undefined" && window.innerWidth >= 768;
        let hasPlayed = false;

        const split = SplitText.create(el, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            if (hasPlayed) return;
            hasPlayed = true;
            const fromVars =
              variant === "kinetic"
                ? isDesktop
                  ? {
                      yPercent: 105,
                      rotateX: -18,
                      transformPerspective: 900,
                      transformOrigin: "50% 100%",
                      opacity: 0,
                      force3D: true,
                      willChange: "transform, opacity",
                    }
                  : {
                      yPercent: 100,
                      opacity: 0,
                      force3D: true,
                      willChange: "transform, opacity",
                    }
                : variant === "wave"
                  ? {
                      yPercent: 95,
                      opacity: 0,
                      filter: isDesktop ? "blur(5px)" : "none",
                    }
                  : {
                      yPercent: 110,
                      opacity: 0,
                    };

            const toVars = {
              duration: variant === "kinetic" ? (isDesktop ? 0.9 : 0.65) : 0.7,
              stagger: variant === "kinetic" ? (isDesktop ? 0.045 : 0.03) : 0.045,
              delay,
              ease: variant === "kinetic" ? "power3.out" : EASE.out,
              force3D: true,
              clearProps: "transform,opacity,filter,willChange",
            };

            if (!immediate) {
              toVars.scrollTrigger = {
                trigger: el,
                start: "top 88%",
                once: true,
              };
            }

            return gsap.from(self.words, { ...fromVars, ...toVars });
          },
        });

        return () => split.revert();
      });
    },
    { scope: headingRef, dependencies: [immediate, delay, variant] }
  );

  // Scramble-decode effect for "decode" variant on highlightWord
  useEffect(() => {
    if (variant !== "decode" || !highlightWord || prefersReducedMotion) {
      setDecodedWord(highlightWord);
      return;
    }
    if (!inView && !immediate) return;

    const glyphs = "01x+*";
    let frame = 0;
    const timer = setInterval(() => {
      frame += 1;
      const revealed = Math.floor(frame / 2);
      setDecodedWord(
        highlightWord
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (idx < revealed) return ch;
            return glyphs[(idx + frame) % glyphs.length];
          })
          .join("")
      );
      if (revealed >= highlightWord.length) {
        clearInterval(timer);
        setDecodedWord(highlightWord);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [variant, highlightWord, inView, immediate, prefersReducedMotion]);

  const renderContent = () => {
    if (typeof children !== "string" || !highlightWord) return children;
    const idx = children.indexOf(highlightWord);
    if (idx === -1) return children;

    const before = children.slice(0, idx);
    const after = children.slice(idx + highlightWord.length);

    if (variant === "decode") {
      return (
        <>
          {before}
          <span className="inline-block whitespace-nowrap text-indigo-700 dark:text-[#a3e635]">
            {decodedWord}
          </span>
          {after}
        </>
      );
    }

    if (variant === "underline") {
      return (
        <>
          {before}
          <span className="relative inline-block text-indigo-700 dark:text-[#a3e635]">
            <span>{highlightWord}</span>
            <svg
              viewBox="0 0 120 10"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute -bottom-1 left-0 w-full h-2 overflow-visible"
            >
              <path
                d="M 2 6 Q 60 1, 118 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={prefersReducedMotion || inView || immediate ? 0 : 1}
                style={{
                  transition: prefersReducedMotion
                    ? "none"
                    : "stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.25s",
                }}
              />
            </svg>
          </span>
          {after}
        </>
      );
    }

    return (
      <>
        {before}
        <span className="text-indigo-700 dark:text-[#a3e635]">
          {highlightWord}
        </span>
        {after}
      </>
    );
  };

  return (
    <Tag ref={headingRef} className={className}>
      {renderContent()}
    </Tag>
  );
}
