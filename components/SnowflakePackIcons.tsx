'use client';

import { useId } from 'react';
import type { PackAmount } from '@/lib/frost-catalog';

interface SnowflakePackIconProps {
  amount: PackAmount;
  size?: number;
  className?: string;
}

function MiniSnowflake({
  cx,
  cy,
  r,
  color = '#E0F2FE',
}: {
  cx: number;
  cy: number;
  r: number;
  color?: string;
}) {
  const d = r * 0.86;
  const h = r * 0.5;
  return (
    <g stroke={color} strokeWidth={Math.max(1.2, r * 0.24)} strokeLinecap="round">
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} />
      <line x1={cx - d} y1={cy - h} x2={cx + d} y2={cy + h} />
      <line x1={cx + d} y1={cy - h} x2={cx - d} y2={cy + h} />
    </g>
  );
}

export default function SnowflakePackIcon({
  amount,
  size = 64,
  className = '',
}: SnowflakePackIconProps) {
  const uid = useId().replace(/:/g, '');

  // 50 — Small tied cloth sack of snowflakes
  if (amount === 50) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`p50-bag-${uid}`} cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="55%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </radialGradient>
        </defs>
        <ellipse cx="48" cy="83" rx="20" ry="4.5" fill="#000000" opacity="0.45" />
        {/* Sack neck ruffle */}
        <path d="M39 27 L43 35 L53 35 L57 27 C52 24 44 24 39 27 Z" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" />
        {/* Small rounded sack */}
        <path
          d="M42 35 C29 41 25 56 28 69 C30 77 38 81 48 81 C58 81 66 77 68 69 C71 56 67 41 54 35 Z"
          fill={`url(#p50-bag-${uid})`}
          stroke="#94A3B8"
          strokeWidth="1.4"
        />
        {/* Rope tie */}
        <rect x="39" y="33" width="18" height="4.5" rx="2.2" fill="#EF233C" stroke="#FDA4AF" strokeWidth="0.9" />
        {/* Emblem snowflake */}
        <MiniSnowflake cx={48} cy={58} r={10} color="#BAE6FD" />
        <circle cx="48" cy="58" r="2.3" fill="#FFFFFF" />
      </svg>
    );
  }

  // 100 — Frosted drawstring gift pouch with snowflakes peeking out
  if (amount === 100) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`p100-bag-${uid}`} cx="35%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="52%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0C4A6E" />
          </radialGradient>
        </defs>
        <ellipse cx="48" cy="83" rx="23" ry="5" fill="#000000" opacity="0.48" />
        {/* Peeking frosty crystals */}
        <MiniSnowflake cx={41} cy={22} r={5.5} color="#E0F2FE" />
        <MiniSnowflake cx={55} cy={20} r={4.5} color="#7DD3FC" />
        {/* Pouch ruffle */}
        <path d="M35 26 L40 36 L56 36 L61 26 C55 23 41 23 35 26 Z" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="1.3" />
        {/* Plump frost pouch */}
        <path
          d="M39 36 C25 43 21 58 25 71 C28 79 37 82 48 82 C59 82 68 79 71 71 C75 58 71 43 57 36 Z"
          fill={`url(#p100-bag-${uid})`}
          stroke="#BAE6FD"
          strokeWidth="1.5"
        />
        {/* Crimson ribbon + bow */}
        <rect x="37" y="33.5" width="22" height="5" rx="2.5" fill="#EF233C" stroke="#FFB3BE" strokeWidth="1" />
        <path d="M48 36 L41 44 M48 36 L55 44" stroke="#FF4D60" strokeWidth="2.4" strokeLinecap="round" />
        {/* Crisp frosty emblem */}
        <MiniSnowflake cx={48} cy={60} r={11.5} color="#FFFFFF" />
        <circle cx="48" cy="60" r="2.6" fill="#E0F2FE" />
        <circle cx="33" cy="54" r="2" fill="#BAE6FD" opacity="0.8" />
        <circle cx="63" cy="66" r="1.8" fill="#BAE6FD" opacity="0.8" />
      </svg>
    );
  }

  // 300 — Overflowing crystal winter bundle
  if (amount === 300) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`p300-bag-${uid}`} cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="50%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </radialGradient>
        </defs>
        <ellipse cx="48" cy="84" rx="27" ry="5.5" fill="#000000" opacity="0.5" />
        {/* Overflowing mound of bright snowflakes */}
        <circle cx="48" cy="27" r="15" fill="#BAE6FD" opacity="0.25" />
        <MiniSnowflake cx={36} cy={25} r={6.5} color="#BAE6FD" />
        <MiniSnowflake cx={49} cy={18} r={7.5} color="#FFFFFF" />
        <MiniSnowflake cx={61} cy={26} r={6} color="#7DD3FC" />

        {/* Open bag collar */}
        <path d="M29 30 L36 39 L60 39 L67 30 C57 26 39 26 29 30 Z" fill="#6366F1" stroke="#C7D2FE" strokeWidth="1.4" />
        {/* Wide stuffed bundle */}
        <path
          d="M36 38 C20 45 16 61 21 73 C25 81 36 83 48 83 C60 83 71 81 75 73 C80 61 76 45 60 38 Z"
          fill={`url(#p300-bag-${uid})`}
          stroke="#A5B4FC"
          strokeWidth="1.6"
        />
        {/* Golden cord tie */}
        <rect x="33" y="35.5" width="30" height="5.5" rx="2.7" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />
        <MiniSnowflake cx={48} cy={61} r={13} color="#E0F2FE" />
        <circle cx="48" cy="61" r="3.2" fill="#FFFFFF" />
        <MiniSnowflake cx={28} cy={64} r={4.5} color="#7DD3FC" />
        <MiniSnowflake cx={68} cy={59} r={4.5} color="#7DD3FC" />
      </svg>
    );
  }

  // 500 — Reinforced glacier treasure chest overflowing with ice
  if (amount === 500) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`p500-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="55%" stopColor="#581C87" />
            <stop offset="100%" stopColor="#2E1065" />
          </linearGradient>
          <linearGradient id={`p500-trim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <ellipse cx="48" cy="85" rx="31" ry="5.5" fill="#000000" opacity="0.52" />
        {/* Open lid back */}
        <path
          d="M17 37 C22 20 74 20 79 37 Z"
          fill="#3B0764"
          stroke={`url(#p500-trim-${uid})`}
          strokeWidth="2.4"
        />
        {/* Glowing snowflake pile bursting out of chest */}
        <ellipse cx="48" cy="40" rx="28" ry="12" fill="#38BDF8" opacity="0.35" />
        <MiniSnowflake cx={33} cy={35} r={7} color="#E0F2FE" />
        <MiniSnowflake cx={48} cy={29} r={8.5} color="#FFFFFF" />
        <MiniSnowflake cx={63} cy={35} r={7} color="#BAE6FD" />
        <MiniSnowflake cx={41} cy={22} r={4.5} color="#7DD3FC" />
        <MiniSnowflake cx={56} cy={21} r={4.5} color="#7DD3FC" />

        {/* Chest base */}
        <rect
          x="15"
          y="42"
          width="66"
          height="39"
          rx="7"
          fill={`url(#p500-body-${uid})`}
          stroke={`url(#p500-trim-${uid})`}
          strokeWidth="2.4"
        />
        {/* Gold reinforcement bands */}
        <rect x="25" y="42" width="6" height="39" fill={`url(#p500-trim-${uid})`} opacity="0.88" />
        <rect x="65" y="42" width="6" height="39" fill={`url(#p500-trim-${uid})`} opacity="0.88" />
        {/* Center ruby crystal clasp */}
        <rect x="41" y="45" width="14" height="16" rx="3.5" fill={`url(#p500-trim-${uid})`} />
        <circle cx="48" cy="53" r="4" fill="#EF233C" stroke="#FFFFFF" strokeWidth="1.2" />
        <MiniSnowflake cx={48} cy={70} r={6} color="#E0F2FE" />
      </svg>
    );
  }

  // 1000 — Massive bursting royal mega bag overflowing with radiant snowflakes
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`p1000-aura-${uid}`} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#A855F7" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#EF233C" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`p1000-bag-${uid}`} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FF4D6D" />
          <stop offset="48%" stopColor="#BE123C" />
          <stop offset="100%" stopColor="#4C0519" />
        </radialGradient>
        <linearGradient id={`p1000-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Radiant glow halo */}
      <circle cx="48" cy="48" r="44" fill={`url(#p1000-aura-${uid})`} />
      <ellipse cx="48" cy="86" rx="33" ry="6" fill="#000000" opacity="0.55" />

      {/* Huge overflowing glacier mound of snowflakes */}
      <MiniSnowflake cx={24} cy={26} r={6.5} color="#7DD3FC" />
      <MiniSnowflake cx={38} cy={17} r={7.5} color="#E0F2FE" />
      <MiniSnowflake cx={50} cy={14} r={9} color="#FFFFFF" />
      <MiniSnowflake cx={64} cy={18} r={7} color="#BAE6FD" />
      <MiniSnowflake cx={74} cy={28} r={6} color="#7DD3FC" />
      <MiniSnowflake cx={34} cy={29} r={7} color="#FFFFFF" />
      <MiniSnowflake cx={59} cy={28} r={7} color="#FFFFFF" />

      {/* Wide royal bag mouth */}
      <path
        d="M22 30 L31 40 L65 40 L74 30 C61 24 35 24 22 30 Z"
        fill="#E11D48"
        stroke={`url(#p1000-gold-${uid})`}
        strokeWidth="2"
      />

      {/* Massive bursting mega treasure bag */}
      <path
        d="M31 39 C13 47 9 65 16 77 C21 84 34 86 48 86 C62 86 75 84 80 77 C87 65 83 47 65 39 Z"
        fill={`url(#p1000-bag-${uid})`}
        stroke={`url(#p1000-gold-${uid})`}
        strokeWidth="2.2"
      />

      {/* Heavy golden rope belt + royal medallion */}
      <rect
        x="27"
        y="36"
        width="42"
        height="7"
        rx="3.5"
        fill={`url(#p1000-gold-${uid})`}
        stroke="#FEF9C3"
        strokeWidth="1.1"
      />
      {/* Sparkling snowflakes spilling around the bottom */}
      <MiniSnowflake cx={48} cy={63} r={15} color="#FFFFFF" />
      <circle cx="48" cy="63" r="4.2" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.4" />
      <MiniSnowflake cx={25} cy={66} r={5.5} color="#BAE6FD" />
      <MiniSnowflake cx={71} cy={66} r={5.5} color="#BAE6FD" />
      <MiniSnowflake cx={14} cy={79} r={4.5} color="#E0F2FE" />
      <MiniSnowflake cx={82} cy={78} r={4.5} color="#E0F2FE" />

      {/* Four-point royal sparkles */}
      <path d="M12 42 L13.8 37 L15.6 42 L20.5 43.8 L15.6 45.6 L13.8 50.5 L12 45.6 L7 43.8 Z" fill="#FEF08A" />
      <path d="M81 42 L82.8 37 L84.6 42 L89.5 43.8 L84.6 45.6 L82.8 50.5 L81 45.6 L76 43.8 Z" fill="#FEF08A" />
    </svg>
  );
}
