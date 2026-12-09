'use client';

import { useId } from 'react';

export type MascotFace =
  | 'none'
  | 'happy'
  | 'joy'
  | 'wink'
  | 'tongue'
  | 'dizzy'
  | 'surprised'
  | 'sad'
  | 'strain';

interface FrostLogoProps {
  size?: number;
  face?: MascotFace;
  lookX?: number;
  lookY?: number;
  blinking?: boolean;
  glowIntensity?: 'subtle' | 'normal' | 'strong';
  className?: string;
}

const FACE_TRANSITION =
  'opacity 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1)';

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

export default function FrostLogo({
  size = 120,
  face = 'none',
  lookX = 0,
  lookY = 0,
  blinking = false,
  glowIntensity = 'normal',
  className = '',
}: FrostLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `frost-star-grad-${uid}`;
  const coreId = `frost-star-core-${uid}`;
  const sheenId = `frost-star-sheen-${uid}`;

  const glowStyle =
    glowIntensity === 'strong'
      ? 'drop-shadow(0 0 28px rgba(239, 35, 60, 0.78)) drop-shadow(0 0 60px rgba(220, 20, 48, 0.42))'
      : glowIntensity === 'subtle'
        ? 'drop-shadow(0 0 10px rgba(239, 35, 60, 0.58))'
        : 'drop-shadow(0 0 18px rgba(239, 35, 60, 0.68)) drop-shadow(0 0 36px rgba(200, 16, 46, 0.32))';

  const showRosyCheeks =
    face === 'happy' ||
    face === 'joy' ||
    face === 'wink' ||
    face === 'tongue' ||
    face === 'surprised';

  const isSadMode = face === 'sad' || face === 'strain';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ filter: glowStyle, overflow: 'visible' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="48%" r="54%" fx="50%" fy="46%">
          <stop offset="0%" stopColor="#FFB099" />
          <stop offset="22%" stopColor="#FF4D4D" />
          <stop offset="62%" stopColor="#E6192E" />
          <stop offset="100%" stopColor="#9E061A" />
        </radialGradient>

        <radialGradient id={coreId} cx="50%" cy="48%" r="36%">
          <stop offset="0%" stopColor="#FFD8C7" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#FF595E" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#E6192E" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={sheenId} x1="50%" y1="10%" x2="50%" y2="85%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Main 4-pointed concave red star matching the Frost brand logo */}
      <path
        d="M100 10 C106 68 132 94 190 100 C132 106 106 132 100 190 C94 132 68 106 10 100 C68 94 94 68 100 10 Z"
        fill={`url(#${gradId})`}
      />

      {/* Luminous warm coral inner core */}
      <path
        d="M100 18 C105 70 130 95 182 100 C130 105 105 130 100 182 C95 130 70 105 18 100 C70 95 95 70 100 18 Z"
        fill={`url(#${coreId})`}
      />

      {/* Subtle crystalline bevel highlight */}
      <path
        d="M100 12 C106 68 132 94 188 100 C132 106 106 132 100 188 C94 132 68 106 12 100 C68 94 94 68 100 12 Z"
        fill={`url(#${sheenId})`}
        stroke="rgba(255, 195, 195, 0.3)"
        strokeWidth="1.2"
      />

      {/* Expressive Cute Face Layer — deterministic SVG CSS transitions (zero SSR hydration mismatch) */}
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
            <ellipse cx="75" cy="109" rx="7.5" ry="4.5" fill="#FF9AA8" />
            <ellipse cx="125" cy="109" rx="7.5" ry="4.5" fill="#FF9AA8" />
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
            </>
          )}

          {isSadMode && (
            <>
              {/* CUTE SAD TEARY FACE (ABOUT / PROJECTS NOT FOUND) */}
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

              {/* STRAINING FACE WHEN TRYING TO JUMP AND FAILING */}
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
    </svg>
  );
}
