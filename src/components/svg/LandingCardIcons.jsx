import { cn } from "@/lib/utils";

/** 1. Home: Live lab stock (isometric hardware bin + live pulse dot) */
export function LiveStockIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <path
        d="M16 4L27 10V22L16 28L5 22V10L16 4Z"
        className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M5 10L16 16L27 10M16 16V28"
        className="stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24.5" cy="7.5" r="3" className="fill-[#a3e635] stroke-slate-950 dark:stroke-[#070b14]" strokeWidth="1.2" />
    </svg>
  );
}

/** 2. Home: Roll-number accountability (smart ID card + verified circuit tick) */
export function RollAccountabilityIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <rect
        x="4"
        y="6"
        width="24"
        height="20"
        rx="4"
        className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.75"
      />
      <circle cx="11.5" cy="14" r="2.75" className="stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.6" />
      <path
        d="M7.5 21.5C8.3 19.6 9.8 18.8 11.5 18.8C13.2 18.8 14.7 19.6 15.5 21.5"
        className="stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M18.5 13H24M18.5 17H22.5"
        className="stroke-indigo-600/70 dark:stroke-indigo-300/70"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="25" cy="22" r="4" className="fill-[#a3e635]" />
      <path d="M23.2 22L24.5 23.3L27 20.8" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 3. Home: Coordinator sign-off (hexagonal shield + lime approval seal) */
export function CoordinatorSignOffIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <path
        d="M16 3.5L26 7.5V15.5C26 21.8 21.7 26.7 16 28.5C10.3 26.7 6 21.8 6 15.5V7.5L16 3.5Z"
        className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.8L14.8 18.6L20.5 12.6"
        stroke="#a3e635"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 4. About: Turn clutter into clarity (organized 2x2 hardware matrix) */
export function ClarityGridIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <rect x="5" y="5" width="9" height="9" rx="2.5" className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.7" />
      <rect x="18" y="5" width="9" height="9" rx="2.5" className="fill-[#a3e635]/25 stroke-[#65a30d] dark:stroke-[#a3e635]" strokeWidth="1.7" />
      <rect x="5" y="18" width="9" height="9" rx="2.5" className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.7" />
      <rect x="18" y="18" width="9" height="9" rx="2.5" className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.7" />
      <circle cx="22.5" cy="9.5" r="1.5" className="fill-[#65a30d] dark:fill-[#a3e635]" />
    </svg>
  );
}

/** 5. About: Accountability without friction (high-speed NFC bolt + circuit ring) */
export function FrictionlessFlowIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <circle
        cx="16"
        cy="16"
        r="11"
        strokeDasharray="4 3"
        className="fill-indigo-500/10 stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.6"
      />
      <path
        d="M17.5 7.5L11 17H16L14.5 24.5L21 15H16L17.5 7.5Z"
        className="fill-[#a3e635] stroke-slate-950 dark:stroke-[#a3e635]"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 6. About: Built at IoT Labs, KIIT (microcontroller die + GPIO pins) */
export function KiitIotLabIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <rect x="8.5" y="8.5" width="15" height="15" rx="3" className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.75" />
      <rect x="12.5" y="12.5" width="7" height="7" rx="1.5" className="fill-[#a3e635]/90" />
      <path
        d="M12.5 4.5V8.5M19.5 4.5V8.5M12.5 23.5V27.5M19.5 23.5V27.5M4.5 12.5H8.5M4.5 19.5H8.5M23.5 12.5H27.5M23.5 19.5H27.5"
        className="stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 7. More: Component Inventory (sensor module + stock indicator) */
export function InventoryShelfIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <rect x="4.5" y="7" width="23" height="14" rx="3.5" className="fill-indigo-500/15 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.75" />
      <circle cx="11.5" cy="14" r="3" className="stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.6" />
      <circle cx="20.5" cy="14" r="3" className="fill-[#a3e635]/30 stroke-[#65a30d] dark:stroke-[#a3e635]" strokeWidth="1.6" />
      <path d="M11 21V26M16 21V26M21 21V26" className="stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** 8. More: Lab Teams & Members (connected engineering nodes) */
export function LabTeamsNetworkIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <path d="M16 8.5L8.5 22.5M16 8.5L23.5 22.5M8.5 22.5H23.5" className="stroke-indigo-700/60 dark:stroke-indigo-300/60" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16" cy="8.5" r="3.5" className="fill-[#a3e635] stroke-slate-950 dark:stroke-[#070b14]" strokeWidth="1.3" />
      <circle cx="8.5" cy="22.5" r="3.2" className="fill-indigo-500/20 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.6" />
      <circle cx="23.5" cy="22.5" r="3.2" className="fill-indigo-500/20 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.6" />
    </svg>
  );
}

/** 9. More: My Borrows & Returns (bidirectional checkout/return loop) */
export function BorrowsReturnIcon({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("overflow-visible", className)} aria-hidden="true">
      <path
        d="M7 13C8.5 8.5 12.8 6 17.5 6.5C21.2 6.9 24 9.3 25.2 12.5"
        className="stroke-indigo-700 dark:stroke-indigo-300"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M22.2 12.2L25.5 13L26.2 9.7" className="stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M25 19C23.5 23.5 19.2 26 14.5 25.5C10.8 25.1 8 22.7 6.8 19.5"
        stroke="#a3e635"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path d="M9.8 19.8L6.5 19L5.8 22.3" stroke="#a3e635" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="12.5" y="12.5" width="7" height="7" rx="1.8" className="fill-indigo-500/20 stroke-indigo-700 dark:stroke-indigo-300" strokeWidth="1.5" />
    </svg>
  );
}
