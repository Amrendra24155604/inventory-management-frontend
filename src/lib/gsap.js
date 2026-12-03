import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

export const EASE = {
  out: "expo.out",
  inOut: "power3.inOut",
  scrub: "none",
};

export const DUR = {
  fast: 0.28,
  base: 0.75,
  slow: 1.05,
};

export const STAGGER = {
  tight: 0.04,
  base: 0.08,
  loose: 0.12,
};

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: EASE.out, duration: DUR.base });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
