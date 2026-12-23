import type { ReactNode } from "react";

function Icon({ children, size = 24 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const PitchIcon = () => (
  <Icon>
    <rect x="2.5" y="5" width="19" height="14" rx="2" />
    <path d="M12 5v14" />
    <circle cx="12" cy="12" r="2.8" />
  </Icon>
);

export const BracketIcon = () => (
  <Icon>
    <path d="M3 4.5h5.5v6H3M3 13.5h5.5v6H3M8.5 7.5H14v9H8.5M14 12h7" />
  </Icon>
);

export const BackIcon = () => (
  <Icon>
    <path d="M15 5l-7 7 7 7" />
  </Icon>
);

export const NextIcon = () => (
  <Icon size={18}>
    <path d="M9 5l7 7-7 7" />
  </Icon>
);

export const CalendarIcon = () => (
  <Icon size={20}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 2.8v4M16 2.8v4" />
  </Icon>
);

export const PinIcon = () => (
  <Icon size={20}>
    <path d="M12 21c4.5-4.8 6.8-8.3 6.8-11.2a6.8 6.8 0 0 0-13.6 0C5.2 12.7 7.5 16.2 12 21z" />
    <circle cx="12" cy="9.8" r="2.4" />
  </Icon>
);

export const NoteIcon = () => (
  <Icon size={20}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 7.8v.1" />
  </Icon>
);

export function StarIcon({ on = false, size = 24 }: { on?: boolean; size?: number }) {
  return (
    <Icon size={size}>
      <path
        d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"
        fill={on ? "currentColor" : "none"}
      />
    </Icon>
  );
}
