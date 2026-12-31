import React from 'react'

export type IconName =
  | 'coin' | 'diamond' | 'bolt' | 'ticket' | 'medal' | 'soul' | 'potion' | 'ring' | 'bone'
  | 'home' | 'swords' | 'paw' | 'shield' | 'sparkle' | 'gift' | 'settings' | 'mail' | 'close'
  | 'map' | 'tower' | 'dragon' | 'trophy' | 'shop' | 'scroll' | 'check' | 'lock' | 'star'
  | 'flame' | 'snow' | 'skull' | 'arrowUp' | 'arrowDown' | 'crack' | 'crown' | 'compass'
  | 'calendar' | 'bag' | 'chevron' | 'plus' | 'clock' | 'heart'

const P: Record<IconName, React.ReactNode> = {
  coin: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5.2" opacity=".45" /><path d="M12 8.2v7.6M9.8 10.1h4.4M9.8 13.9h4.4" /></>,
  diamond: <><path d="M6 4h12l3 5-9 11L3 9z" /><path d="M3 9h18M6 4l2 5 4 11 4-11 2-5" opacity=".55" /></>,
  bolt: <><path d="M13.5 2.5 5 13h6l-1 8.5L19 10.5h-6z" /></>,
  ticket: <><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4z" /><path d="M9 7v10" strokeDasharray="2 2" opacity=".6" /></>,
  medal: <><circle cx="12" cy="14" r="5.5" /><path d="M8.5 8.5 6 2.5h4l2 4 2-4h4l-2.5 6" /><path d="m12 11.2.9 1.9 2 .3-1.45 1.4.35 2-1.8-1-1.8 1 .35-2L11.1 13z" opacity=".7" /></>,
  soul: <><path d="M12 3c3.6 2.1 6.5 5.4 6.5 9.2A6.5 6.5 0 0 1 5.5 12.2C5.5 8.4 8.4 5.1 12 3z" /><path d="M12 7.5c1.7 1.3 3 3 3 5a3 3 0 0 1-6 0c0-2 1.3-3.7 3-5z" opacity=".55" /></>,
  potion: <><path d="M9 3h6M10 3v4.2L5.7 15.4A3.2 3.2 0 0 0 8.5 20h7a3.2 3.2 0 0 0 2.8-4.6L14 7.2V3" /><path d="M7.2 14.2h9.6" opacity=".6" /></>,
  ring: <><circle cx="12" cy="14" r="6" /><path d="M9 7.5 12 3l3 4.5" /><path d="M12 3v3" opacity=".6" /></>,
  bone: <><path d="M6.8 5.2a2.2 2.2 0 1 1 2.8 2.8l6.4 6.4a2.2 2.2 0 1 1-2.8 2.8l-6.4-6.4a2.2 2.2 0 1 1 0-5.6z" /><circle cx="6" cy="5.6" r="1" opacity=".5" /><circle cx="18" cy="18.4" r="1" opacity=".5" /></>,
  home: <><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5.5h4V20" opacity=".6" /></>,
  swords: <><path d="M14.5 3.5 20.5 9.5 10 20l-2.5-2.5" /><path d="M17 7 9.5 3.5 6 7l3.5 7.5" /><path d="M4 20l3-3M3.5 4.5 6 7" opacity=".7" /></>,
  paw: <><ellipse cx="12" cy="15.5" rx="4.5" ry="3.5" /><circle cx="6.4" cy="10.2" r="1.7" /><circle cx="9.8" cy="7.4" r="1.7" /><circle cx="14.2" cy="7.4" r="1.7" /><circle cx="17.6" cy="10.2" r="1.7" /></>,
  shield: <><path d="M12 2.8 20 6v6c0 5-3.4 8.1-8 9.4C7.4 20.1 4 17 4 12V6z" /><path d="M12 7v9M8.5 11.5h7" opacity=".55" /></>,
  sparkle: <><path d="M12 2.5 13.8 9l6.7 1.8-6.7 1.8L12 19.3l-1.8-6.7L3.5 10.8 10.2 9z" /><path d="M18.5 16.5 19.2 19l2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z" opacity=".55" /></>,
  gift: <><rect x="3.5" y="9" width="17" height="11" rx="1.5" /><path d="M3.5 13h17M12 9v11" /><path d="M12 9S9.5 3.5 7 5.2C5 6.5 7 9 12 9zm0 0s2.5-5.5 5-3.8C19 6.5 17 9 12 9z" /></>,
  settings: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" /><circle cx="12" cy="12" r="7" opacity=".35" /></>,
  mail: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.8 6.5 8.2 6.2 8.2-6.2" /></>,
  close: <><path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5" /></>,
  map: <><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><path d="M9 4v13.5M15 6.5V20" opacity=".55" /></>,
  tower: <><path d="M7 21h10M8 21V9l4-6 4 6v12" /><path d="M8 12h8M8 16h8M10.5 9h3" opacity=".6" /></>,
  dragon: <><path d="M4 16c2-4 5-6 9-6 2.5 0 4-1.5 5-4 1 2.5 2 4 2 6 0 3-2.5 5-5.5 5H9" /><path d="M5 16 3 20l4-1M10 10 8 5l4 2M14 17l-1 3 3-1" /><circle cx="17" cy="8" r=".8" fill="currentColor" /></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4.5v2a3.5 3.5 0 0 0 3 3.5M17 6h2.5v2a3.5 3.5 0 0 1-3 3.5" /><path d="M12 14v4M8.5 20h7M10 18h4" /></>,
  shop: <><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.2 2.2 0 0 0 4 0 2.2 2.2 0 0 0 4 0 2.2 2.2 0 0 0 4 0 2.2 2.2 0 0 0 4 0" /><path d="M5.5 11.5V20h13v-8.5M10 20v-5h4v5" opacity=".6" /></>,
  scroll: <><path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a3 3 0 0 1-3-3V7a3 3 0 0 1 2-3z" /><path d="M9 9h7M9 13h7M9 17h4" opacity=".65" /></>,
  check: <><path d="m4.5 12.5 5 5 10-11" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.1" fill="currentColor" /></>,
  star: <><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></>,
  flame: <><path d="M12 2.5c3 4 6 6.2 6 10.5a6 6 0 0 1-12 0c0-2.4 1-4 2.5-5.5.3 2 1.2 2.8 2 3 .2-3 1-5.5 1.5-8z" /><path d="M12 12c1.5 1.5 2.5 2.8 2.5 4.5a2.5 2.5 0 0 1-5 0c0-1.4.8-2.7 2.5-4.5z" opacity=".55" /></>,
  snow: <><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8" /><path d="m9.5 5 2.5 2 2.5-2M9.5 19l2.5-2 2.5 2M5.5 10l.3 3-2.7 1.2M18.5 14l-.3-3 2.7-1.2" opacity=".65" /></>,
  skull: <><path d="M5.5 11a6.5 6.5 0 1 1 13 0c0 2.5-1.2 4-2.5 5v2.5h-8V16C6.7 15 5.5 13.5 5.5 11z" /><circle cx="9.5" cy="11" r="1.3" fill="currentColor" /><circle cx="14.5" cy="11" r="1.3" fill="currentColor" /><path d="M10 19v-2M12 19v-2M14 19v-2" opacity=".6" /></>,
  arrowUp: <><path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" /></>,
  arrowDown: <><path d="M12 5v14M6.5 13.5 12 19l5.5-5.5" /></>,
  crack: <><path d="M4 4 10 9l-2 4 6 3-1 4 7 3" /><path d="m20 4-5 5 2 4-5 3" opacity=".55" /></>,
  crown: <><path d="M3 17.5 5 7l4.5 4L12 5l2.5 6L19 7l2 10.5z" /><path d="M4.5 20h15" /></>,
  compass: <><circle cx="12" cy="12" r="8.5" /><path d="m15 9-2 4-4 2 2-4z" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h3M8 17h6" opacity=".55" /></>,
  bag: <><path d="M5 8h14l1.2 12H3.8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  chevron: <><path d="m9 5 7 7-7 7" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5.5l3.5 2" /></>,
  heart: <><path d="M12 20s-8-4.7-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.3-8 10-8 10z" /></>,
}

export function Icon({ name, size = 16, className, style }: { name: IconName; size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={{ display: 'inline-block', verticalAlign: '-0.15em', flexShrink: 0, ...style }}
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  )
}
