import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement>;

function base(props: P): P {
  return {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...props,
  };
}

export const IconWallet = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 8.5C3 7 4 6 5.5 6h11C18 6 19 7 19 8.5V10" />
    <path d="M3 8.5V17c0 1.5 1 2.5 2.5 2.5h11c1.5 0 2.5-1 2.5-2.5v-1.5" />
    <path d="M3 8.5C3 7 4 6 5.5 6" />
    <path d="M21 10v4a1.5 1.5 0 0 1-1.5 1.5H16a2 2 0 0 1 0-4h3.5A1.5 1.5 0 0 0 21 10Z" />
  </svg>
);

export const IconPiggy = (p: P) => (
  <svg {...base(p)}>
    <path d="M15.5 7.5h3l1 2.5h1.5v3h-1.5l-.6 1.8c-.2.6-.8 1-1.4 1H16l-1 1.7h-3l-1-1.7H8.5L7.5 14c-1.7-.3-3-1.7-3-3.5 0-2.5 2.4-4.5 5.5-4.5 2.2 0 4.1 1 4.9 2.4" />
    <circle cx="14.5" cy="10" r="0.6" fill="currentColor" stroke="none" />
    <path d="M9 17v1.5M14 17v1.5" />
  </svg>
);

export const IconCycle = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 9a8 8 0 0 1 13.7-2.5L20 8" />
    <path d="M20 4.5V8h-3.5" />
    <path d="M19.5 15a8 8 0 0 1-13.7 2.5L4 16" />
    <path d="M4 19.5V16h3.5" />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconMinus = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14" />
  </svg>
);

export const IconEye = (p: P) => (
  <svg {...base(p)}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const IconEyeOff = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 4l16 16" />
    <path d="M9.9 5.9A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.6 17.6 0 0 1-3 3.7" />
    <path d="M6.6 7.5A17 17 0 0 0 2.5 12S6 18.5 12 18.5c1.4 0 2.7-.3 3.8-.9" />
    <path d="M10.1 10.2a3 3 0 0 0 4.2 4.2" />
  </svg>
);

export const IconChart = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20V4" />
    <path d="M4 20h16" />
    <path d="M8 16v-5M12.5 16V8M17 16v-3" />
  </svg>
);

export const IconSettings = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5" />
  </svg>
);

export const IconHome = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10.5 12 4l8 6.5" />
    <path d="M6 9.5V20h12V9.5" />
    <path d="M10 20v-5.5h4V20" />
  </svg>
);

export const IconSend = (p: P) => (
  <svg {...base(p)}>
    <path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" />
    <path d="M10 13l4-4" />
  </svg>
);

export const IconLightbulb = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.5 18h5" />
    <path d="M10 21h4" />
    <path d="M8.5 14.5C7.5 13.6 7 12.4 7 11a5 5 0 0 1 10 0c0 1.4-.5 2.6-1.5 3.5-.7.7-1 1.2-1 2v.5h-5v-.5c0-.8-.3-1.3-1-2Z" />
  </svg>
);

export const IconClose = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IconCamera = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.4-2h5.2l1.4 2h2A1.5 1.5 0 0 1 19 8.5v9A1.5 1.5 0 0 1 17.5 19h-11A1.5 1.5 0 0 1 5 17.5v-9Z" transform="translate(0.5 -0.5)" />
    <circle cx="12" cy="13" r="3.2" />
  </svg>
);

export const IconTrash = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 7h14" />
    <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
    <path d="M7 7l.7 11a2 2 0 0 0 2 1.9h4.6a2 2 0 0 0 2-1.9L17 7" />
    <path d="M10 11v5M14 11v5" />
  </svg>
);

export const IconCopy = (p: P) => (
  <svg {...base(p)}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
  </svg>
);

export const IconTelegram = (p: P) => (
  <svg {...base(p)}>
    <path d="M21 4 3.3 11.2c-.8.3-.77 1.44.04 1.73l4.36 1.53 1.6 4.9c.26.8 1.3.94 1.78.24l2.2-3.2 4.2 3.1c.63.47 1.54.13 1.7-.65L22.4 5.3c.16-.84-.63-1.55-1.4-1.3Z" />
    <path d="M10 13.5 21 4.5" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12.5 10 17.5 19 7" />
  </svg>
);

export const IconArrowLeft = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const IconLayers = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5 3.5 8 12 12.5 20.5 8 12 3.5Z" />
    <path d="M4.5 12.5 12 16.5l7.5-4" />
    <path d="M4.5 16.5 12 20.5l7.5-4" />
  </svg>
);

export const IconArchive = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="4.5" rx="1" />
    <path d="M5.5 8.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V8.5" />
    <path d="M10 12h4" />
  </svg>
);

export const IconTrendUp = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 17l5.5-5.5 3.5 3.5L20 8" />
    <path d="M15 8h5v5" />
  </svg>
);

export const IconHistory = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10a8 8 0 1 1 2.3 6.4" />
    <path d="M4 5.5V10h4.5" />
    <path d="M12 8v4.5l3 1.5" />
  </svg>
);

export const IconCurrency = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 4h9a4 4 0 0 1 0 8H6h10a4 4 0 0 1 0 8H6V4Z" transform="translate(-1.5 0)" />
    <path d="M6.5 8H2.5M6.5 12H2.5" transform="translate(1.5 0)" />
  </svg>
);
