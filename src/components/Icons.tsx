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
