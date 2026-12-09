import type { ReactNode, SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

function Base({ size = 16, children, ...rest }: P & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const Check = (p: P) => <Base {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Base>
export const Lock = (p: P) => <Base {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Base>
export const Help = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 0 1 4.9.7c0 1.7-2.4 2.1-2.4 3.6" /><path d="M12 17h.01" /></Base>
export const Edit = (p: P) => <Base {...p}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></Base>
export const Chat = (p: P) => <Base {...p}><path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.6A8.5 8.5 0 1 1 21 12z" /></Base>
export const Info = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></Base>
export const Message = (p: P) => <Base {...p}><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M7 9h10M7 13h6" /></Base>
export const Hourglass = (p: P) => <Base {...p}><path d="M6 3h12M6 21h12" /><path d="M7 3c0 5 10 5 10 9s-10 4-10 9" /><path d="M17 3c0 5-10 5-10 9" /></Base>
export const User = (p: P) => <Base {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Base>
export const Shield = (p: P) => <Base {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></Base>
export const Alert = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5" /><path d="M12 16h.01" /></Base>
export const Search = (p: P) => <Base {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></Base>
export const Bell = (p: P) => <Base {...p}><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2z" /><path d="M10 20a2 2 0 0 0 4 0" /></Base>
export const Plus = (p: P) => <Base {...p}><path d="M12 5v14M5 12h14" /></Base>
export const Clipboard = (p: P) => <Base {...p}><rect x="6" y="5" width="12" height="16" rx="2" /><path d="M9 5V4h6v1" /><path d="M9 11h6M9 15h4" /></Base>
export const Gem = (p: P) => <Base {...p}><path d="M6 4h12l3 5-9 11L3 9l3-5z" /><path d="M3 9h18M9 4l3 16 3-16" /></Base>
export const Wallet = (p: P) => <Base {...p}><path d="M4 7a2 2 0 0 1 2-2h11v4" /><rect x="4" y="7" width="16" height="12" rx="2" /><path d="M16 13h.01" /></Base>
export const Upload = (p: P) => <Base {...p}><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" /><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></Base>
export const Home = (p: P) => <Base {...p}><path d="M4 11l8-7 8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></Base>
export const Tag = (p: P) => <Base {...p}><path d="M3 12V4h8l10 10-8 8L3 12z" /><path d="M7.5 7.5h.01" /></Base>
export const Box = (p: P) => <Base {...p}><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" /><path d="M4 7.5l8 4.5 8-4.5" /><path d="M12 12v9" /></Base>
export const Card = (p: P) => <Base {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18" /><path d="M15 15h2" /></Base>
export const Truck = (p: P) => <Base {...p}><path d="M3 6h11v10H3z" /><path d="M14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></Base>
export const Users = (p: P) => <Base {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Base>
export const X = (p: P) => <Base {...p}><path d="M6 6l12 12M18 6L6 18" /></Base>
export const Share = (p: P) => <Base {...p}><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" /></Base>
export const LogOut = (p: P) => <Base {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></Base>
export const ArrowLeft = (p: P) => <Base {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Base>
export const Sparkles = (p: P) => <Base {...p}><path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5A2 2 0 0 0 15.5 9.94l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z" /><path d="M20 3v4M22 5h-4" /></Base>
export const ArrowRight = (p: P) => <Base {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Base>
export const Refresh = (p: P) => <Base {...p}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></Base>
export const Route = (p: P) => <Base {...p}><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></Base>
export const Store = (p: P) => <Base {...p}><path d="M4 9l1.5-5h13L20 9" /><path d="M4 9h16v2a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 11z" /><path d="M5 13v7h14v-7" /></Base>
export const WhatsApp = (p: P) => <Base {...p}><path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.2A8 8 0 1 1 20 12z" /><path d="M9.2 8.6c0 3 2.6 5.9 5.8 6.2l1-1.4-1.8-.9-.8.8c-1-.5-1.9-1.4-2.4-2.4l.8-.8-.9-1.8z" /></Base>
export const Menu = (p: P) => <Base {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Base>
export const Phone = (p: P) => <Base {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></Base>
export const Download = (p: P) => <Base {...p}><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" /><path d="M5 19h14" /></Base>
export const Clock = (p: P) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Base>
