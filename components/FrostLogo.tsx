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
  wavingHand = false,
  glowIntensity = 'normal',
  className = '',
}: FrostLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `frost-star-grad-${uid}`;
  const coreId = `frost-star-core-${uid}`;
  const sheenId = `frost-star-sheen-${uid}`;
  const handGradId = `frost-hand-grad-${uid}`;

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
    face === 'surprised' ||
    face === 'heartEyes' ||
    face === 'sparkle' ||
    face === 'chewing' ||
    face === 'yum' ||
    face === 'eager';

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

        <linearGradient id={handGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF8A80" />
          <stop offset="55%" stopColor="#EF233C" />
          <stop offset="100%" stopColor="#A40B1F" />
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

      {/* Cute waving red hand on the right side (CSS keyframe animation, zero SSR mismatch) */}
      {wavingHand && (
        <g className="frost-hand-wave">
          {/* Arm curving out from right flank */}
          <path
            d="M144 124 C156 121 168 111 174 96"
            stroke={`url(#${handGradId})`}
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          {/* Rounded mitten hand with cute thumb */}
          <ellipse
            cx="178"
            cy="88"
            rx="11"
            ry="13"
            transform="rotate(20 178 88)"
            fill={`url(#${handGradId})`}
            stroke="rgba(255, 200, 200, 0.45)"
            strokeWidth="1.4"
          />
          <ellipse
            cx="168"
            cy="88"
            rx="4.8"
            ry="7"
            transform="rotate(-28 168 88)"
            fill={`url(#${handGradId})`}
            stroke="rgba(255, 200, 200, 0.4)"
            strokeWidth="1.1"
          />
          {/* Tiny soft highlight on palm */}
          <circle cx="179" cy="84" r="3" fill="#FFD8C7" opacity="0.5" />
        </g>
      )}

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
                {/* Puffed chewing cheeks & cute munch mouth */}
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
