'use client';

import { useEffect, useId, useState } from 'react';
import { motion } from 'motion/react';
import FrostLogo from './FrostLogo';

interface IntroOverlayProps {
  onSnowStart: () => void;
  onFadeStart?: () => void;
  onComplete: () => void;
}

type IntroPhase = 'drop' | 'slide' | 'shake' | 'fadeout';

function FrostIceWordmark() {
  const uid = useId().replace(/:/g, '');
  const iceGradId = `frost-ice-fill-${uid}`;
  const iceRimId = `frost-ice-rim-${uid}`;
  const iceTextureId = `frost-ice-tex-${uid}`;

  return (
    <svg
      width="270"
      height="104"
      viewBox="0 0 270 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none overflow-visible"
      style={{
        filter:
          'drop-shadow(0 0 14px rgba(175, 224, 255, 0.45)) drop-shadow(0 4px 12px rgba(4, 14, 26, 0.65))',
      }}
      role="img"
      aria-label="Frost"
    >
      <defs>
        {/* Translucent frozen ice gradient */}
        <linearGradient id={iceGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="24%" stopColor="#DDF1FF" />
          <stop offset="52%" stopColor="#8EC2E4" />
          <stop offset="76%" stopColor="#CBE8FA" />
          <stop offset="100%" stopColor="#72A9CE" />
        </linearGradient>

        {/* Frosted icy rim highlight */}
        <linearGradient id={iceRimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#B8E1FF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#E6F6FF" stopOpacity="0.88" />
        </linearGradient>

        {/* Subtle crystalline frost texture strictly clipped inside the glyphs (transparent background) */}
        <filter id={iceTextureId} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.16"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0.7 0 0 0 0.35 0 0.85 0 0 0.42 0 0 1 0 0.5 0 0 0 0.26 0"
            in="noise"
            result="frostNoise"
          />
          <feComposite in="frostNoise" in2="SourceAlpha" operator="in" result="clippedFrost" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="clippedFrost" />
          </feMerge>
        </filter>
      </defs>

      <text
        x="4"
        y="79"
        fill={`url(#${iceGradId})`}
        stroke={`url(#${iceRimId})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
        filter={`url(#${iceTextureId})`}
        style={{
          fontFamily: 'var(--font-outfit), ui-sans-serif, system-ui, sans-serif',
          fontSize: '86px',
          fontWeight: 700,
          letterSpacing: '-0.02em',
        }}
      >
        Frost
      </text>
    </svg>
  );
}

export default function IntroOverlay({
  onSnowStart,
  onFadeStart,
  onComplete,
}: IntroOverlayProps) {
  const [phase, setPhase] = useState<IntroPhase>('drop');

  useEffect(() => {
    // 1. Logo spins and falls into the screen (0ms - 1150ms)
    // 2. Frost text slides in from the right into the logo (1150ms - 1850ms)
    const slideTimer = window.setTimeout(() => {
      setPhase('slide');
    }, 1150);

    // 3. Little shake on collision + snow starts falling from above (1850ms)
    const shakeTimer = window.setTimeout(() => {
      setPhase('shake');
      onSnowStart();
    }, 1850);

    // 4. Begin smooth slow fade out so the main page fades in (2850ms)
    const fadeTimer = window.setTimeout(() => {
      setPhase('fadeout');
      onFadeStart?.();
    }, 2850);

    // 5. Unmount intro overlay once fully faded out (3850ms)
    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 3850);

    return () => {
      window.clearTimeout(slideTimer);
      window.clearTimeout(shakeTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onSnowStart, onFadeStart, onComplete]);

  const isTextVisible = phase === 'slide' || phase === 'shake' || phase === 'fadeout';
  const isShaking = phase === 'shake';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'fadeout' ? 0 : 1 }}
      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-transparent overflow-hidden"
    >
      {/* Shaking stage wrapper — completely transparent background */}
      <motion.div
        animate={
          isShaking
            ? {
                x: [0, -10, 9, -7, 6, -3, 2, 0],
                y: [0, 4, -5, 4, -3, 2, -1, 0],
              }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.52, ease: 'easeOut' }}
        className="relative flex items-center justify-center scale-[0.76] sm:scale-100 bg-transparent"
      >
        <div className="flex items-center gap-4 sm:gap-6 bg-transparent">
          {/* Red logo spinning and falling down from above with no background */}
          <motion.div
            initial={{ y: -420, rotate: -620, opacity: 0, scale: 0.65 }}
            animate={{
              y: isShaking ? [0, -6, 0] : 0,
              rotate: 0,
              opacity: 1,
              scale: isShaking ? [1, 1.12, 1] : 1,
            }}
            transition={
              isShaking
                ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                : { duration: 1.12, ease: [0.16, 1, 0.3, 1] }
            }
            className="relative z-10 flex shrink-0 items-center justify-center bg-transparent"
          >
            <FrostLogo size={108} face="none" glowIntensity="strong" />
          </motion.div>

          {/* Transparent icy crystalline "Frost" text sliding smoothly into the red logo */}
          <motion.div
            initial={{ x: 260, opacity: 0 }}
            animate={
              isTextVisible
                ? { x: 0, opacity: 1 }
                : { x: 260, opacity: 0 }
            }
            transition={{
              duration: 0.72,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex items-center bg-transparent"
          >
            <FrostIceWordmark />
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
