'use client';

import {
  getClothingById,
  type ClothingItemDef,
  type EquippedCosmetics,
} from '@/lib/frost-wardrobe';

interface LayerProps {
  cosmetics?: EquippedCosmetics;
}

/**
 * Back layer rendered behind Frost's star body (capes, cloaks, orbital back-arcs).
 */
export function FrostBackClothingLayer({ cosmetics }: LayerProps) {
  if (!cosmetics) return null;
  const jacket = getClothingById(cosmetics.jacket);
  const acc = getClothingById(cosmetics.accessory);

  return (
    <g pointerEvents="none">
      {/* Flowing capes / cloaks behind Frost */}
      {jacket && (jacket.id === 'jkt-royal-cape' || jacket.id === 'jkt-arcane-cloak') && (
        <g>
          <path
            d="M66 116 C50 132 42 156 46 174 C66 184 134 184 154 174 C158 156 150 132 134 116 Z"
            fill={jacket.primaryColor}
            stroke={jacket.secondaryColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {jacket.id === 'jkt-arcane-cloak' && (
            <>
              <circle cx="62" cy="158" r="2.2" fill={jacket.accentColor} opacity="0.9" />
              <circle cx="138" cy="160" r="2.2" fill={jacket.secondaryColor} opacity="0.9" />
              <path
                d="M54 168 Q100 178 146 168"
                stroke={jacket.secondaryColor}
                strokeWidth="1.6"
                strokeDasharray="4 4"
                fill="none"
                opacity="0.8"
              />
            </>
          )}
        </g>
      )}

      {/* Arcane orbital halo back-arc */}
      {acc?.id === 'acc-arcane-orbitals' && (
        <ellipse
          cx="100"
          cy="102"
          rx="84"
          ry="30"
          transform="rotate(-18 100 102)"
          stroke={acc.primaryColor}
          strokeWidth="1.8"
          strokeDasharray="5 5"
          fill="none"
          opacity="0.55"
        />
      )}
    </g>
  );
}

/**
 * Front clothing & accessory layer rendered over Frost's star body.
 */
export function FrostFrontClothingLayer({ cosmetics }: LayerProps) {
  if (!cosmetics) return null;
  const shirt = getClothingById(cosmetics.shirt);
  const jacket = getClothingById(cosmetics.jacket);
  const hat = getClothingById(cosmetics.hat);
  const acc = getClothingById(cosmetics.accessory);

  return (
    <g pointerEvents="none">
      {/* 1. T-SHIRT LAYER (sits cleanly over lower torso beneath smile) */}
      {shirt && (
        <g>
          {/* Main fitted tee torso + short flared sleeves */}
          <path
            d="M78 119 L61 128 L66 141 L77 137 L77 161 Q100 167 123 161 L123 137 L134 141 L139 128 L122 119 Q100 127 78 119 Z"
            fill={shirt.primaryColor}
            stroke="rgba(12, 8, 12, 0.55)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Crew collar trim */}
          <path
            d="M84 120 Q100 130 116 120"
            stroke={shirt.accentColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Unique design per T-shirt */}
          {shirt.id === 'tee-street-white' && (
            <>
              <line x1="78" y1="154" x2="122" y2="154" stroke={shirt.accentColor} strokeWidth="3.2" />
              <circle cx="100" cy="139" r="4.5" fill={shirt.accentColor} />
            </>
          )}
          {shirt.id === 'tee-frost-wave' && (
            <path
              d="M79 144 Q89 136 100 144 T121 144"
              stroke={shirt.accentColor}
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          )}
          {shirt.id === 'tee-crimson-varsity' && (
            <>
              <path d="M63 130 L74 126" stroke={shirt.secondaryColor} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M126 126 L137 130" stroke={shirt.secondaryColor} strokeWidth="3.2" strokeLinecap="round" />
              <path d="M94 137 L106 137 M100 137 L100 151" stroke={shirt.accentColor} strokeWidth="3" strokeLinecap="round" />
            </>
          )}
          {shirt.id === 'tee-emerald-striped' && (
            <>
              <line x1="78" y1="138" x2="122" y2="138" stroke={shirt.secondaryColor} strokeWidth="3.2" />
              <line x1="78" y1="146" x2="122" y2="146" stroke={shirt.accentColor} strokeWidth="2.4" />
            </>
          )}
          {shirt.id === 'tee-sakura-cloud' && (
            <g>
              <circle cx="94" cy="143" r="5" fill={shirt.secondaryColor} />
              <circle cx="101" cy="140" r="6" fill={shirt.secondaryColor} />
              <circle cx="108" cy="143" r="4.5" fill={shirt.secondaryColor} />
              <circle cx="101" cy="141" r="2" fill={shirt.accentColor} />
            </g>
          )}
          {shirt.id === 'tee-cyber-grid' && (
            <g opacity="0.9">
              <path d="M82 135 L118 135 M80 144 L120 144 M82 153 L118 153" stroke={shirt.secondaryColor} strokeWidth="1.5" />
              <path d="M90 131 L90 159 M100 131 L100 159 M110 131 L110 159" stroke={shirt.accentColor} strokeWidth="1.4" />
            </g>
          )}
          {shirt.id === 'tee-arcane-rune' && (
            <g>
              <path
                d="M100 132 L103 139 L110 142 L103 145 L100 152 L97 145 L90 142 L97 139 Z"
                fill={shirt.accentColor}
              />
              <circle cx="100" cy="142" r="11" stroke={shirt.secondaryColor} strokeWidth="1.4" strokeDasharray="3 3" fill="none" />
            </g>
          )}
        </g>
      )}

      {/* 2. JACKET LAYER (open-front lapels or royal mantle clasp so T-shirt can peek through!) */}
      {jacket && (
        <g>
          {jacket.id === 'jkt-royal-cape' || jacket.id === 'jkt-arcane-cloak' ? (
            <g>
              {/* Shoulder mantle collar + golden front clasp */}
              <path
                d="M66 116 Q100 132 134 116 L130 129 Q100 142 70 129 Z"
                fill={jacket.primaryColor}
                stroke={jacket.secondaryColor}
                strokeWidth="2.2"
              />
              <circle cx="100" cy="129" r="6" fill={jacket.accentColor} stroke={jacket.secondaryColor} strokeWidth="1.8" />
              <circle cx="100" cy="129" r="2.2" fill={jacket.primaryColor} />
            </g>
          ) : (
            <g>
              {/* Left & Right Jacket Panels with sleeves & stylish open front */}
              <path
                d="M78 117 L56 128 L61 146 L73 142 L73 163 L93 164 L93 128 Z"
                fill={jacket.primaryColor}
                stroke="rgba(10, 8, 12, 0.65)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M122 117 L144 128 L139 146 L127 142 L127 163 L107 164 L107 128 Z"
                fill={jacket.primaryColor}
                stroke="rgba(10, 8, 12, 0.65)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Jacket collar lapels */}
              <path
                d="M77 117 L93 129 L84 134 L73 123 Z"
                fill={jacket.secondaryColor}
                stroke="rgba(10, 8, 12, 0.5)"
                strokeWidth="1.4"
              />
              <path
                d="M123 117 L107 129 L116 134 L127 123 Z"
                fill={jacket.secondaryColor}
                stroke="rgba(10, 8, 12, 0.5)"
                strokeWidth="1.4"
              />
              {/* Zipper / trim accent */}
              <line x1="93" y1="130" x2="93" y2="162" stroke={jacket.accentColor} strokeWidth="2.2" strokeLinecap="round" />
              <line x1="107" y1="130" x2="107" y2="162" stroke={jacket.accentColor} strokeWidth="2.2" strokeLinecap="round" />

              {/* Arctic Parka fluffy fur trim */}
              {jacket.id === 'jkt-arctic-parka' && (
                <path
                  d="M72 117 Q82 128 93 128 M128 117 Q118 128 107 128"
                  stroke={jacket.secondaryColor}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {/* Cyber neon LED piping */}
              {jacket.id === 'jkt-cyber-trench' && (
                <>
                  <path d="M58 132 L71 138" stroke={jacket.secondaryColor} strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M142 132 L129 138" stroke={jacket.secondaryColor} strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="83" cy="147" r="2.5" fill={jacket.accentColor} />
                  <circle cx="117" cy="147" r="2.5" fill={jacket.accentColor} />
                </>
              )}

              {/* Varsity sleeve cuffs */}
              {jacket.id === 'jkt-crimson-varsity' && (
                <>
                  <line x1="60" y1="143" x2="72" y2="139" stroke={jacket.secondaryColor} strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="140" y1="143" x2="128" y2="139" stroke={jacket.secondaryColor} strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="83" cy="142" r="3" fill={jacket.accentColor} />
                </>
              )}
            </g>
          )}
        </g>
      )}

      {/* 3. ACCESSORIES LAYER */}
      {acc && (
        <g>
          {acc.id === 'acc-winter-scarf' && (
            <g>
              <path
                d="M74 118 Q100 130 126 118 L128 128 Q100 140 72 128 Z"
                fill={acc.primaryColor}
                stroke="rgba(15, 6, 10, 0.55)"
                strokeWidth="1.8"
              />
              <path
                d="M114 124 L124 122 L129 150 L117 152 Z"
                fill={acc.primaryColor}
                stroke="rgba(15, 6, 10, 0.55)"
                strokeWidth="1.8"
              />
              <line x1="84" y1="122" x2="84" y2="131" stroke={acc.secondaryColor} strokeWidth="3" />
              <line x1="100" y1="125" x2="100" y2="134" stroke={acc.secondaryColor} strokeWidth="3" />
              <line x1="117" y1="138" x2="127" y2="136" stroke={acc.secondaryColor} strokeWidth="3" />
            </g>
          )}

          {acc.id === 'acc-bowtie' && (
            <g>
              <path
                d="M100 122 L83 114 L83 130 Z"
                fill={acc.primaryColor}
                stroke={acc.secondaryColor}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M100 122 L117 114 L117 130 Z"
                fill={acc.primaryColor}
                stroke={acc.secondaryColor}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="100" cy="122" r="4.5" fill={acc.accentColor} stroke={acc.secondaryColor} strokeWidth="1.5" />
            </g>
          )}

          {acc.id === 'acc-gold-chain' && (
            <g>
              <path
                d="M79 119 Q100 138 121 119"
                stroke={acc.primaryColor}
                strokeWidth="4.2"
                strokeDasharray="4 2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M100 129 L102.6 135 L109 137 L102.6 139 L100 145 L97.4 139 L91 137 L97.4 135 Z"
                fill={acc.accentColor}
                stroke={acc.secondaryColor}
                strokeWidth="1.5"
              />
            </g>
          )}

          {acc.id === 'acc-star-shades' && (
            <g>
              <path
                d="M84 82 L88 90 L97 92 L90 97 L92 106 L84 101 L76 106 L78 97 L71 92 L80 90 Z"
                fill={acc.primaryColor}
                stroke={acc.secondaryColor}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M116 82 L120 90 L129 92 L122 97 L124 106 L116 101 L108 106 L110 97 L103 92 L112 90 Z"
                fill={acc.primaryColor}
                stroke={acc.secondaryColor}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <line x1="95" y1="93" x2="105" y2="93" stroke={acc.accentColor} strokeWidth="2.8" />
            </g>
          )}

          {acc.id === 'acc-cyber-visor' && (
            <g>
              <path
                d="M68 89 Q100 84 132 89 L129 103 Q100 107 71 103 Z"
                fill={acc.primaryColor}
                fillOpacity="0.45"
                stroke={acc.accentColor}
                strokeWidth="2.2"
              />
              <line x1="75" y1="95" x2="125" y2="95" stroke={acc.secondaryColor} strokeWidth="1.8" opacity="0.85" />
            </g>
          )}

          {acc.id === 'acc-arcane-orbitals' && (
            <g>
              <path
                d="M36 74 L40 66 L44 74 L40 82 Z"
                fill={acc.primaryColor}
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <path
                d="M156 124 L160 116 L164 124 L160 132 Z"
                fill={acc.secondaryColor}
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <circle cx="156" cy="64" r="5" fill={acc.accentColor} stroke="#FFFFFF" strokeWidth="1.2" />
            </g>
          )}
        </g>
      )}

      {/* 4. HATS LAYER (perched cleanly on top of Frost's upper point) */}
      {hat && (
        <g>
          {hat.id === 'hat-cozy-beanie' && (
            <g>
              <circle cx="100" cy="24" r="8" fill={hat.secondaryColor} />
              <path
                d="M72 62 C72 36 128 36 128 62 Z"
                fill={hat.primaryColor}
                stroke="rgba(15, 6, 10, 0.55)"
                strokeWidth="2"
              />
              <rect
                x="69"
                y="57"
                width="62"
                height="11"
                rx="5"
                fill={hat.secondaryColor}
                stroke="rgba(15, 6, 10, 0.45)"
                strokeWidth="1.8"
              />
              <line x1="84" y1="58" x2="84" y2="67" stroke={hat.accentColor} strokeWidth="2" />
              <line x1="100" y1="58" x2="100" y2="67" stroke={hat.accentColor} strokeWidth="2" />
              <line x1="116" y1="58" x2="116" y2="67" stroke={hat.accentColor} strokeWidth="2" />
            </g>
          )}

          {hat.id === 'hat-street-cap' && (
            <g>
              <path
                d="M71 62 C72 39 128 39 129 62 Z"
                fill={hat.primaryColor}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.8"
              />
              <path
                d="M66 62 Q104 56 144 65 Q122 72 68 67 Z"
                fill={hat.secondaryColor}
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.6"
              />
              <circle cx="100" cy="51" r="4.5" fill={hat.accentColor} />
            </g>
          )}

          {hat.id === 'hat-bucket' && (
            <g>
              <path
                d="M76 59 L81 39 Q100 35 119 39 L124 59 Z"
                fill={hat.primaryColor}
                stroke="rgba(10, 20, 35, 0.5)"
                strokeWidth="1.8"
              />
              <path
                d="M62 64 Q100 54 138 64 Q100 72 62 64 Z"
                fill={hat.secondaryColor}
                stroke="rgba(10, 20, 35, 0.45)"
                strokeWidth="1.8"
              />
              <line x1="77" y1="54" x2="123" y2="54" stroke={hat.accentColor} strokeWidth="2.8" />
            </g>
          )}

          {hat.id === 'hat-headset' && (
            <g>
              <path
                d="M64 88 C62 42 138 42 136 88"
                stroke={hat.primaryColor}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M68 82 C68 48 132 48 132 82"
                stroke={hat.secondaryColor}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="55" y="79" width="13" height="26" rx="6" fill={hat.primaryColor} stroke={hat.secondaryColor} strokeWidth="2.2" />
              <rect x="132" y="79" width="13" height="26" rx="6" fill={hat.primaryColor} stroke={hat.secondaryColor} strokeWidth="2.2" />
              <circle cx="61.5" cy="92" r="3" fill={hat.accentColor} />
              <circle cx="138.5" cy="92" r="3" fill={hat.accentColor} />
            </g>
          )}

          {hat.id === 'hat-wizard' && (
            <g>
              <path
                d="M58 64 Q100 54 142 64 Q100 73 58 64 Z"
                fill={hat.primaryColor}
                stroke={hat.accentColor}
                strokeWidth="1.8"
              />
              <path
                d="M75 61 L96 14 L124 61 Z"
                fill={hat.primaryColor}
                stroke={hat.accentColor}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M77 56 Q100 52 122 56" stroke={hat.secondaryColor} strokeWidth="4" fill="none" />
              <circle cx="97" cy="36" r="3" fill={hat.secondaryColor} />
              <circle cx="107" cy="46" r="2.2" fill={hat.secondaryColor} />
            </g>
          )}

          {hat.id === 'hat-golden-crown' && (
            <g>
              <path
                d="M72 64 L68 38 L86 49 L100 31 L114 49 L132 38 L128 64 Z"
                fill={hat.primaryColor}
                stroke={hat.secondaryColor}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="100" cy="52" r="4" fill={hat.accentColor} />
              <circle cx="83" cy="54" r="2.8" fill="#38BDF8" />
              <circle cx="117" cy="54" r="2.8" fill="#38BDF8" />
              <line x1="73" y1="60" x2="127" y2="60" stroke="#FEF9C3" strokeWidth="2.2" />
            </g>
          )}

          {hat.id === 'hat-arcane-halo' && (
            <g>
              <ellipse
                cx="100"
                cy="26"
                rx="32"
                ry="8.5"
                stroke={hat.primaryColor}
                strokeWidth="4.2"
                fill="none"
              />
              <ellipse
                cx="100"
                cy="26"
                rx="32"
                ry="8.5"
                stroke={hat.accentColor}
                strokeWidth="1.6"
                strokeDasharray="6 6"
                fill="none"
              />
              <path
                d="M100 10 L103 18 L111 21 L103 24 L100 32 L97 24 L89 21 L97 18 Z"
                fill={hat.secondaryColor}
              />
            </g>
          )}
        </g>
      )}
    </g>
  );
}

/**
 * Clean standalone SVG preview of any single clothing item for Closet cards.
 */
export function ClothingPreviewSvg({
  item,
  size = 64,
}: {
  item: ClothingItemDef;
  size?: number;
}) {
  const mockCosmetics: EquippedCosmetics = {
    skin: 'classic-red',
    shirt: item.category === 'shirt' ? item.id : '',
    jacket: item.category === 'jacket' ? item.id : '',
    hat: item.category === 'hat' ? item.id : '',
    accessory: item.category === 'accessory' ? item.id : '',
  };

  // Crop viewBox tightly around the relevant clothing region so every icon looks big and crisp
  const viewBox =
    item.category === 'hat'
      ? '45 6 110 105'
      : item.category === 'shirt'
        ? '52 108 96 68'
        : item.category === 'jacket'
          ? '40 108 120 80'
          : item.id === 'acc-star-shades' || item.id === 'acc-cyber-visor'
            ? '58 72 84 44'
            : item.id === 'acc-arcane-orbitals'
              ? '14 42 172 110'
              : '64 106 72 54';

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ overflow: 'visible' }}
      aria-hidden="true"
    >
      <FrostBackClothingLayer cosmetics={mockCosmetics} />
      <FrostFrontClothingLayer cosmetics={mockCosmetics} />
    </svg>
  );
}
