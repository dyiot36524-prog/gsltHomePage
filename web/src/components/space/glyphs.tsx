/**
 * 공간별 솔루션 그림에 쓰는 선 아이콘 — 사이트 아이콘(Icon.tsx)과 같은 24 격자 · 굵기 1.75.
 * 데이터(lib/space-solutions/)는 이름(GlyphName)만 들고, 모양은 여기 한 곳에 있다.
 */

const PATHS = {
  chat: (
    <>
      <path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
      <path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2.5L16 18h-3" />
    </>
  ),
  door: (
    <>
      <path d="M5 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17" />
      <path d="M3 21h18" />
      <path d="M13 12h.01" />
      <path d="M19 8.5a2 2 0 1 1 2.5 1.9c-.5.2-.5.6-.5 1.1" />
      <path d="M21 14h.01" />
    </>
  ),
  hand: (
    <>
      <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M12 10V4.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M15 10.5V6.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5a6 6 0 0 1-5-2.7L3 14.5a1.5 1.5 0 0 1 2.4-1.8L9 15V8.5a1.5 1.5 0 0 0-3 0" />
    </>
  ),
  plug: (
    <>
      <path d="M9 2v5M15 2v5" />
      <path d="M6 7h12v4a6 6 0 0 1-12 0V7Z" />
      <path d="M12 17v5" />
    </>
  ),
  phone: (
    <>
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3h2.2l1.6 4-2 1.3a11 11 0 0 0 7.4 7.4l1.3-2 4 1.6v2.2a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 5 4.5Z" />
    </>
  ),
  board: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="1" />
      <path d="M7 21l2-4M17 21l-2-4" />
      <path d="M7 8h6M7 11h10M7 14h4" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3 10v4a1 1 0 0 0 1 1h3l8 5V4L7 9H4a1 1 0 0 0-1 1Z" />
      <path d="M19 8.5a5 5 0 0 1 0 7" />
    </>
  ),
  bill: (
    <>
      <path d="M6 2h12v20l-3-2-3 2-3-2-3 2V2Z" />
      <path d="M9 7h6M9 11h6M9 15h3" />
    </>
  ),
  visit: (
    <>
      <rect x="3" y="5" width="12" height="15" rx="1.5" />
      <path d="M3 9.5h12M7 3v4M11 3v4" />
      <circle cx="18.5" cy="12" r="2" />
      <path d="M15.5 21a3 3 0 0 1 6 0" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="1.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),
  remote: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <circle cx="12" cy="8" r="2" />
      <path d="M10 13h.01M14 13h.01M10 16.5h.01M14 16.5h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="M8 16v-4M12 16V8M16 16v-6M20 16V6" />
    </>
  ),
  sort: (
    <>
      <path d="M4 6h11M4 12h8M4 18h5" />
      <path d="M18 5v14M15 16l3 3 3-3" />
    </>
  ),
  clip: (
    <path d="m20 11-8.3 8.3a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.3 8.4a1.7 1.7 0 0 1-2.4-2.4l7.7-7.7" />
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4Z" />
      <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="2.5" width="6" height="12" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </>
  ),
  caption: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M6.5 10h5M13.5 10h4M6.5 14h3M11.5 14h6" />
    </>
  ),
  target: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 15.5V14h1.5M19.5 14H21v1.5M21 19.5V21h-1.5M15.5 21H14v-1.5" />
    </>
  ),
  community: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0 1 12 0" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16 14.2a4.8 4.8 0 0 1 5.5 4.8" />
    </>
  ),
  office: (
    <>
      <path d="M4 21V5l8-3v19" />
      <path d="M12 9h7a1 1 0 0 1 1 1v11" />
      <path d="M2 21h20M8 7v.01M8 11v.01M8 15v.01M16 13v.01M16 17v.01" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </>
  ),
  gate: (
    <>
      <path d="M4 21V8a8 8 0 0 1 16 0v13" />
      <path d="M2 21h20M12 8v13" />
      <path d="M9.5 14h.01M14.5 14h.01" />
    </>
  ),
  lamp: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z" />
    </>
  ),
  curtain: (
    <>
      <path d="M3 3h18" />
      <path d="M5 3c0 6 1.5 12 4 18H5V3ZM19 3c0 6-1.5 12-4 18h4V3Z" />
    </>
  ),
  fan: (
    <>
      <rect x="2.5" y="4" width="19" height="7" rx="1.5" />
      <path d="M6 8h12" />
      <path d="M7 14c0 2 1.5 2 1.5 4S7 20 7 20M12 14c0 2 1.5 2 1.5 4S12 20 12 20M17 14c0 2 1.5 2 1.5 4S17 20 17 20" />
    </>
  ),
  alarm: (
    <>
      <path d="M12 3 2.5 19.5h19L12 3Z" />
      <path d="M12 9.5v4.5M12 17h.01" />
    </>
  ),
  tv: (
    <>
      <rect x="2.5" y="4" width="19" height="13" rx="1.5" />
      <path d="M8 21h8M12 17v4" />
      <path d="m10 8.5 4 2-4 2v-4Z" />
    </>
  ),
  unlock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 7.7-1.5" />
      <path d="M12 15v2" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <path d="M12 15v2" />
    </>
  ),
  seat: (
    <>
      <path d="M7 4h10v8H7z" />
      <path d="M5 12h14v3H5zM7 15v5M17 15v5" />
    </>
  ),
  power: (
    <>
      <path d="M12 2.5v9" />
      <path d="M6.3 6.3a8 8 0 1 0 11.4 0" />
    </>
  ),
  merge: (
    <>
      <path d="M4 4l6 8-6 8M4 12h16" />
      <path d="m16 8 4 4-4 4" />
    </>
  ),
  building: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3" />
    </>
  ),
  fire: (
    <>
      <path d="M12 21a6 6 0 0 0 6-6c0-3.5-2.5-5.5-3.5-8.5-.7 1.6-1.6 2.6-2.8 3.2C11.5 7.5 10.5 5 9 3c0 4-3 6.5-3 12a6 6 0 0 0 6 6Z" />
      <path d="M12 21a2.5 2.5 0 0 1-2.5-2.5c0-1.8 1.5-2.6 2.5-4.5 1 1.9 2.5 2.7 2.5 4.5A2.5 2.5 0 0 1 12 21Z" />
    </>
  ),
  car: (
    <>
      <path d="M5 17H3v-5l2-5h14l2 5v5h-2M3 12h18M9.5 17h5" />
      <circle cx="7.5" cy="17" r="2" />
      <circle cx="16.5" cy="17" r="2" />
    </>
  ),
  qr: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3M20.5 14h.5M14 21v-.5M17 21h4v-4" />
    </>
  ),
  face: (
    <>
      <path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" />
      <path d="M9 9.5v1M15 9.5v1M12 9.5v3h-1M9 15.5a4 4 0 0 0 6 0" />
    </>
  ),
  card: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20M6 15h4" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15Z" />
      <path d="m5 19 8-8" />
    </>
  ),
  thermo: (
    <>
      <path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z" />
      <path d="M12 9v7" />
    </>
  ),
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />,
  wind: <path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" />,
  bed: (
    <>
      <path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6" />
      <circle cx="7" cy="11" r="2" />
    </>
  ),
  sofa: (
    <>
      <path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" />
      <path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3ZM5 18v2M19 18v2" />
    </>
  ),
  wifi: <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01" />,
  cam: (
    <>
      <rect x="2" y="6" width="14" height="12" rx="2" />
      <path d="m16 10 6-3v10l-6-3" />
    </>
  ),
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  cart: (
    <>
      <path d="M3 4h2l2.4 11h11L21 8H6.2" />
      <circle cx="9" cy="19.5" r="1.5" />
      <circle cx="17" cy="19.5" r="1.5" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 9-9M17 6l3 3M15 8l2 2" />
    </>
  ),
  bell: <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2ZM10 21h4" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  kids: (
    <>
      <circle cx="8" cy="6" r="2.5" />
      <circle cx="16.5" cy="9" r="2" />
      <path d="M4 21v-5a4 4 0 0 1 8 0v5M13 21v-3.5a3.5 3.5 0 0 1 7 0V21" />
    </>
  ),
  ball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6a9 9 0 0 1 0 12.8M18.4 5.6a9 9 0 0 0 0 12.8" />
    </>
  ),
  headset: (
    <>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
      <path d="M19 20v.5a2.5 2.5 0 0 1-2.5 2.5H13" />
    </>
  ),
  book: <path d="M4 19V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14" />,
};

export type GlyphName = keyof typeof PATHS;

export default function Glyph({ name, className = 'h-6 w-6' }: { name: GlyphName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
