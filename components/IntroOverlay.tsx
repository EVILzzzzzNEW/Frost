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
  const iceBodyGradId = `frost-ice-body-${uid}`;
  const iceSheenGradId = `frost-ice-sheen-${uid}`;
  const iceRimGradId = `frost-ice-rim-${uid}`;
  const iceFilterId = `frost-ice-crystal-${uid}`;
  const textClipId = `frost-ice-clip-${uid}`;

  const textStyle = {
    fontFamily: 'var(--font-outfit), ui-sans-serif, system-ui, sans-serif',
    fontSize: '88px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
  } as const;

  return (
    <svg
      width="276"
      height="108"
      viewBox="0 0 276 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none overflow-visible"
      style={{
        filter:
          'drop-shadow(0 0 18px rgba(145, 215, 255, 0.58)) drop-shadow(0 0 38px rgba(85, 168, 224, 0.28)) drop-shadow(0 5px 12px rgba(4, 14, 28, 0.78))',
      }}
      role="img"
      aria-label="Frost"
    >
      <defs>
        {/* Glacial translucent ice body gradient */}
        <linearGradient id={iceBodyGradId} x1="0%" y1="0%" x2="8%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="18%" stopColor="#E4F6FF" />
          <stop offset="44%" stopColor="#9ED4F4" />
          <stop offset="68%" stopColor="#D6F1FF" />
          <stop offset="86%" stopColor="#6EADD6" />
          <stop offset="100%" stopColor="#B8E4FA" />
        </linearGradient>

        {/* Diagonal icy specular refraction sheen */}
        <linearGradient id={iceSheenGradId} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
          <stop offset="28%" stopColor="#C8ECFF" stopOpacity="0.12" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="70%" stopColor="#7EC3EC" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#E9F9FF" stopOpacity="0.55" />
        </linearGradient>

        {/* Crisp frosted white-blue crystal rim */}
        <linearGradient id={iceRimGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="45%" stopColor="#B4E3FF" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#EAF8FF" stopOpacity="0.92" />
        </linearGradient>

        {/* Sculpted crystalline ice texture + cold specular highlights strictly inside letters */}
        <filter id={iceFilterId} x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.095 0.14"
            numOctaves="4"
            seed="12"
            result="iceGrain"
          />
          <feSpecularLighting
            in="iceGrain"
            surfaceScale="4.5"
            specularConstant="1.15"
            specularExponent="22"
            lightingColor="#E8F8FF"
            result="iceSpecular"
          >
            <feDistantLight azimuth="225" elevation="52" />
          </feSpecularLighting>
          <feComposite in="iceSpecular" in2="SourceAlpha" operator="in" result="clippedSpecular" />
          <feColorMatrix
            type="matrix"
            values="0.85 0 0 0 0.25 0 0.94 0 0 0.35 0 0 1 0 0.45 0 0 0 0.34 0"
            in="iceGrain"
            result="frostVeins"
          />
          <feComposite in="frostVeins" in2="SourceAlpha" operator="in" result="clippedVeins" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="clippedVeins" />
            <feMergeNode in="clippedSpecular" />
          </feMerge>
        </filter>

        {/* Clip path strictly inside the Frost letters for crisp internal crystal facets */}
        <clipPath id={textClipId}>
          <text x="6" y="82" style={textStyle}>
            Frost
          </text>
        </clipPath>
      </defs>

      {/* Main frozen ice typography */}
      <text
        x="6"
        y="82"
        fill={`url(#${iceBodyGradId})`}
        stroke={`url(#${iceRimGradId})`}
        strokeWidth="2.2"
        strokeLinejoin="round"
        filter={`url(#${iceFilterId})`}
        style={textStyle}
      >
        Frost
      </text>

      {/* Internal crystalline ice facets & frost fractures clipped strictly inside the text */}
      <g clipPath={`url(#${textClipId})`} opacity="0.62">
        <rect x="0" y="0" width="276" height="108" fill={`url(#${iceSheenGradId})`} />
        <path
          d="M12 28 L44 58 L28 84 M62 20 L84 52 L68 88 M108 32 L134 62 L118 86 M156 26 L184 54 L164 88 M204 22 L238 56 L220 88 M248 24 L268 48"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeOpacity="0.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20 72 L52 40 M76 78 L104 44 M124 76 L154 42 M176 80 L206 42 M226 78 L258 46"
          stroke="#4F92BF"
          strokeWidth="1.2"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        {/* Snowy frost cap highlight along top edge of letters */}
        <rect x="0" y="12" width="276" height="18" fill="#FFFFFF" opacity="0.28" />
      </g>

      {/* Sharp bright outer ice edge highlight */}
      <text
        x="6"
        y="82"
        fill="none"
        stroke={`url(#${iceRimGradId})`}
        strokeWidth="1.4"
        strokeLinejoin="round"
        style={textStyle}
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

          {/* Transparent frozen crystalline ice "Frost" text sliding into the red logo */}
          <motion.div
            initial={{ x: 260, opacity: 0 }}
            animate={isTextVisible ? { x: 0, opacity: 1 } : { x: 260, opacity: 0 }}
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
