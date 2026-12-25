import type React from 'react'

/** 線條圓潤的 SVG 圖示（取代系統 Emoji） */
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function HomeIcon() {
  return (
    <svg {...base}>
      <path d="M3.5 10.5 12 4l8.5 6.5" />
      <path d="M5.5 9v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9" />
      <path d="M12 17.5s-3-1.8-3-3.8a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2-3 3.8-3 3.8z" />
    </svg>
  )
}

export function HandsIcon() {
  return (
    <svg {...base}>
      <path d="M12 7.5c-1.2-1.6-4-1.4-4.6.7-.4 1.5.6 2.8 4.6 5.3 4-2.5 5-3.8 4.6-5.3-.6-2.1-3.4-2.3-4.6-.7z" />
      <path d="M3 14.5l3.2 3.2a3 3 0 0 0 2.1.9H13" />
      <path d="M21 14.5l-3.2 3.2a3 3 0 0 1-2.1.9H13" />
      <path d="M3 14.5 5 12.5M21 14.5l-2-2" />
    </svg>
  )
}

export function DocIcon() {
  return (
    <svg {...base}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  )
}

export function PhoneIcon() {
  return (
    <svg {...base}>
      <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />
    </svg>
  )
}

export function ChevronIcon() {
  return (
    <svg {...base} strokeWidth={2.6}>
      <path d="M9.5 6l6 6-6 6" />
    </svg>
  )
}

/** 卡片右側的圓底箭頭 */
export function TileArrow() {
  return (
    <span className="tile-arrow" aria-hidden="true">
      <ChevronIcon />
    </span>
  )
}

export function HomeHeartIcon() {
  return (
    <svg {...base}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9v11h14V9" />
      <path
        d="M12 17.5s-3.2-1.9-3.2-4a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 2.1-3.2 4-3.2 4Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  )
}

export function NotebookIcon() {
  return (
    <svg {...base}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 3v18M12 8h4M12 12h4" />
    </svg>
  )
}

export function ArrowIcon() {
  return (
    <svg {...base} width={26} height={26} strokeWidth={2.5}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function EditIcon() {
  return (
    <svg {...base}>
      <path d="M4 20h4L19 9l-4-4L4 16Z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  )
}

export function SaveIcon() {
  return (
    <svg {...base}>
      <path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M7 3v5h8V3M7 21v-7h10v7" />
    </svg>
  )
}

export function PrinterIcon() {
  return (
    <svg {...base}>
      <path d="M7 9V3h10v6" />
      <rect x="3" y="9" width="18" height="8" rx="2" />
      <path d="M7 14h10v7H7Z" />
    </svg>
  )
}

export function RefreshIcon() {
  return (
    <svg {...base}>
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4" />
    </svg>
  )
}

export function FolderIcon() {
  return (
    <svg {...base}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
      <path d="M8 13h8" />
    </svg>
  )
}

export function LevelsIcon() {
  return (
    <svg {...base}>
      <path d="M4 20v-4h4v4M10 20v-8h4v8M16 20V6h4v14M2.5 20h19" />
    </svg>
  )
}

export function BuildingIcon() {
  return (
    <svg {...base}>
      <path d="M5 21V5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 5v16" />
      <path d="M3 21h18M10 21v-4h4v4" />
      <path d="M12 6.5v5M9.5 9h5" />
    </svg>
  )
}

export function SpeakerIcon() {
  return (
    <svg {...base}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
    </svg>
  )
}

export function CheckIcon() {
  return (
    <svg {...base}>
      <path d="m5 12.5 4.5 4.5L19 7.5" strokeWidth={3} />
    </svg>
  )
}

export function BulbIcon() {
  return (
    <svg {...base}>
      <path d="M9 17.5h6M10 20.5h4" />
      <path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.6.6-.9 1.6-.9 3H9.4c0-1.4-.3-2.4-.9-3Z" />
    </svg>
  )
}

export function InfoIcon() {
  return (
    <svg {...base}>
      <path d="M12 11v6M12 7v.1" strokeWidth={3} />
    </svg>
  )
}

export function CalculatorIcon() {
  return (
    <svg {...base}>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8.5 7.5h7M8.5 12h.1M12 12h.1M15.5 12h.1M8.5 16.5h.1M12 16.5h.1M15.5 16.5h.1" />
    </svg>
  )
}

export function PinIcon() {
  return (
    <svg {...base}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

export function RouteIcon() {
  return (
    <svg {...base}>
      <circle cx="6" cy="19" r="2.2" />
      <circle cx="18" cy="5" r="2.2" />
      <path d="M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8" />
    </svg>
  )
}

export function ListIcon() {
  return (
    <svg {...base}>
      <path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20" />
      <path d="m3.5 6.5 1.3 1.3L7 5.5M3.5 12l1.3 1.3L7 11M3.5 17.5l1.3 1.3L7 16.5" />
    </svg>
  )
}

export function ClockIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  )
}

export function PersonIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="8" r="3.8" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  )
}

export function CalendarIcon() {
  return (
    <svg {...base}>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M8.5 3v4M15.5 3v4" />
    </svg>
  )
}

export function ChatIcon() {
  return (
    <svg {...base}>
      <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
      <path d="M8 9h8M8 12.5h5" />
    </svg>
  )
}

export function HeartIcon() {
  return (
    <svg {...base}>
      <path d="M12 20S4 15.2 4 9.5A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8 2.2C20 15.2 12 20 12 20Z" />
    </svg>
  )
}

export function TrashIcon() {
  return (
    <svg {...base}>
      <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 13h9.4l.8-13M10.5 11v5M13.5 11v5" />
    </svg>
  )
}

export function ShareIcon() {
  return (
    <svg {...base}>
      <path d="M12 15V4M8 7.5 12 3.5l4 4" />
      <path d="M7 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1" />
    </svg>
  )
}

export function LinkIcon() {
  return (
    <svg {...base}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
    </svg>
  )
}

export function ExternalIcon() {
  return (
    <svg {...base}>
      <path d="M14 5h5v5M19 5l-8 8" />
      <path d="M18 14v4a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 18V8a1.5 1.5 0 0 1 1.5-1.5H11" />
    </svg>
  )
}

/** 文字前面的小圖示 */
export function Ico({ children }: { children: React.ReactNode }) {
  return (
    <span className="ico ico-gap" aria-hidden="true">
      {children}
    </span>
  )
}
