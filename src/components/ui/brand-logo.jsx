import { cn } from "@/lib/utils";

/**
 * Renders `/image.png` cropped cleanly to its circular border.
 */
export function BrandLogo({
  alt = "IoT Labs",
  className = "w-8 h-8",
}) {
  return (
    <span
      className={cn(
        "relative inline-flex flex-shrink-0 overflow-hidden rounded-full bg-white dark:bg-slate-900",
        className
      )}
    >
      <img
        src="/image.png"
        alt={alt}
        className="w-full h-full object-cover object-center scale-[1.11]"
      />
    </span>
  );
}
