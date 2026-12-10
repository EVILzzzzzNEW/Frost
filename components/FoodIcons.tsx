'use client';

import { useId } from 'react';
import type { FoodId } from '@/lib/frost-catalog';

interface FoodIconProps {
  foodId: FoodId;
  size?: number;
  className?: string;
}

export default function FoodIcon({
  foodId,
  size = 64,
  className = '',
}: FoodIconProps) {
  const uid = useId().replace(/:/g, '');

  if (foodId === 'glacier-berry') {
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
          <radialGradient id={`gb-body-${uid}`} cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FF94B2" />
            <stop offset="35%" stopColor="#EF233C" />
            <stop offset="78%" stopColor="#9E0B22" />
            <stop offset="100%" stopColor="#4A0412" />
          </radialGradient>
          <linearGradient id={`gb-frost-${uid}`} x1="20%" y1="15%" x2="80%" y2="85%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id={`gb-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6EE7B7" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
        </defs>
        {/* Ambient shadow */}
        <ellipse cx="48" cy="84" rx="24" ry="5.5" fill="#000000" opacity="0.45" />
        {/* Stem & frosted mint leaves */}
        <path d="M48 27 C48 18 53 13 58 12" stroke="#5EEAD4" strokeWidth="3.2" strokeLinecap="round" />
        <path
          d="M47 26 C35 16 22 19 20 27 C29 31 39 30 47 26 Z"
          fill={`url(#gb-leaf-${uid})`}
          stroke="#A7F3D0"
          strokeWidth="1.2"
        />
        <path
          d="M49 26 C60 15 74 18 76 26 C67 30 57 30 49 26 Z"
          fill={`url(#gb-leaf-${uid})`}
          stroke="#A7F3D0"
          strokeWidth="1.2"
        />
        <path d="M26 25 Q37 23 45 26" stroke="#D1FAE5" strokeWidth="1" opacity="0.7" />
        <path d="M70 25 Q59 23 51 26" stroke="#D1FAE5" strokeWidth="1" opacity="0.7" />

        {/* Ruby berry main faceted body */}
        <path
          d="M48 25 C66 25 76 38 73 56 C70 72 58 81 48 82 C38 81 26 72 23 56 C20 38 30 25 48 25 Z"
          fill={`url(#gb-body-${uid})`}
          stroke="#FF8FA3"
          strokeWidth="1.4"
        />
        {/* Textured drupelet dimples & seeds */}
        <circle cx="37" cy="48" r="2.2" fill="#FFE4E9" opacity="0.85" />
        <circle cx="52" cy="44" r="2.1" fill="#FFE4E9" opacity="0.82" />
        <circle cx="62" cy="54" r="2" fill="#FFE4E9" opacity="0.75" />
        <circle cx="44" cy="60" r="2.2" fill="#FFE4E9" opacity="0.82" />
        <circle cx="56" cy="67" r="1.9" fill="#FFE4E9" opacity="0.72" />
        <circle cx="35" cy="64" r="1.8" fill="#FFE4E9" opacity="0.65" />

        {/* Glossy icy frost glaze cap */}
        <path
          d="M27 42 C30 30 39 25 48 25 C58 25 67 30 70 43 C63 39 59 47 52 44 C46 41 42 48 36 45 C32 43 29 45 27 42 Z"
          fill={`url(#gb-frost-${uid})`}
        />
        {/* Specular highlight */}
        <ellipse cx="36" cy="39" rx="6.5" ry="11" transform="rotate(-18 36 39)" fill="#FFFFFF" opacity="0.45" />
        <circle cx="64" cy="36" r="2.6" fill="#E0F2FE" opacity="0.85" />
        {/* Tiny ice crystal sparkles */}
        <path d="M18 46 L20 41 L22 46 L27 48 L22 50 L20 55 L18 50 L13 48 Z" fill="#BAE6FD" />
        <path d="M77 64 L78.5 60 L80 64 L84 65.5 L80 67 L78.5 71 L77 67 L73 65.5 Z" fill="#E0F2FE" />
      </svg>
    );
  }

  if (foodId === 'snowflake-cookie') {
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
          <radialGradient id={`sc-dough-${uid}`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="45%" stopColor="#D97706" />
            <stop offset="85%" stopColor="#92400E" />
            <stop offset="100%" stopColor="#5C2307" />
          </radialGradient>
          <linearGradient id={`sc-icing-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>
        </defs>
        <ellipse cx="48" cy="84" rx="28" ry="5.5" fill="#000000" opacity="0.45" />
        {/* Baked scalloped golden cookie edge */}
        <circle
          cx="48"
          cy="48"
          r="33"
          fill={`url(#sc-dough-${uid})`}
          stroke="#FBBF24"
          strokeWidth="1.6"
        />
        {/* Baked biscuit texture crumbs & dark toasted speckles */}
        <circle cx="28" cy="34" r="3" fill="#78350F" opacity="0.65" />
        <circle cx="67" cy="32" r="2.6" fill="#78350F" opacity="0.65" />
        <circle cx="71" cy="59" r="3.2" fill="#78350F" opacity="0.65" />
        <circle cx="30" cy="66" r="2.8" fill="#78350F" opacity="0.65" />
        <circle cx="46" cy="74" r="2.2" fill="#78350F" opacity="0.55" />
        <circle cx="23" cy="51" r="2.1" fill="#FDE68A" opacity="0.45" />

        {/* Frosted sugar glaze pool */}
        <circle cx="48" cy="48" r="25" fill="#E0F2FE" opacity="0.22" />
        {/* Piped intricate royal icing snowflake */}
        <g stroke={`url(#sc-icing-${uid})`} strokeWidth="3.4" strokeLinecap="round">
          <line x1="48" y1="22" x2="48" y2="74" />
          <line x1="25.5" y1="35" x2="70.5" y2="61" />
          <line x1="70.5" y1="35" x2="25.5" y2="61" />
        </g>
        <g stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round">
          <path d="M43 27 L48 32 L53 27" />
          <path d="M43 69 L48 64 L53 69" />
          <path d="M29 42 L35 40 L33 34" />
          <path d="M67 54 L61 56 L63 62" />
          <path d="M63 34 L61 40 L67 42" />
          <path d="M33 62 L35 56 L29 54" />
        </g>
        {/* Ruby sugar pearl center & pearls */}
        <circle cx="48" cy="48" r="6" fill="#EF233C" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="46.5" cy="46.5" r="1.8" fill="#FFD6DC" />
        <circle cx="48" cy="22" r="2.5" fill="#FFFFFF" />
        <circle cx="48" cy="74" r="2.5" fill="#FFFFFF" />
        <circle cx="25.5" cy="35" r="2.5" fill="#FFFFFF" />
        <circle cx="70.5" cy="61" r="2.5" fill="#FFFFFF" />
        <circle cx="70.5" cy="35" r="2.5" fill="#FFFFFF" />
        <circle cx="25.5" cy="61" r="2.5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (foodId === 'crimson-ramen') {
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
          <linearGradient id={`cr-bowl-${uid}`} x1="15%" y1="35%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#3F151D" />
            <stop offset="50%" stopColor="#1B0A0E" />
            <stop offset="100%" stopColor="#090406" />
          </linearGradient>
          <radialGradient id={`cr-broth-${uid}`} cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#FF595E" />
            <stop offset="55%" stopColor="#DC143C" />
            <stop offset="100%" stopColor="#7F091A" />
          </radialGradient>
        </defs>
        <ellipse cx="48" cy="84" rx="25" ry="5" fill="#000000" opacity="0.48" />
        {/* Rising fragrant steam wisps */}
        <path d="M34 26 Q30 19 35 13" stroke="#FFD6DE" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        <path d="M48 23 Q44 15 50 9" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
        <path d="M62 27 Q58 20 63 14" stroke="#FFD6DE" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />

        {/* Chopsticks resting at angle */}
        <line x1="56" y1="16" x2="85" y2="39" stroke="#FBBF24" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="50" y1="20" x2="82" y2="45" stroke="#D97706" strokeWidth="3.4" strokeLinecap="round" />

        {/* Nori seaweed sheet */}
        <path d="M22 33 L35 28 L39 46 L23 48 Z" fill="#14291E" stroke="#2D5A43" strokeWidth="1.2" />

        {/* Bowl rim & broth */}
        <ellipse cx="48" cy="48" rx="33" ry="13" fill="#2A0E14" stroke="#EF233C" strokeWidth="2" />
        <ellipse cx="48" cy="48" rx="29" ry="10.5" fill={`url(#cr-broth-${uid})`} />

        {/* Golden wavy ramen noodles */}
        <path d="M28 49 Q34 43 40 49 T52 49 T64 49" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M31 53 Q37 47 43 53 T55 53 T65 52" stroke="#FCD34D" strokeWidth="2.6" strokeLinecap="round" fill="none" />

        {/* Soft-boiled egg half */}
        <ellipse cx="37" cy="45" rx="7.5" ry="5.5" fill="#FFFBEB" stroke="#E5E7EB" strokeWidth="1" />
        <ellipse cx="37.5" cy="45.5" rx="4" ry="3" fill="#F59E0B" />
        <circle cx="36.2" cy="44.5" r="1.1" fill="#FEF3C7" />

        {/* Narutomaki fish cake with pink swirl */}
        <circle cx="58" cy="45" r="6.5" fill="#FFFFFF" stroke="#FDA4AF" strokeWidth="1.2" />
        <path
          d="M58 45 C58 43 61 43 61 45 C61 47.5 55.5 47.5 55.5 44.5 C55.5 41.5 62.5 41.5 62.5 45.5"
          stroke="#FB7185"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />

        {/* Green scallions */}
        <circle cx="48" cy="43" r="2" fill="#4ADE80" />
        <circle cx="45" cy="51" r="1.8" fill="#22C55E" />
        <circle cx="53" cy="52" r="1.7" fill="#4ADE80" />

        {/* Ceramic bowl exterior with crimson stripe */}
        <path
          d="M15 48 C15 70 29 80 48 80 C67 80 81 70 81 48 C72 56 61 58.5 48 58.5 C35 58.5 24 56 15 48 Z"
          fill={`url(#cr-bowl-${uid})`}
          stroke="#EF233C"
          strokeWidth="1.5"
        />
        <path d="M22 63 Q48 70 74 63" stroke="#EF233C" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <rect x="37" y="78" width="22" height="5" rx="2" fill="#240A10" stroke="#EF233C" strokeWidth="1.2" />
      </svg>
    );
  }

  if (foodId === 'frosty-sundae') {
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
          <linearGradient id={`fs-glass-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.82" />
          </linearGradient>
          <radialGradient id={`fs-scoop1-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#38BDF8" />
          </radialGradient>
          <radialGradient id={`fs-scoop2-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE4EC" />
            <stop offset="60%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#BE185D" />
          </radialGradient>
        </defs>
        <ellipse cx="48" cy="86" rx="20" ry="4.5" fill="#000000" opacity="0.45" />
        {/* Wafer stick */}
        <path d="M58 34 L73 14 L78 18 L63 38 Z" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />
        <line x1="63" y1="27" x2="68" y2="31" stroke="#92400E" strokeWidth="1.5" />
        <line x1="67" y1="21" x2="72" y2="25" stroke="#92400E" strokeWidth="1.5" />

        {/* Ice cream scoops */}
        <circle cx="38" cy="40" r="14" fill={`url(#fs-scoop2-${uid})`} />
        <circle cx="58" cy="40" r="13.5" fill={`url(#fs-scoop1-${uid})`} />
        <circle cx="48" cy="30" r="14.5" fill={`url(#fs-scoop1-${uid})`} />

        {/* Ruby berry syrup drizzle */}
        <path
          d="M36 27 C39 20 57 20 60 28 C57 32 54 27 51 32 C48 36 45 27 41 33 C38 35 37 30 36 27 Z"
          fill="#EF233C"
        />
        {/* Whipped swirl & cherry on top */}
        <circle cx="48" cy="15" r="5.5" fill="#FF2A44" stroke="#FFB3BE" strokeWidth="1.2" />
        <circle cx="46.3" cy="13.5" r="1.6" fill="#FFFFFF" opacity="0.9" />
        <path d="M49 10 C51 6 55 5 57 6" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" />

        {/* Rainbow frost sprinkles */}
        <rect x="42" y="29" width="4" height="1.8" rx="0.9" transform="rotate(24 42 29)" fill="#FDE047" />
        <rect x="53" y="31" width="4" height="1.8" rx="0.9" transform="rotate(-30 53 31)" fill="#34D399" />
        <rect x="34" y="39" width="4" height="1.8" rx="0.9" transform="rotate(-15 34 39)" fill="#FFFFFF" />

        {/* Crystal parfait glass */}
        <path
          d="M23 44 L73 44 L61 68 C58 72 54 74 48 74 C42 74 38 72 35 68 Z"
          fill={`url(#fs-glass-${uid})`}
          stroke="#BAE6FD"
          strokeWidth="1.8"
        />
        {/* Layered parfait stripes inside glass */}
        <path d="M29 52 Q48 56 67 52 L64 59 Q48 63 32 59 Z" fill="#F472B6" opacity="0.55" />
        <path d="M33 61 Q48 65 63 61 L59 68 Q48 71 37 68 Z" fill="#E0F2FE" opacity="0.65" />
        {/* Stem & glass foot */}
        <rect x="45" y="73" width="6" height="9" fill="#BAE6FD" />
        <ellipse cx="48" cy="83" rx="16" ry="3.8" fill="#7DD3FC" stroke="#E0F2FE" strokeWidth="1.4" />
        {/* Glass reflection */}
        <path d="M29 47 L38 66" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
      </svg>
    );
  }

  if (foodId === 'ember-pizza') {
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
          <linearGradient id={`ep-crust-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={`ep-cheese-${uid}`} x1="20%" y1="15%" x2="80%" y2="85%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <ellipse cx="48" cy="84" rx="26" ry="5" fill="#000000" opacity="0.45" />
        {/* Golden puffy crust top */}
        <path
          d="M18 26 C34 15 62 15 78 26 C81 29 80 35 75 37 C60 28 36 28 21 37 C16 35 15 29 18 26 Z"
          fill={`url(#ep-crust-${uid})`}
          stroke="#FDE68A"
          strokeWidth="1.4"
        />
        {/* Crispy slice triangle with melted cheese drips */}
        <path
          d="M21 34 C36 27 60 27 75 34 L50 82 C49 84 47 84 46 82 Z"
          fill="#DC2626"
        />
        <path
          d="M23 35 C37 29 59 29 73 35 L66 49 C64 54 61 48 59 54 L50 80 C49 82 47 82 46 80 L36 56 C33 51 30 56 28 49 Z"
          fill={`url(#ep-cheese-${uid})`}
          stroke="#FEF9C3"
          strokeWidth="1.2"
        />
        {/* Melted cheese pull droplets */}
        <path d="M62 56 C62 63 67 63 67 56 C67 53 64.5 50 64.5 50 C64.5 50 62 53 62 56 Z" fill="#FDE047" />
        <path d="M29 53 C29 59 33.5 59 33.5 53 C33.5 50.5 31.2 48 31.2 48 C31.2 48 29 50.5 29 53 Z" fill="#FACC15" />

        {/* Glossy pepperoni slices */}
        <circle cx="40" cy="43" r="6.8" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
        <circle cx="38" cy="41" r="1.4" fill="#FEE2E2" opacity="0.7" />
        <circle cx="42" cy="45" r="1.1" fill="#FEE2E2" opacity="0.6" />

        <circle cx="57" cy="44" r="6.2" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
        <circle cx="55" cy="42" r="1.3" fill="#FEE2E2" opacity="0.7" />

        <circle cx="48" cy="60" r="6.4" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.2" />
        <circle cx="46" cy="58" r="1.4" fill="#FEE2E2" opacity="0.7" />

        {/* Fresh basil leaves & ember herbs */}
        <path d="M47 47 C51 44 55 46 53 50 C50 51 47 49 47 47 Z" fill="#22C55E" stroke="#86EFAC" strokeWidth="0.9" />
        <path d="M38 55 C41 52 44 54 42 57 C40 58 38 56 38 55 Z" fill="#16A34A" stroke="#86EFAC" strokeWidth="0.8" />
        <circle cx="48" cy="72" r="2.2" fill="#FFFBEB" opacity="0.7" />
      </svg>
    );
  }

  // royal-cake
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
        <linearGradient id={`rc-sponge-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9D174D" />
          <stop offset="50%" stopColor="#881337" />
          <stop offset="100%" stopColor="#4C0519" />
        </linearGradient>
        <linearGradient id={`rc-glaze-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF8FA3" />
          <stop offset="45%" stopColor="#EF233C" />
          <stop offset="100%" stopColor="#9E0B22" />
        </linearGradient>
        <linearGradient id={`rc-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <ellipse cx="48" cy="84" rx="31" ry="6" fill="#000000" opacity="0.5" />
      {/* Golden plate */}
      <ellipse cx="48" cy="79" rx="32" ry="7" fill={`url(#rc-gold-${uid})`} stroke="#FEF9C3" strokeWidth="1.2" />

      {/* Two-tier red velvet royal cake */}
      <rect x="21" y="54" width="54" height="23" rx="6" fill={`url(#rc-sponge-${uid})`} stroke="#FDA4AF" strokeWidth="1.2" />
      {/* Cream filling stripe */}
      <rect x="21" y="64" width="54" height="4.5" fill="#FFF1F2" opacity="0.92" />

      {/* Upper tier */}
      <rect x="29" y="34" width="38" height="21" rx="5" fill={`url(#rc-sponge-${uid})`} stroke="#FDA4AF" strokeWidth="1.2" />
      <rect x="29" y="43" width="38" height="3.8" fill="#FFF1F2" opacity="0.92" />

      {/* Glossy ruby crystal drip glaze */}
      <path
        d="M21 55 C21 52 24 51 28 51 L68 51 C72 51 75 52 75 55 L75 60 C71 60 70 65 67 65 C64 65 63 59 59 59 C55 59 54 66 50 66 C46 66 45 59 41 59 C37 59 36 65 32 65 C28 65 28 59 24 59 C22 59 21 58 21 55 Z"
        fill={`url(#rc-glaze-${uid})`}
      />
      <path
        d="M29 35 C29 32 32 31 35 31 L61 31 C64 31 67 32 67 35 L67 39 C63 39 62 43 59 43 C56 43 55 38 51 38 C47 38 46 44 42 44 C38 44 37 38 33 38 C30 38 29 37 29 35 Z"
        fill={`url(#rc-glaze-${uid})`}
      />

      {/* Golden royal crown topper */}
      <path
        d="M37 31 L35 19 L43 24 L48 14 L53 24 L61 19 L59 31 Z"
        fill={`url(#rc-gold-${uid})`}
        stroke="#FEF9C3"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="24" r="2.5" fill="#EF233C" stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="35" cy="18" r="2" fill="#FEF08A" />
      <circle cx="48" cy="13" r="2.3" fill="#FEF08A" />
      <circle cx="61" cy="18" r="2" fill="#FEF08A" />

      {/* Frosted sugar pearls & sparkle */}
      <circle cx="27" cy="76" r="2.2" fill="#FFF1F2" />
      <circle cx="35" cy="77" r="2.2" fill="#FFF1F2" />
      <circle cx="44" cy="77.5" r="2.2" fill="#FFF1F2" />
      <circle cx="52" cy="77.5" r="2.2" fill="#FFF1F2" />
      <circle cx="61" cy="77" r="2.2" fill="#FFF1F2" />
      <circle cx="69" cy="76" r="2.2" fill="#FFF1F2" />
      <path d="M77 25 L78.8 20 L80.6 25 L85.5 26.8 L80.6 28.6 L78.8 33.5 L77 28.6 L72 26.8 Z" fill="#FEF08A" />
    </svg>
  );
}
