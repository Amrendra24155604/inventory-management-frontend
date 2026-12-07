/**
 * Unified 24x24 duotone IoT hardware SVG icon suite for Sidebar.jsx.
 * Uses consistent 1.75 stroke weight, rounded caps/joins, and currentColor + #a3e635 accents
 * for crisp contrast in both Light and Dark modes.
 */

export function SidebarHomeIcon({ className = "w-[18px] h-[18px]", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.75 10.5L12 3.5L20.25 10.5V19.25C20.25 20.08 19.58 20.75 18.75 20.75H5.25C4.42 20.75 3.75 20.08 3.75 19.25V10.5Z"
        className={active ? "fill-white/15 dark:fill-[#a3e635]/20 stroke-current" : "fill-indigo-500/10 stroke-current"}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <rect x="9.5" y="13.5" width="5" height="7.25" rx="1.2" className="stroke-current" strokeWidth="1.65" />
      <circle cx="12" cy="9.25" r="1.45" className="fill-[#a3e635]" />
    </svg>
  );
}

export function SidebarWorkflowIcon({ className = "w-[18px] h-[18px]", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      {/* Orthogonal PCB-style workflow connector */}
      <path
        d="M8.5 6.5H11.5C12.33 6.5 13 7.17 13 8V16C13 16.83 13.67 17.5 14.5 17.5H15.5"
        className="stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Step 1: Request Node */}
      <rect
        x="3.25"
        y="3.75"
        width="5.5"
        height="5.5"
        rx="1.6"
        className={active ? "fill-white/20 dark:fill-[#a3e635]/20 stroke-current" : "fill-indigo-500/12 stroke-current"}
        strokeWidth="1.75"
      />
      {/* Step 2: Center Hub Node */}
      <circle
        cx="13"
        cy="12"
        r="2.2"
        className="fill-[#a3e635] stroke-slate-950/80 dark:stroke-[#070b14]"
        strokeWidth="1.2"
      />
      {/* Step 3: Approved / Synced Node */}
      <rect
        x="15.25"
        y="14.75"
        width="5.5"
        height="5.5"
        rx="1.6"
        className={active ? "fill-white/20 dark:fill-[#a3e635]/20 stroke-current" : "fill-indigo-500/12 stroke-current"}
        strokeWidth="1.75"
      />
    </svg>
  );
}

export function SidebarAboutIcon({ className = "w-[18px] h-[18px]", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        rx="2.6"
        className={active ? "fill-white/15 dark:fill-[#a3e635]/20 stroke-current" : "fill-indigo-500/10 stroke-current"}
        strokeWidth="1.75"
      />
      <path
        d="M9.5 3.25V6M14.5 3.25V6M9.5 18V20.75M14.5 18V20.75M3.25 9.5H6M3.25 14.5H6M18 9.5H20.75M18 14.5H20.75"
        className="stroke-current"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="9.4" r="1.15" className="fill-[#a3e635]" />
      <path d="M12 12.1V15" className="stroke-[#a3e635]" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function SidebarContactIcon({ className = "w-[18px] h-[18px]", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.6"
        className={active ? "fill-white/15 dark:fill-[#a3e635]/20 stroke-current" : "fill-indigo-500/10 stroke-current"}
        strokeWidth="1.75"
      />
      <path
        d="M4.5 7.25L12 12.9L19.5 7.25"
        className="stroke-current"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19.25" cy="6.5" r="2.25" className="fill-[#a3e635]" />
    </svg>
  );
}

export function SidebarProfileIcon({ className = "w-[18px] h-[18px]", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="12"
        cy="8.5"
        r="3.4"
        className={active ? "fill-white/20 dark:fill-[#a3e635]/25 stroke-current" : "fill-indigo-500/12 stroke-current"}
        strokeWidth="1.75"
      />
      <path
        d="M5.25 19.5C6.35 15.85 8.9 14.2 12 14.2C15.1 14.2 17.65 15.85 18.75 19.5"
        className="stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="17.75" cy="17.75" r="2.4" className="fill-[#a3e635]" />
    </svg>
  );
}

export function SidebarAdminShieldIcon({ className = "w-[18px] h-[18px]", active = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.25L19.25 6.2V12C19.25 16.4 16.15 19.8 12 21.2C7.85 19.8 4.75 16.4 4.75 12V6.2L12 3.25Z"
        className={active ? "fill-white/15 dark:fill-[#a3e635]/20 stroke-current" : "fill-indigo-500/12 stroke-current"}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 12.1L11.15 14.15L15.15 9.95"
        stroke="#a3e635"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SidebarLeaveRoleIcon({ className = "w-[18px] h-[18px]" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M10 4.5H6.5C5.4 4.5 4.5 5.4 4.5 6.5V17.5C4.5 18.6 5.4 19.5 6.5 19.5H10"
        className="stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M14.5 8.5L18.5 12L14.5 15.5M9.5 12H18"
        className="stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
