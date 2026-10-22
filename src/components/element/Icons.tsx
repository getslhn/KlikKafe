import { cn } from '@/helpers/utils';

import type { IconProps } from '@/@types/icon';

/** Ikon menu (hamburger) - solid */
export const MenuIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4 6h16M4 12h16M4 18h16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon X (close) - solid */
export const XIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M18 6L6 18M6 6l12 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Arrow Left - solid */
export const ArrowLeftIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15 18l-6-6 6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Arrow Right - solid */
export const ArrowRightIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9 18l6-6-6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Chevron Left - solid */
export const ChevronLeftIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15 18l-6-6 6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Chevron Right - solid */
export const ChevronRightIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9 18l6-6-6-6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon User (admin) - solid */
export const UserIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="7"
      r="4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Users (customers) - solid */
export const UsersIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="9"
      cy="7"
      r="4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Home - solid */
export const HomeIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="9 22 9 12 15 12 15 22"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Coffee/Mug - solid (untuk KlikKafe brand) */
export const CoffeeIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17 8h1a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 12h14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 8v8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Stamp/Ticket - solid (untuk loyalitas) */
export const StampIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="15 3 15 9 21 9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 12h4M10 16h2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Table - solid (untuk booking meja) */
export const TableIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3 3h18v18H3z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3 9h18M9 3v18"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Calendar - solid */
export const CalendarIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="3"
      y="4"
      width="18"
      height="18"
      rx="2"
      ry="2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 2v4M8 2v4M3 10h18"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Clock - solid */
export const ClockIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="12 6 12 12 16 14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Phone - solid */
export const PhoneIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Lock - solid */
export const LockIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="3"
      y="11"
      width="18"
      height="11"
      rx="2"
      ry="2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 11V7a5 5 0 0 1 10 0v4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Eye - solid */
export const EyeIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="3"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Eye Slash - solid */
export const EyeSlashIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="1"
      y1="1"
      x2="23"
      y2="23"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Ikon keluar (arrow right from bracket) - solid.
 *
 * Di-parse dari `svgs/solid/arrow-right-from-bracket.svg`; warna memakai
 * `currentColor` agar mengikuti warna teks tombol.
 */
export const SignOutIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 640 640"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M224 160C241.7 160 256 145.7 256 128C256 110.3 241.7 96 224 96L160 96C107 96 64 139 64 192L64 448C64 501 107 544 160 544L224 544C241.7 544 256 529.7 256 512C256 494.3 241.7 480 224 480L160 480C142.3 480 128 465.7 128 448L128 192C128 174.3 142.3 160 160 160L224 160zM566.6 342.6C579.1 330.1 579.1 309.8 566.6 297.3L438.6 169.3C426.1 156.8 405.8 156.8 393.3 169.3C380.8 181.8 380.8 202.1 393.3 214.6L466.7 288L256 288C238.3 288 224 302.3 224 320C224 337.7 238.3 352 256 352L466.7 352L393.3 425.4C380.8 437.9 380.8 458.2 393.3 470.7C405.8 483.2 426.1 483.2 438.6 470.7L566.6 342.7z"
      fill="currentColor"
    />
  </svg>
);

/** Ikon Search - solid */
export const SearchIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="11"
      cy="11"
      r="8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="21"
      y1="21"
      x2="16.65"
      y2="16.65"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Plus - solid */
export const PlusIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <line
      x1="12"
      y1="5"
      x2="12"
      y2="19"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="5"
      y1="12"
      x2="19"
      y2="12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Edit/Pen - solid */
export const EditIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Trash - solid */
export const TrashIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <polyline
      points="3 6 5 6 21 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Check Circle - solid */
export const CheckCircleIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M22 11.08V12a10 10 0 1 1-5.93-9.14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <polyline
      points="22 4 12 14.01 9 11.01"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Alert Circle - solid */
export const AlertCircleIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="12"
      y1="8"
      x2="12"
      y2="12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="12"
      y1="16"
      x2="12.01"
      y2="16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Info - solid */
export const InfoIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="12"
      y1="16"
      x2="12"
      y2="12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="12"
      y1="8"
      x2="12.01"
      y2="8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Bell - solid (notifikasi) */
export const BellIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.73 21a2 2 0 0 1-3.46 0"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Shopping Cart - solid (keranjang) */
export const CartIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="9"
      cy="21"
      r="1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="20"
      cy="21"
      r="1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Arrow Down - solid */
export const ArrowDownIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <polyline
      points="6 9 12 15 18 9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Arrow Up - solid */
export const ArrowUpIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <polyline
      points="18 15 12 9 6 15"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Check - solid */
export const CheckIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <polyline
      points="20 6 9 17 4 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Gift/Promo - solid */
export const GiftIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <polyline
      points="20 12 20 22 4 22 4 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="2" y="7" width="20" height="5" stroke="currentColor" strokeWidth="2" />
    <line x1="12" y1="22" x2="12" y2="7" stroke="currentColor" strokeWidth="2" />
    <path
      d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon List/Daftar - outline */
export const ListIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Ikon Loader/Spinner - solid */
export const LoaderIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={cn('animate-spin', className)}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="32 64"
    />
  </svg>
);

/**
 * Logo KlikKafe (brand).
 *
 * Di-parse dari `public/klikkafe.svg`; warna memakai `currentColor`
 * supaya mengikuti token tema lewat kelas `text-*`.
 */
export const KlikKafeIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 1280 1280"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M610 .6c-83.2 4.9-157 22.3-228.5 53.9C190.7 139 51.8 312.5 12.1 516 3.6 559.7.6 591.5.6 639.5c0 47.6 2.9 80.2 11 122 32.4 167.8 131.3 316.3 273.9 411.2 90.3 60.1 189 94.7 299.5 105 25.8 2.4 85.3 2.4 110.5 0 83.4-8 155.3-28.2 227.6-63.8 179.3-88.4 307.4-256.2 345.3-452.4 3.6-18.6 7.3-45 9.3-66.5 2.4-25.8 2.4-85.3 0-110.5-8-83.2-28.3-155.8-63.7-227.5-83.4-168.8-236.4-292.3-418.8-337.9-30.5-7.7-65.2-13.5-98.7-16.6C680.4 1 624.4-.2 610 .6m95.7 69.2c19.8 30 33.9 71.4 38.3 112.9 1.9 17.1.8 53.6-2 69.3-4.1 23.1-12.2 46-22.3 63.2-7.3 12.4-12.4 19-26.9 34.9-24.5 27-37.8 45.6-49.3 69.4-13.4 27.5-19.5 50.5-22.6 84.9-2.2 23.9-.3 71.8 4.2 105.4.6 4.6.9 8.5.6 8.8-.9.9-18.9-27.9-25-40.1-14.6-29.3-24.3-61.4-27.7-91.9-1.6-13.5-1.3-40.4.4-53.7 5.7-42.6 22.4-77.1 54.6-112.9 12.3-13.6 23.7-27.3 30-35.9 43.8-59.9 52.1-114.4 33.5-219.9-1.4-7.8-2.5-14.8-2.5-15.4 0-1.6 10.2 11.2 16.7 21m-139.3 84.4c17.6 27.1 27 61 26.9 97.3-.1 27.1-3.9 44.9-14.2 66-6 12.3-9.7 17.2-27.9 37.8-21.6 24.3-35 49.7-40.6 76.7-5.1 25.2-5.2 67.2 0 100l.5 3.5-2-2.5c-4.3-5.3-14.4-23.1-19-33.5-13.4-30.3-18.6-57.9-16.3-85.8 2.2-26.6 9.5-47.3 24.2-68.6 3.9-5.7 5.6-7.7 23.4-28.2 28-32.4 39.8-60.2 41.3-97.4.8-19.7-.8-36.1-7.3-76.5l-.7-4.4 3 3.4c1.7 1.9 5.6 7.4 8.7 12.2m245.8-2.8c31.3 46.8 38 116.5 15.8 163.2-6.3 13.4-11 20.1-23.7 34.2-27.1 29.9-40.4 54.2-46.7 85.7-4.7 23.3-4.7 57.8-.2 91.4 1.3 9.3 1.2 9.4-.6 7.1-8.4-10.4-20.6-34.4-26.6-52.5-7.2-21.6-8.7-30.9-8.7-55.5.1-18.7.3-22.7 2.2-30.6 6.3-25.9 16.7-45.3 36-66.9 13.7-15.4 17.1-19.6 24.6-30.6 11.7-17 19.5-34.9 23.3-53.9 2.2-10.4 2.9-38.8 1.5-54.7-1.1-12.1-5.1-40.4-6.7-46.9l-.7-2.9 2.3 2c1.2 1.1 4.9 6 8.2 10.9M893 685.2c-.1 110.2-36.9 213.5-100.1 280.2-10.6 11.3-27.3 25.7-39.8 34.2l-9.6 6.6 10-.6c5.5-.3 23.7-1.1 40.5-1.6 66.5-2.2 90.4-3.2 110.5-4.6 11.6-.8 26.4-1.8 33-2.1 11.3-.5 12.2-.4 14.8 1.7 5.9 4.7 2.8 9.2-11.2 15.7-37.4 17.5-78.8 30.8-114 36.5-13.6 2.2-14 2.2-177.6 2.6-115.5.2-167.8 0-177-.8-39.6-3.4-81.6-15.5-128.8-37.1-16.6-7.5-20.2-11.9-13.9-16.9 3.1-2.5 6.4-2.5 47.7.4 21.5 1.5 53 2.7 120 4.6 20.9.6 38.8 1.4 39.8 1.6 3.6 1.1 1.3-1.3-6.2-6.4-11.5-7.7-28.6-22.7-39.3-34.5-5.1-5.6-10-10.1-10.8-10s-10.7.5-22 .8c-45.4 1.5-69.2-3.8-95.4-21.2-21.1-14-48.3-46-58.5-68.5-9.6-21.3-14.6-52.9-12.2-77.3 5.7-56.7 37.7-91.5 90.4-98.6l9.7-1.3v-6.1c0-3.3.3-7.7.6-9.8l.7-3.7H893z" />
    <path d="M377 727.1c-22.2 5.7-37.7 21-44.8 43.9-4.9 16.1-5.4 39.7-1.3 59 3.6 17 7.7 25.5 20.3 42.5 15 20.3 30 32.9 48.3 40.8 16.6 7.2 30.2 9.6 51.2 8.9l7.2-.2-5.9-10c-29-48.7-49.8-113.6-56.1-174.8l-1.3-12.2-5 .1c-2.8 0-8.5.9-12.6 2" />
  </svg>
);
