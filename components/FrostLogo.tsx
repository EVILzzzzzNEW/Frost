'use client';

import { useId, type CSSProperties } from 'react';
import {
  getSkinById,
  type EquippedCosmetics,
  type SkinPattern,
} from '@/lib/frost-wardrobe';
import {
  FrostBackClothingLayer,
  FrostFrontClothingLayer,
} from './FrostClothingLayers';

export type MascotFace =
  | 'none'
  | 'happy'
  | 'joy'
  | 'wink'
  | 'tongue'
  | 'dizzy'
  | 'surprised'
  | 'sad'
  | 'strain'
  | 'heartEyes'
  | 'sleepy'
  | 'sparkle'
  | 'cool'
  | 'chewing'
  | 'yum'
  | 'eager';

interface FrostLogoProps {
  size?: number;
  face?: MascotFace;
  lookX?: number;
  lookY?: number;
  blinking?: boolean;
  wavingHand?: boolean;
  glowIntensity?: 'subtle' | 'normal' | 'strong';
  cosmetics?: EquippedCosmetics;
  skinId?: string;
  className?: string;
}

const FACE_TRANSITION =
  'opacity 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';

const STAR_PATH =
  'M100 10 C106 68 132 94 190 100 C132 106 106 132 100 190 C94 132 68 106 10 100 C68 94 94 68 100 10 Z';

function faceLayerStyle(active: boolean) {
  return {
    opacity: active ? 1 : 0,
    transform: active ? 'scale(1)' : 'scale(0.9)',
    transformOrigin: '100px 100px',
    transformBox: 'view-box' as const,
    transition: FACE_TRANSITION,
    pointerEvents: 'none' as const,
  };
}

function SkinPatternOverlay({
  pattern,
  clipId,
}: {
  pattern: SkinPattern;
  clipId: string;
}) {
  if (pattern === 'none') return null;

  return (
    <g clipPath={`url(#${clipId})`} pointerEvents="none">
      {pattern === 'frost' && (
        <g stroke="#FFFFFF" strokeLinecap="round" opacity="0.62">
          <path d="M100 22 L100 54 M88 36 L112 36 M92 29 L108 43 M108 29 L92 43" strokeWidth="1.6" />
          <path d="M100 146 L100 176 M90 162 L110 162" strokeWidth="1.6" />
          <path d="M26 100 L56 100 M144 100 L174 100" strokeWidth="1.6" />
        </g>
      )}

      {pattern === 'petals' && (
        <g fill="#FFF5F7" opacity="0.78">
          <ellipse cx="100" cy="42" rx="4.5" ry="7.5" transform="rotate(-20 100 42)" />
          <ellipse cx="52" cy="96" rx="4" ry="7" transform="rotate(35 52 96)" />
          <ellipse cx="148" cy="104" rx="4" ry="7" transform="rotate(-35 148 104)" />
          <ellipse cx="100" cy="158" rx="4.5" ry="7" transform="rotate(15 100 158)" />
        </g>
      )}

      {pattern === 'gold-trim' && (
        <g fill="none" stroke="#FBBF24">
          <path
            d="M100 22 C105 70 130 95 178 100 C130 105 105 130 100 178 C95 130 70 105 22 100 C70 95 95 70 100 22 Z"
            strokeWidth="2.6"
            opacity="0.9"
          />
          <circle cx="100" cy="40" r="3.6" fill="#FEF08A" stroke="none" />
          <circle cx="100" cy="160" r="3.6" fill="#FEF08A" stroke="none" />
          <circle cx="40" cy="100" r="3.6" fill="#FEF08A" stroke="none" />
          <circle cx="160" cy="100" r="3.6" fill="#FEF08A" stroke="none" />
        </g>
      )}

      {pattern === 'slime' && (
        <g fill="#ECFCCB" opacity="0.68">
          <circle cx="100" cy="44" r="5" />
          <circle cx="54" cy="102" r="4.5" />
          <circle cx="148" cy="98" r="5.5" />
          <circle cx="104" cy="156" r="4" />
          <circle cx="90" cy="144" r="2.5" />
        </g>
      )}

      {pattern === 'aurora' && (
        <g fill="none" strokeLinecap="round" opacity="0.68">
          <path d="M22 92 Q78 60 120 96 T182 96" stroke="#A5F3FC" strokeWidth="7" />
          <path d="M24 114 Q86 140 132 104 T182 110" stroke="#C084FC" strokeWidth="5.5" />
        </g>
      )}

      {pattern === 'magma' && (
        <g fill="none" stroke="#FEF08A" strokeLinecap="round" strokeLinejoin="round" opacity="0.88">
          <path d="M100 18 L96 48 L106 64" strokeWidth="2.4" />
          <path d="M24 100 L54 96 L70 106" strokeWidth="2.4" />
          <path d="M176 100 L146 104 L132 94" strokeWidth="2.4" />
          <path d="M100 182 L104 150 L94 138" strokeWidth="2.4" />
        </g>
      )}

      {pattern === 'nebula' && (
        <g fill="#FFFFFF" opacity="0.92">
          <circle cx="100" cy="34" r="2.6" />
          <circle cx="88" cy="58" r="1.6" />
          <circle cx="114" cy="52" r="2" />
          <circle cx="44" cy="100" r="2.4" />
          <circle cx="64" cy="86" r="1.5" />
          <circle cx="156" cy="100" r="2.4" />
          <circle cx="136" cy="116" r="1.7" />
          <circle cx="100" cy="164" r="2.5" />
          <circle cx="88" cy="142" r="1.5" />
          <circle cx="114" cy="146" r="1.9" />
        </g>
      )}

      {pattern === 'circuit' && (
        <g fill="none" stroke="#22D3EE" strokeWidth="2.1" strokeLinecap="round" opacity="0.9">
          <path d="M100 22 L100 54 L110 64" />
          <circle cx="110" cy="64" r="2.6" fill="#67E8F9" />
          <path d="M26 100 L58 100 L68 90" />
          <circle cx="68" cy="90" r="2.6" fill="#67E8F9" />
          <path d="M174 100 L142 100 L132 110" />
          <circle cx="132" cy="110" r="2.6" fill="#67E8F9" />
          <path d="M100 178 L100 146 L90 136" />
          <circle cx="90" cy="136" r="2.6" fill="#67E8F9" />
        </g>
      )}

      {pattern === 'facets' && (
        <g stroke="#FFFFFF" strokeWidth="1.6" opacity="0.62">
          <line x1="100" y1="12" x2="100" y2="188" />
          <line x1="12" y1="100" x2="188" y2="100" />
          <polygon points="100,48 152,100 100,152 48,100" fill="#FFFFFF" fillOpacity="0.18" />
        </g>
      )}

      {pattern === 'eclipse' && (
        <g className="frost-skin-orbit-spin">
          <circle cx="100" cy="100" r="34" stroke="#FB7185" strokeWidth="2.4" fill="none" opacity="0.8" />
          <circle cx="100" cy="100" r="46" stroke="#F43F5E" strokeWidth="1.5" strokeDasharray="6 6" fill="none" opacity="0.68" />
        </g>
      )}

      {pattern === 'holo' && (
        <g opacity="0.68">
          <path d="M20 74 L180 126" stroke="#FEF08A" strokeWidth="10" />
          <path d="M20 96 L180 148" stroke="#67E8F9" strokeWidth="8" />
          <path d="M20 52 L180 104" stroke="#E879F9" strokeWidth="8" />
        </g>
      )}

      {pattern === 'void' && (
        <g fill="none" stroke="#FBBF24" opacity="0.88">
          <g className="frost-skin-orbit-spin">
            <circle cx="100" cy="100" r="42" strokeWidth="1.8" strokeDasharray="5 4" />
            <circle cx="100" cy="100" r="56" stroke="#A855F7" strokeWidth="1.6" strokeDasharray="3 5" />
          </g>
          <path d="M100 28 L104 42 L100 48 L96 42 Z" fill="#FBBF24" stroke="none" />
          <path d="M100 172 L104 158 L100 152 L96 158 Z" fill="#FBBF24" stroke="none" />
          <path d="M28 100 L42 96 L48 100 L42 104 Z" fill="#FBBF24" stroke="none" />
          <path d="M172 100 L158 96 L152 100 L158 104 Z" fill="#FBBF24" stroke="none" />
        </g>
      )}

      {pattern === 'solar' && (
        <g stroke="#FFFFFF" strokeLinecap="round" opacity="0.84">
          <circle cx="100" cy="100" r="38" fill="none" stroke="#FEF9C3" strokeWidth="2.6" />
          <path d="M100 20 L100 44 M100 156 L100 180 M20 100 L44 100 M156 100 L180 100" strokeWidth="3.2" />
        </g>
      )}

      {pattern === 'astral' && (
        <g>
          <g className="frost-skin-orbit-spin">
            <circle cx="100" cy="100" r="46" stroke="#67E8F9" strokeWidth="1.9" strokeDasharray="4 5" fill="none" opacity="0.84" />
          </g>
          <path d="M100 28 L103 37 L112 40 L103 43 L100 52 L97 43 L88 40 L97 37 Z" fill="#FEF08A" />
          <path d="M100 148 L103 157 L112 160 L103 163 L100 172 L97 163 L88 160 L97 157 Z" fill="#FEF08A" />
          <circle cx="44" cy="100" r="3.4" fill="#FFFFFF" />
          <circle cx="156" cy="100" r="3.4" fill="#FFFFFF" />
        </g>
      )}

      {pattern === 'waves' && (
        <g fill="none" strokeLinecap="round" opacity="0.72">
          <path d="M22 84 Q56 68 92 84 T162 84 T188 84" stroke="#A5F3FC" strokeWidth="4.5" />
          <path d="M18 118 Q54 102 90 118 T160 118 T188 118" stroke="#67E8F9" strokeWidth="4" />
          <circle cx="100" cy="40" r="3" fill="#ECFEFF" />
          <circle cx="100" cy="160" r="3" fill="#ECFEFF" />
        </g>
      )}

      {pattern === 'flames' && (
        <g opacity="0.8">
          <path
            d="M100 20 C106 38 112 46 105 58 C101 50 96 52 95 58 C88 46 94 38 100 20 Z"
            fill="#FEF08A"
          />
          <path
            d="M100 180 C106 162 112 154 105 142 C101 150 96 148 95 142 C88 154 94 162 100 180 Z"
            fill="#FEF08A"
          />
          <path
            d="M22 100 C38 94 46 88 58 95 C50 99 52 104 58 105 C46 112 38 106 22 100 Z"
            fill="#FEF08A"
          />
          <path
            d="M178 100 C162 94 154 88 142 95 C150 99 148 104 142 105 C154 112 162 106 178 100 Z"
            fill="#FEF08A"
          />
        </g>
      )}
    </g>
  );
}

export default function FrostLogo({
  size = 120,
  face = 'none',
  lookX = 0,
  lookY = 0,
  blinking = false,
  wavingHand = false,
  glowIntensity = 'normal',
  cosmetics,
  skinId,
  className = '',
}: FrostLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `frost-star-grad-${uid}`;
  const altGradId = `frost-star-alt-${uid}`;
  const shimmerId = `frost-star-shimmer-${uid}`;
  const coreId = `frost-star-core-${uid}`;
  const sheenId = `frost-star-sheen-${uid}`;
  const handGradId = `frost-hand-grad-${uid}`;
  const clipId = `frost-star-clip-${uid}`;

  const activeSkin = getSkinById(skinId ?? cosmetics?.skin);
  const isMini = size <= 30;

  const auraClass =
    glowIntensity === 'strong'
      ? 'frost-aura-strong'
      : glowIntensity === 'subtle'
        ? 'frost-aura-subtle'
        : 'frost-aura-normal';

  const auraScale =
    glowIntensity === 'strong' ? 1.52 : glowIntensity === 'subtle' ? 1.28 : 1.38;

  const auraStyle: CSSProperties = {
    width: size * auraScale,
    height: size * auraScale,
    background: `radial-gradient(circle, ${activeSkin.glowRgba} 0%, ${activeSkin.glowOuterRgba} 44%, transparent 72%)`,
  };

  const showRosyCheeks =
    face === 'happy' ||
    face === 'joy' ||
    face === 'wink' ||
    face === 'tongue' ||
    face === 'surprised' ||
    face === 'heartEyes' ||
    face === 'sparkle' ||
    face === 'chewing' ||
    face === 'yum' ||
    face === 'eager';

  const isSadMode = face === 'sad' || face === 'strain';

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* GPU-composited radial glow halo (transform + opacity only — zero drop-shadow lag) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full ${auraClass}`}
        style={auraStyle}
      />

      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={STAR_PATH} />
          </clipPath>

          {/* Primary Skin Radial Color Palette */}
          <radialGradient id={gradId} cx="50%" cy="48%" r="56%" fx="48%" fy="44%">
            <stop offset="0%" stopColor={activeSkin.stops[0]} />
            <stop offset="24%" stopColor={activeSkin.stops[1]} />
            <stop offset="64%" stopColor={activeSkin.stops[2]} />
            <stop offset="100%" stopColor={activeSkin.stops[3]} />
          </radialGradient>

          {/* Secondary Shifted Color Palette for GPU-Composited Opacity Crossfade */}
          <linearGradient id={altGradId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={activeSkin.coreStops[0]} />
            <stop offset="35%" stopColor={activeSkin.coreStops[1]} />
            <stop offset="72%" stopColor={activeSkin.stops[1]} />
            <stop offset="100%" stopColor={activeSkin.stops[2]} />
          </linearGradient>

          {/* Diagonal Glossy Glow Shimmer Band */}
          <linearGradient id={shimmerId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor={activeSkin.coreStops[0]} stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Breathing Luminous Inner Core */}
          <radialGradient id={coreId} cx="50%" cy="48%" r="42%">
            <stop offset="0%" stopColor={activeSkin.coreStops[0]} stopOpacity="0.92" />
            <stop offset="55%" stopColor={activeSkin.coreStops[1]} stopOpacity="0.38" />
            <stop offset="100%" stopColor={activeSkin.coreStops[2]} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={sheenId} x1="50%" y1="10%" x2="50%" y2="85%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.36" />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
          </linearGradient>

          <linearGradient id={handGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={activeSkin.handStops[0]} />
            <stop offset="55%" stopColor={activeSkin.handStops[1]} />
            <stop offset="100%" stopColor={activeSkin.handStops[2]} />
          </linearGradient>
        </defs>

        {/* Back clothing layer (capes, cloaks, orbital back-arcs) */}
        <FrostBackClothingLayer cosmetics={cosmetics} />

        {/* Main 4-pointed concave star with base Skin color palette */}
        <path d={STAR_PATH} fill={`url(#${gradId})`} />

        {/* GPU-composited animated color shift crossfade */}
        <path
          d={STAR_PATH}
          fill={`url(#${altGradId})`}
          className="frost-skin-color-shift"
        />

        {/* GPU-composited sweeping luminous color sheen (skipped on tiny <=30px avatars for max speed) */}
        {!isMini && (
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect
              x="60"
              y="-20"
              width="74"
              height="240"
              fill={`url(#${shimmerId})`}
              className="frost-skin-shimmer-band"
            />
          </g>
        )}

        {/* Breathing luminous inner core */}
        <path
          d="M100 18 C105 70 130 95 182 100 C130 105 105 130 100 182 C95 130 70 105 18 100 C70 95 95 70 100 18 Z"
          fill={`url(#${coreId})`}
          className="frost-skin-core-breathe"
        />

        {/* Custom skin texture / pattern clipped cleanly to star */}
        {!isMini && <SkinPatternOverlay pattern={activeSkin.pattern} clipId={clipId} />}

        {/* Crystalline bevel highlight & glowing rim */}
        <path
          d="M100 12 C106 68 132 94 188 100 C132 106 106 132 100 188 C94 132 68 106 12 100 C68 94 94 68 100 12 Z"
          fill={`url(#${sheenId})`}
          stroke={activeSkin.strokeColor}
          strokeWidth="1.6"
        />

      {/* Cute waving hand on the right side matching active Skin */}
      {wavingHand && (
        <g className="frost-hand-wave">
          <path
            d="M144 124 C156 121 168 111 174 96"
            stroke={`url(#${handGradId})`}
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="178"
            cy="88"
            rx="11"
            ry="13"
            transform="rotate(20 178 88)"
            fill={`url(#${handGradId})`}
            stroke={activeSkin.strokeColor}
            strokeWidth="1.4"
          />
          <ellipse
            cx="168"
            cy="88"
            rx="4.8"
            ry="7"
            transform="rotate(-28 168 88)"
            fill={`url(#${handGradId})`}
            stroke={activeSkin.strokeColor}
            strokeWidth="1.1"
          />
          <circle cx="179" cy="84" r="3" fill="#FFFFFF" opacity="0.5" />
        </g>
      )}

      {/* Expressive Cute Face Layer — deterministic SVG CSS transitions */}
      {face !== 'none' && (
        <g
          style={{
            transform: `translate(${lookX}px, ${lookY}px)`,
            transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Smoothly fading rosy cheeks */}
          <g
            style={{
              opacity: showRosyCheeks ? 0.58 : 0,
              transform: showRosyCheeks ? 'scale(1)' : 'scale(0.85)',
              transformOrigin: '100px 109px',
              transformBox: 'view-box',
              transition: FACE_TRANSITION,
            }}
          >
            <ellipse cx="75" cy="109" rx="7.5" ry="4.5" fill={activeSkin.cheekColor} />
            <ellipse cx="125" cy="109" rx="7.5" ry="4.5" fill={activeSkin.cheekColor} />
          </g>

          {!isSadMode && (
            <>
              {/* HAPPY / DEFAULT CUTE FACE */}
              <g style={faceLayerStyle(face === 'happy')}>
                <g
                  style={{
                    transform: blinking ? 'scaleY(0.12)' : 'scaleY(1)',
                    transformOrigin: '84px 95px',
                    transformBox: 'view-box',
                    transition: 'transform 140ms ease-in-out',
                  }}
                >
                  <ellipse cx="84" cy="95" rx="6.2" ry="7.6" fill="#220308" />
                  <circle cx="81.8" cy="92.2" r="2.3" fill="#FFFFFF" />
                  <circle cx="86.3" cy="97.8" r="1.1" fill="#FFFFFF" opacity="0.8" />
                </g>

                <g
                  style={{
                    transform: blinking ? 'scaleY(0.12)' : 'scaleY(1)',
                    transformOrigin: '116px 95px',
                    transformBox: 'view-box',
                    transition: 'transform 140ms ease-in-out',
                  }}
                >
                  <ellipse cx="116" cy="95" rx="6.2" ry="7.6" fill="#220308" />
                  <circle cx="113.8" cy="92.2" r="2.3" fill="#FFFFFF" />
                  <circle cx="118.3" cy="97.8" r="1.1" fill="#FFFFFF" opacity="0.8" />
                </g>

                <path
                  d="M91 108 Q100 117 109 108"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* JOYFUL LAUGHING / JUMPING FACE */}
              <g style={faceLayerStyle(face === 'joy')}>
                <path
                  d="M77 96 Q84 87 91 96"
                  stroke="#220308"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M109 96 Q116 87 123 96"
                  stroke="#220308"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path d="M89 105 Q100 121 111 105 Z" fill="#220308" />
                <path
                  d="M94 111 Q100 117 106 111"
                  stroke="#FF8FA3"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* PLAYFUL WINK FACE */}
              <g style={faceLayerStyle(face === 'wink')}>
                <ellipse cx="84" cy="95" rx="6.2" ry="7.6" fill="#220308" />
                <circle cx="81.8" cy="92.2" r="2.3" fill="#FFFFFF" />
                <circle cx="86.3" cy="97.8" r="1.1" fill="#FFFFFF" opacity="0.8" />

                <path
                  d="M110 96 Q116 89 122 96"
                  stroke="#220308"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M91 108 Q100 116 109 106"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* SILLY TONGUE-OUT FACE */}
              <g style={faceLayerStyle(face === 'tongue')}>
                <path
                  d="M78 96 Q84 89 90 96"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <ellipse cx="116" cy="95" rx="6.2" ry="7.6" fill="#220308" />
                <circle cx="113.8" cy="92.2" r="2.3" fill="#FFFFFF" />

                <path
                  d="M90 107 Q100 114 110 107"
                  stroke="#220308"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M96 111 C96 121 105 121 105 111 Z"
                  fill="#FF8FA3"
                  stroke="#220308"
                  strokeWidth="2.2"
                />
              </g>

              {/* DIZZY AFTER TORNADO SPIN */}
              <g style={faceLayerStyle(face === 'dizzy')}>
                <circle cx="84" cy="95" r="7" stroke="#220308" strokeWidth="3" fill="#FFF2F4" />
                <circle cx="86" cy="93" r="2.6" fill="#220308" />

                <circle cx="116" cy="95" r="5.5" stroke="#220308" strokeWidth="3" fill="#FFF2F4" />
                <circle cx="114.5" cy="97" r="2.2" fill="#220308" />

                <path
                  d="M90 111 Q95 107 100 111 T110 111"
                  stroke="#220308"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* EXCITED SURPRISED FACE (MID-FLIP) */}
              <g style={faceLayerStyle(face === 'surprised')}>
                <ellipse cx="84" cy="94" rx="6.6" ry="8.2" fill="#220308" />
                <circle cx="81.6" cy="91" r="2.5" fill="#FFFFFF" />

                <ellipse cx="116" cy="94" rx="6.6" ry="8.2" fill="#220308" />
                <circle cx="113.6" cy="91" r="2.5" fill="#FFFFFF" />

                <ellipse cx="100" cy="111" rx="4.8" ry="6" fill="#220308" />
              </g>

              {/* HEART EYES (LOVES FOOD / PETTING) */}
              <g style={faceLayerStyle(face === 'heartEyes')}>
                <path
                  d="M84 102 C78 97 75 93 77.5 89.5 C79.5 87 82.8 88 84 91 C85.2 88 88.5 87 90.5 89.5 C93 93 90 97 84 102 Z"
                  fill="#FFF0F3"
                  stroke="#220308"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M116 102 C110 97 107 93 109.5 89.5 C111.5 87 114.8 88 116 91 C117.2 88 120.5 87 122.5 89.5 C125 93 122 97 116 102 Z"
                  fill="#FFF0F3"
                  stroke="#220308"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M90 108 Q100 118 110 108"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* SLEEPY / COZY DOZING */}
              <g style={faceLayerStyle(face === 'sleepy')}>
                <path
                  d="M77 96 Q84 101 91 96"
                  stroke="#220308"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M109 96 Q116 101 123 96"
                  stroke="#220308"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <ellipse cx="100" cy="110" rx="4" ry="4.5" fill="#220308" />
                <text
                  x="128"
                  y="80"
                  fill="#FFE4E8"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="sans-serif"
                >
                  z
                </text>
                <text
                  x="138"
                  y="70"
                  fill="#FFE4E8"
                  fontSize="16"
                  fontWeight="700"
                  fontFamily="sans-serif"
                  opacity="0.85"
                >
                  Z
                </text>
              </g>

              {/* SPARKLE STARRY EYES */}
              <g style={faceLayerStyle(face === 'sparkle')}>
                <path
                  d="M84 86 L86.4 92.6 L93 95 L86.4 97.4 L84 104 L81.6 97.4 L75 95 L81.6 92.6 Z"
                  fill="#FFFBEB"
                  stroke="#220308"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M116 86 L118.4 92.6 L125 95 L118.4 97.4 L116 104 L113.6 97.4 L107 95 L113.6 92.6 Z"
                  fill="#FFFBEB"
                  stroke="#220308"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M90 107 Q100 119 110 107"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* COOL SHADES EMOTE */}
              <g style={faceLayerStyle(face === 'cool')}>
                <rect x="72" y="88" width="24" height="14" rx="5" fill="#140407" stroke="#FFE4E8" strokeWidth="1.8" />
                <rect x="104" y="88" width="24" height="14" rx="5" fill="#140407" stroke="#FFE4E8" strokeWidth="1.8" />
                <line x1="96" y1="93" x2="104" y2="93" stroke="#140407" strokeWidth="3.2" />
                <line x1="77" y1="91" x2="82" y2="98" stroke="#FFFFFF" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
                <line x1="109" y1="91" x2="114" y2="98" stroke="#FFFFFF" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
                <path
                  d="M93 110 Q101 115 110 108"
                  stroke="#220308"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* CHEWING FOOD FACE */}
              <g style={faceLayerStyle(face === 'chewing')}>
                <path
                  d="M78 96 Q84 89 90 96"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M110 96 Q116 89 122 96"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="80" cy="110" r="6" fill="#FF8FA3" opacity="0.7" />
                <circle cx="120" cy="110" r="6" fill="#FF8FA3" opacity="0.7" />
                <path
                  d="M91 109 Q95.5 114 100 109 Q104.5 114 109 109"
                  stroke="#220308"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* YUM / DELICIOUS LICKING LIPS */}
              <g style={faceLayerStyle(face === 'yum')}>
                <path
                  d="M77 95 Q84 87 91 95"
                  stroke="#220308"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M109 95 Q116 87 123 95"
                  stroke="#220308"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M89 107 Q100 116 111 107"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M103 111 C106 119 113 117 110 109 Z"
                  fill="#FF8FA3"
                  stroke="#220308"
                  strokeWidth="2"
                />
              </g>

              {/* EAGER OPEN MOUTH WHEN FOOD HOVERS OVER FROST */}
              <g style={faceLayerStyle(face === 'eager')}>
                <ellipse cx="83" cy="92" rx="7" ry="8.5" fill="#220308" />
                <circle cx="80.5" cy="88.8" r="2.8" fill="#FFFFFF" />
                <circle cx="85.8" cy="95" r="1.4" fill="#FFFFFF" />

                <ellipse cx="117" cy="92" rx="7" ry="8.5" fill="#220308" />
                <circle cx="114.5" cy="88.8" r="2.8" fill="#FFFFFF" />
                <circle cx="119.8" cy="95" r="1.4" fill="#FFFFFF" />

                <ellipse cx="100" cy="112" rx="9" ry="10.5" fill="#220308" />
                <ellipse cx="100" cy="117" rx="5.5" ry="4" fill="#FF8FA3" />
              </g>
            </>
          )}

          {isSadMode && (
            <>
              <g style={faceLayerStyle(face === 'sad')}>
                <path
                  d="M77 86 Q83 84 89 81"
                  stroke="#2A050B"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M123 86 Q117 84 111 81"
                  stroke="#2A050B"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />

                <g
                  style={{
                    transform: blinking ? 'scaleY(0.12)' : 'scaleY(1)',
                    transformOrigin: '84px 96px',
                    transformBox: 'view-box',
                    transition: 'transform 140ms ease-in-out',
                  }}
                >
                  <ellipse cx="84" cy="96" rx="6.4" ry="7.4" fill="#220308" />
                  <circle cx="81.6" cy="93.2" r="2.4" fill="#FFFFFF" />
                  <ellipse cx="85.8" cy="100.8" rx="2.6" ry="1.6" fill="#BAE6FD" opacity="0.92" />
                </g>

                <g
                  style={{
                    transform: blinking ? 'scaleY(0.12)' : 'scaleY(1)',
                    transformOrigin: '116px 96px',
                    transformBox: 'view-box',
                    transition: 'transform 140ms ease-in-out',
                  }}
                >
                  <ellipse cx="116" cy="96" rx="6.4" ry="7.4" fill="#220308" />
                  <circle cx="113.6" cy="93.2" r="2.4" fill="#FFFFFF" />
                  <ellipse cx="114.2" cy="100.8" rx="2.6" ry="1.6" fill="#BAE6FD" opacity="0.92" />
                </g>

                <path
                  d="M77 104 C75 107.5 75.5 110 77.5 110 C79.5 110 80 107.5 78 104 Z"
                  fill="#CBEBFF"
                  opacity="0.9"
                />

                <path
                  d="M93 114 Q100 108 107 114"
                  stroke="#220308"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              <g style={faceLayerStyle(face === 'strain')}>
                <path
                  d="M78 91 L88 96 L78 101"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M122 91 L112 96 L122 101"
                  stroke="#220308"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M93 113 Q100 109 107 113"
                  stroke="#220308"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </>
          )}
        </g>
      )}

        {/* Front clothing layer (T-shirts, jackets, accessories, hats) */}
        <FrostFrontClothingLayer cosmetics={cosmetics} />
      </svg>
    </span>
  );
}
