export type WardrobeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'arcane';

export type ClothingCategory = 'shirt' | 'jacket' | 'hat' | 'accessory';

export interface EquippedCosmetics {
  skin: string;
  shirt: string;
  jacket: string;
  hat: string;
  accessory: string;
}

export const DEFAULT_COSMETICS: EquippedCosmetics = {
  skin: 'classic-red',
  shirt: '',
  jacket: '',
  hat: '',
  accessory: '',
};

export interface RarityMeta {
  id: WardrobeRarity;
  label: string;
  rank: number;
  textClass: string;
  frameClass: string;
  accentHex: string;
  cornerHex: string;
}

export const RARITY_META: Record<WardrobeRarity, RarityMeta> = {
  common: {
    id: 'common',
    label: 'Common',
    rank: 1,
    textClass: 'text-slate-300',
    frameClass: 'frost-frame-common',
    accentHex: '#94A3B8',
    cornerHex: '#CBD5E1',
  },
  uncommon: {
    id: 'uncommon',
    label: 'Uncommon',
    rank: 2,
    textClass: 'text-emerald-300',
    frameClass: 'frost-frame-uncommon',
    accentHex: '#34D399',
    cornerHex: '#6EE7B7',
  },
  rare: {
    id: 'rare',
    label: 'Rare',
    rank: 3,
    textClass: 'text-sky-300',
    frameClass: 'frost-frame-rare',
    accentHex: '#38BDF8',
    cornerHex: '#7DD3FC',
  },
  epic: {
    id: 'epic',
    label: 'Epic',
    rank: 4,
    textClass: 'text-purple-300',
    frameClass: 'frost-frame-epic',
    accentHex: '#C084FC',
    cornerHex: '#E879F9',
  },
  arcane: {
    id: 'arcane',
    label: 'Arcane',
    rank: 5,
    textClass: 'text-amber-200',
    frameClass: 'frost-frame-arcane',
    accentHex: '#FBBF24',
    cornerHex: '#67E8F9',
  },
};

export type SkinPattern =
  | 'none'
  | 'frost'
  | 'petals'
  | 'gold-trim'
  | 'slime'
  | 'aurora'
  | 'magma'
  | 'nebula'
  | 'circuit'
  | 'facets'
  | 'eclipse'
  | 'holo'
  | 'void'
  | 'solar'
  | 'astral';

export interface FrostSkinDef {
  id: string;
  name: string;
  rarity: WardrobeRarity;
  price: number;
  description: string;
  stops: [string, string, string, string];
  coreStops: [string, string, string];
  handStops: [string, string, string];
  strokeColor: string;
  glowRgba: string;
  glowOuterRgba: string;
  cheekColor: string;
  pattern: SkinPattern;
  isDefault?: boolean;
}

export const FROST_SKINS: FrostSkinDef[] = [
  {
    id: 'classic-red',
    name: 'Classic Frost',
    rarity: 'common',
    price: 0,
    description: 'Signature glowing crimson star',
    stops: ['#FFB099', '#FF4D4D', '#E6192E', '#9E061A'],
    coreStops: ['#FFD8C7', '#FF595E', '#E6192E'],
    handStops: ['#FF8A80', '#EF233C', '#A40B1F'],
    strokeColor: 'rgba(255, 195, 195, 0.34)',
    glowRgba: 'rgba(239, 35, 60, 0.78)',
    glowOuterRgba: 'rgba(220, 20, 48, 0.42)',
    cheekColor: '#FF9AA8',
    pattern: 'none',
    isDefault: true,
  },
  // --- COMMON (4) ---
  {
    id: 'glacier-ice',
    name: 'Glacier Ice',
    rarity: 'common',
    price: 120,
    description: 'Frosted sky-blue alpine crystal',
    stops: ['#F0F9FF', '#7DD3FC', '#0284C7', '#0C4A6E'],
    coreStops: ['#FFFFFF', '#BAE6FD', '#0284C7'],
    handStops: ['#BAE6FD', '#38BDF8', '#0369A1'],
    strokeColor: 'rgba(224, 242, 254, 0.55)',
    glowRgba: 'rgba(56, 189, 248, 0.78)',
    glowOuterRgba: 'rgba(2, 132, 199, 0.42)',
    cheekColor: '#FDA4AF',
    pattern: 'frost',
  },
  {
    id: 'mint-breeze',
    name: 'Mint Breeze',
    rarity: 'common',
    price: 140,
    description: 'Chilled spearmint frost glow',
    stops: ['#ECFDF5', '#6EE7B7', '#10B981', '#065F46'],
    coreStops: ['#FFFFFF', '#A7F3D0', '#10B981'],
    handStops: ['#A7F3D0', '#34D399', '#047857'],
    strokeColor: 'rgba(209, 250, 229, 0.48)',
    glowRgba: 'rgba(52, 211, 153, 0.75)',
    glowOuterRgba: 'rgba(5, 150, 105, 0.38)',
    cheekColor: '#FDA4AF',
    pattern: 'none',
  },
  {
    id: 'amber-glow',
    name: 'Amber Glow',
    rarity: 'common',
    price: 160,
    description: 'Warm golden-honey hearthlight',
    stops: ['#FEF3C7', '#FBBF24', '#EA580C', '#9A3412'],
    coreStops: ['#FFFBEB', '#FDE68A', '#EA580C'],
    handStops: ['#FDE68A', '#F59E0B', '#C2410C'],
    strokeColor: 'rgba(254, 243, 199, 0.48)',
    glowRgba: 'rgba(251, 191, 36, 0.76)',
    glowOuterRgba: 'rgba(234, 88, 12, 0.4)',
    cheekColor: '#FB7185',
    pattern: 'none',
  },
  {
    id: 'berry-crush',
    name: 'Berry Crush',
    rarity: 'common',
    price: 180,
    description: 'Velvet wildberry magenta star',
    stops: ['#FCE7F3', '#F472B6', '#DB2777', '#831843'],
    coreStops: ['#FFF1F2', '#FBCFE8', '#DB2777'],
    handStops: ['#F9A8D4', '#EC4899', '#9D174D'],
    strokeColor: 'rgba(252, 231, 243, 0.45)',
    glowRgba: 'rgba(244, 114, 182, 0.76)',
    glowOuterRgba: 'rgba(219, 39, 119, 0.4)',
    cheekColor: '#FDE68A',
    pattern: 'none',
  },
  // --- UNCOMMON (4) ---
  {
    id: 'emerald-jade',
    name: 'Emerald Jade',
    rarity: 'uncommon',
    price: 260,
    description: 'Polished deep jade gemstone sheen',
    stops: ['#D1FAE5', '#34D399', '#059669', '#022C22'],
    coreStops: ['#ECFDF5', '#6EE7B7', '#059669'],
    handStops: ['#6EE7B7', '#10B981', '#064E3B'],
    strokeColor: 'rgba(167, 243, 208, 0.55)',
    glowRgba: 'rgba(16, 185, 129, 0.8)',
    glowOuterRgba: 'rgba(4, 120, 87, 0.42)',
    cheekColor: '#FDA4AF',
    pattern: 'facets',
  },
  {
    id: 'sakura-bloom',
    name: 'Sakura Bloom',
    rarity: 'uncommon',
    price: 300,
    description: 'Spring blossom pink with drifting petals',
    stops: ['#FFF5F7', '#FBCFE8', '#F472B6', '#BE185D'],
    coreStops: ['#FFFFFF', '#FCE7F3', '#F472B6'],
    handStops: ['#FCE7F3', '#F9A8D4', '#DB2777'],
    strokeColor: 'rgba(255, 241, 242, 0.65)',
    glowRgba: 'rgba(249, 168, 212, 0.82)',
    glowOuterRgba: 'rgba(236, 72, 153, 0.42)',
    cheekColor: '#FB7185',
    pattern: 'petals',
  },
  {
    id: 'electric-cobalt',
    name: 'Electric Cobalt',
    rarity: 'uncommon',
    price: 320,
    description: 'High-voltage sapphire radiance',
    stops: ['#E0E7FF', '#60A5FA', '#2563EB', '#1E1B4B'],
    coreStops: ['#EFF6FF', '#93C5FD', '#2563EB'],
    handStops: ['#93C5FD', '#3B82F6', '#1D4ED8'],
    strokeColor: 'rgba(191, 219, 254, 0.58)',
    glowRgba: 'rgba(59, 130, 246, 0.84)',
    glowOuterRgba: 'rgba(37, 99, 235, 0.44)',
    cheekColor: '#F472B6',
    pattern: 'frost',
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    rarity: 'uncommon',
    price: 360,
    description: 'Horizon tangerine fading to rose dusk',
    stops: ['#FEF08A', '#FB923C', '#E11D48', '#4C0519'],
    coreStops: ['#FEF9C3', '#FDBA74', '#E11D48'],
    handStops: ['#FDBA74', '#F97316', '#BE123C'],
    strokeColor: 'rgba(254, 215, 170, 0.55)',
    glowRgba: 'rgba(251, 146, 60, 0.8)',
    glowOuterRgba: 'rgba(225, 29, 72, 0.44)',
    cheekColor: '#FDE047',
    pattern: 'aurora',
  },
  // --- RARE (4) ---
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    rarity: 'rare',
    price: 520,
    description: 'Matte volcanic onyx with liquid gold trim',
    stops: ['#52525B', '#27272A', '#18181B', '#09090B'],
    coreStops: ['#FDE68A', '#F59E0B', '#18181B'],
    handStops: ['#FDE68A', '#D97706', '#27272A'],
    strokeColor: '#FBBF24',
    glowRgba: 'rgba(251, 191, 36, 0.78)',
    glowOuterRgba: 'rgba(217, 119, 6, 0.4)',
    cheekColor: '#FBBF24',
    pattern: 'gold-trim',
  },
  {
    id: 'toxic-slime',
    name: 'Toxic Neon',
    rarity: 'rare',
    price: 580,
    description: 'Bioluminescent acid lime plasma',
    stops: ['#ECFCCB', '#A3E635', '#65A30D', '#1A2E05'],
    coreStops: ['#F7FEE7', '#BEF264', '#4D7C0F'],
    handStops: ['#BEF264', '#84CC16', '#3F6212'],
    strokeColor: 'rgba(217, 249, 157, 0.75)',
    glowRgba: 'rgba(163, 230, 53, 0.85)',
    glowOuterRgba: 'rgba(101, 163, 13, 0.44)',
    cheekColor: '#C084FC',
    pattern: 'slime',
  },
  {
    id: 'polar-aurora',
    name: 'Polar Aurora',
    rarity: 'rare',
    price: 620,
    description: 'Shimmering northern lights ribbons',
    stops: ['#CFFAFE', '#2DD4BF', '#6366F1', '#1E1B4B'],
    coreStops: ['#ECFEFF', '#5EEAD4', '#4F46E5'],
    handStops: ['#5EEAD4', '#14B8A6', '#4338CA'],
    strokeColor: 'rgba(153, 246, 228, 0.65)',
    glowRgba: 'rgba(45, 212, 191, 0.82)',
    glowOuterRgba: 'rgba(99, 102, 241, 0.48)',
    cheekColor: '#F472B6',
    pattern: 'aurora',
  },
  {
    id: 'molten-magma',
    name: 'Molten Magma',
    rarity: 'rare',
    price: 680,
    description: 'Volcanic crust cracked with glowing lava',
    stops: ['#FEF08A', '#F97316', '#B91C1C', '#1C0A09'],
    coreStops: ['#FEF9C3', '#FB923C', '#991B1B'],
    handStops: ['#FDBA74', '#EA580C', '#7F1D1D'],
    strokeColor: 'rgba(253, 186, 116, 0.7)',
    glowRgba: 'rgba(249, 115, 22, 0.88)',
    glowOuterRgba: 'rgba(185, 28, 28, 0.5)',
    cheekColor: '#FDE047',
    pattern: 'magma',
  },
  // --- EPIC (4) ---
  {
    id: 'cosmic-nebula',
    name: 'Cosmic Nebula',
    rarity: 'epic',
    price: 950,
    description: 'Deep space starfield with violet stardust',
    stops: ['#F5D0FE', '#A855F7', '#3B0764', '#09051A'],
    coreStops: ['#FAE8FF', '#C084FC', '#3B0764'],
    handStops: ['#E879F9', '#9333EA', '#2E1065'],
    strokeColor: 'rgba(240, 171, 252, 0.72)',
    glowRgba: 'rgba(192, 132, 252, 0.88)',
    glowOuterRgba: 'rgba(126, 34, 206, 0.52)',
    cheekColor: '#67E8F9',
    pattern: 'nebula',
  },
  {
    id: 'cyber-circuit',
    name: 'Cyber Circuit',
    rarity: 'epic',
    price: 1080,
    description: 'Stealth carbon chassis with cyan data lines',
    stops: ['#67E8F9', '#0E7490', '#111827', '#030712'],
    coreStops: ['#CFFAFE', '#22D3EE', '#0F172A'],
    handStops: ['#22D3EE', '#0891B2', '#111827'],
    strokeColor: '#22D3EE',
    glowRgba: 'rgba(34, 211, 238, 0.86)',
    glowOuterRgba: 'rgba(8, 145, 178, 0.5)',
    cheekColor: '#F472B6',
    pattern: 'circuit',
  },
  {
    id: 'royal-diamond',
    name: 'Royal Diamond',
    rarity: 'epic',
    price: 1200,
    description: 'Cut ice-diamond facets with blinding sheen',
    stops: ['#FFFFFF', '#E0F2FE', '#93C5FD', '#3B82F6'],
    coreStops: ['#FFFFFF', '#F0F9FF', '#60A5FA'],
    handStops: ['#FFFFFF', '#BAE6FD', '#3B82F6'],
    strokeColor: 'rgba(255, 255, 255, 0.9)',
    glowRgba: 'rgba(186, 230, 253, 0.92)',
    glowOuterRgba: 'rgba(96, 165, 250, 0.52)',
    cheekColor: '#F9A8D4',
    pattern: 'facets',
  },
  {
    id: 'blood-moon',
    name: 'Blood Moon',
    rarity: 'epic',
    price: 1350,
    description: 'Lunar eclipse black ringed in scarlet fire',
    stops: ['#FDA4AF', '#E11D48', '#450A0A', '#0A0204'],
    coreStops: ['#FFE4E6', '#F43F5E', '#450A0A'],
    handStops: ['#FB7185', '#BE123C', '#2B040A'],
    strokeColor: '#FB7185',
    glowRgba: 'rgba(244, 63, 94, 0.92)',
    glowOuterRgba: 'rgba(136, 19, 55, 0.55)',
    cheekColor: '#FDA4AF',
    pattern: 'eclipse',
  },
  // --- ARCANE (4) ---
  {
    id: 'prism-hologram',
    name: 'Prism Hologram',
    rarity: 'arcane',
    price: 1800,
    description: 'Iridescent pearlescent rainbow crystal',
    stops: ['#FEF08A', '#67E8F9', '#E879F9', '#4F46E5'],
    coreStops: ['#FFFFFF', '#F5D0FE', '#38BDF8'],
    handStops: ['#67E8F9', '#E879F9', '#6366F1'],
    strokeColor: 'rgba(255, 255, 255, 0.88)',
    glowRgba: 'rgba(232, 121, 249, 0.9)',
    glowOuterRgba: 'rgba(56, 189, 248, 0.58)',
    cheekColor: '#FDE047',
    pattern: 'holo',
  },
  {
    id: 'celestial-void',
    name: 'Celestial Void',
    rarity: 'arcane',
    price: 2100,
    description: 'Singularity core etched in golden arcane runes',
    stops: ['#312E81', '#1E1B4B', '#090616', '#020105'],
    coreStops: ['#E9D5FF', '#A855F7', '#090616'],
    handStops: ['#C084FC', '#4C1D95', '#090616'],
    strokeColor: '#FBBF24',
    glowRgba: 'rgba(168, 85, 247, 0.92)',
    glowOuterRgba: 'rgba(251, 191, 36, 0.55)',
    cheekColor: '#FBBF24',
    pattern: 'void',
  },
  {
    id: 'solar-supernova',
    name: 'Solar Supernova',
    rarity: 'arcane',
    price: 2450,
    description: 'Blazing starlight fusion with corona flares',
    stops: ['#FFFFFF', '#FEF08A', '#F97316', '#DC2626'],
    coreStops: ['#FFFFFF', '#FEF9C3', '#F59E0B'],
    handStops: ['#FEF08A', '#FB923C', '#DC2626'],
    strokeColor: '#FEF08A',
    glowRgba: 'rgba(254, 240, 138, 0.96)',
    glowOuterRgba: 'rgba(249, 115, 22, 0.62)',
    cheekColor: '#FFFBEB',
    pattern: 'solar',
  },
  {
    id: 'astral-emperor',
    name: 'Astral Emperor',
    rarity: 'arcane',
    price: 2800,
    description: 'Mythic starlight weave with orbiting sigils',
    stops: ['#ECFEFF', '#38BDF8', '#9333EA', '#1E0836'],
    coreStops: ['#FFFFFF', '#A5F3FC', '#A855F7'],
    handStops: ['#67E8F9', '#A855F7', '#3B0764'],
    strokeColor: '#67E8F9',
    glowRgba: 'rgba(103, 232, 249, 0.95)',
    glowOuterRgba: 'rgba(168, 85, 247, 0.65)',
    cheekColor: '#FDE68A',
    pattern: 'astral',
  },
];

export interface ClothingItemDef {
  id: string;
  name: string;
  category: ClothingCategory;
  rarity: WardrobeRarity;
  price: number;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export const CLOTHING_CATALOG: ClothingItemDef[] = [
  // --- T-SHIRTS (7) ---
  {
    id: 'tee-street-white',
    name: 'Clean Street Tee',
    category: 'shirt',
    rarity: 'common',
    price: 80,
    description: 'Crisp cotton tee with ruby hem stripe',
    primaryColor: '#F4F4F5',
    secondaryColor: '#D4D4D8',
    accentColor: '#EF233C',
  },
  {
    id: 'tee-frost-wave',
    name: 'Frost Wave Tee',
    category: 'shirt',
    rarity: 'common',
    price: 110,
    description: 'Glacial navy tee with ice wave print',
    primaryColor: '#1E293B',
    secondaryColor: '#0F172A',
    accentColor: '#38BDF8',
  },
  {
    id: 'tee-crimson-varsity',
    name: 'Crimson Varsity Tee',
    category: 'shirt',
    rarity: 'uncommon',
    price: 180,
    description: 'Athletic raglan tee with sleeve bands',
    primaryColor: '#991B1B',
    secondaryColor: '#F8FAFC',
    accentColor: '#FBBF24',
  },
  {
    id: 'tee-emerald-striped',
    name: 'Mint Horizon Tee',
    category: 'shirt',
    rarity: 'uncommon',
    price: 210,
    description: 'Soft forest tee with mint chest stripes',
    primaryColor: '#064E3B',
    secondaryColor: '#10B981',
    accentColor: '#A7F3D0',
  },
  {
    id: 'tee-sakura-cloud',
    name: 'Sakura Cloud Tee',
    category: 'shirt',
    rarity: 'rare',
    price: 360,
    description: 'Blossom pastel tee with pink cloud emblem',
    primaryColor: '#4A1230',
    secondaryColor: '#F472B6',
    accentColor: '#FDE68A',
  },
  {
    id: 'tee-cyber-grid',
    name: 'Cyber Grid Tee',
    category: 'shirt',
    rarity: 'epic',
    price: 620,
    description: 'Carbon techwear tee with glowing neon lattice',
    primaryColor: '#0F172A',
    secondaryColor: '#22D3EE',
    accentColor: '#E879F9',
  },
  {
    id: 'tee-arcane-rune',
    name: 'Arcane Starlight Tee',
    category: 'shirt',
    rarity: 'arcane',
    price: 1150,
    description: 'Woven celestial tunic with radiant gold sigil',
    primaryColor: '#1E1038',
    secondaryColor: '#67E8F9',
    accentColor: '#FBBF24',
  },

  // --- JACKETS (7) ---
  {
    id: 'jkt-bomber-olive',
    name: 'Flight Bomber',
    category: 'jacket',
    rarity: 'common',
    price: 140,
    description: 'Zip-up dark slate flight bomber jacket',
    primaryColor: '#27272A',
    secondaryColor: '#3F3F46',
    accentColor: '#F97316',
  },
  {
    id: 'jkt-denim-frost',
    name: 'Frost Denim Jacket',
    category: 'jacket',
    rarity: 'common',
    price: 170,
    description: 'Classic indigo denim with shearling collar',
    primaryColor: '#1D4ED8',
    secondaryColor: '#1E3A8A',
    accentColor: '#E2E8F0',
  },
  {
    id: 'jkt-crimson-varsity',
    name: 'Club Varsity Jacket',
    category: 'jacket',
    rarity: 'uncommon',
    price: 290,
    description: 'Crimson letterman jacket with cream cuffs',
    primaryColor: '#BE123C',
    secondaryColor: '#F8FAFC',
    accentColor: '#FBBF24',
  },
  {
    id: 'jkt-arctic-parka',
    name: 'Arctic Fur Parka',
    category: 'jacket',
    rarity: 'rare',
    price: 480,
    description: 'Cozy winter parka with snow-white fur trim',
    primaryColor: '#0369A1',
    secondaryColor: '#E0F2FE',
    accentColor: '#38BDF8',
  },
  {
    id: 'jkt-cyber-trench',
    name: 'Cyber Neon Jacket',
    category: 'jacket',
    rarity: 'epic',
    price: 780,
    description: 'High-collar tech jacket with cyan LED piping',
    primaryColor: '#111827',
    secondaryColor: '#22D3EE',
    accentColor: '#A855F7',
  },
  {
    id: 'jkt-royal-cape',
    name: 'Royal Velvet Mantle',
    category: 'jacket',
    rarity: 'epic',
    price: 940,
    description: 'Regal crimson velvet cape clasped in gold',
    primaryColor: '#7F1D1D',
    secondaryColor: '#FBBF24',
    accentColor: '#FEF3C7',
  },
  {
    id: 'jkt-arcane-cloak',
    name: 'Arcane Astral Cloak',
    category: 'jacket',
    rarity: 'arcane',
    price: 1600,
    description: 'Iridescent star-mantle glowing with runes',
    primaryColor: '#2E1065',
    secondaryColor: '#67E8F9',
    accentColor: '#FBBF24',
  },

  // --- HATS (7) ---
  {
    id: 'hat-cozy-beanie',
    name: 'Snowy Beanie',
    category: 'hat',
    rarity: 'common',
    price: 90,
    description: 'Ribbed knit winter beanie with fluffy pom',
    primaryColor: '#EF233C',
    secondaryColor: '#F8FAFC',
    accentColor: '#FCA5A5',
  },
  {
    id: 'hat-street-cap',
    name: 'Frost Street Cap',
    category: 'hat',
    rarity: 'common',
    price: 120,
    description: 'Clean snapback cap with embroidered badge',
    primaryColor: '#18181B',
    secondaryColor: '#3F3F46',
    accentColor: '#EF233C',
  },
  {
    id: 'hat-bucket',
    name: 'Glacier Bucket Hat',
    category: 'hat',
    rarity: 'uncommon',
    price: 200,
    description: 'Chill icy-blue wide-brim bucket hat',
    primaryColor: '#0284C7',
    secondaryColor: '#7DD3FC',
    accentColor: '#E0F2FE',
  },
  {
    id: 'hat-headset',
    name: 'Studio Headphones',
    category: 'hat',
    rarity: 'rare',
    price: 420,
    description: 'Over-ear glowing crimson gaming headset',
    primaryColor: '#1F2937',
    secondaryColor: '#EF233C',
    accentColor: '#38BDF8',
  },
  {
    id: 'hat-wizard',
    name: 'Starlight Wizard Hat',
    category: 'hat',
    rarity: 'epic',
    price: 720,
    description: 'Pointed midnight witch-wizard hat with stars',
    primaryColor: '#3B0764',
    secondaryColor: '#FBBF24',
    accentColor: '#C084FC',
  },
  {
    id: 'hat-golden-crown',
    name: 'Sovereign Crown',
    category: 'hat',
    rarity: 'epic',
    price: 880,
    description: 'Forged gold royal crown set with ruby gems',
    primaryColor: '#FBBF24',
    secondaryColor: '#D97706',
    accentColor: '#EF233C',
  },
  {
    id: 'hat-arcane-halo',
    name: 'Arcane Celestial Halo',
    category: 'hat',
    rarity: 'arcane',
    price: 1500,
    description: 'Floating prismatic energy crown of starlight',
    primaryColor: '#67E8F9',
    secondaryColor: '#E879F9',
    accentColor: '#FDE047',
  },

  // --- ACCESSORIES (6) ---
  {
    id: 'acc-winter-scarf',
    name: 'Striped Winter Scarf',
    category: 'accessory',
    rarity: 'common',
    price: 85,
    description: 'Warm knitted scarf fluttering in the breeze',
    primaryColor: '#DC2626',
    secondaryColor: '#F8FAFC',
    accentColor: '#991B1B',
  },
  {
    id: 'acc-bowtie',
    name: 'Velvet Bow Tie',
    category: 'accessory',
    rarity: 'uncommon',
    price: 165,
    description: 'Dapper ruby silk bow tie with pearl center',
    primaryColor: '#E11D48',
    secondaryColor: '#881337',
    accentColor: '#FDE68A',
  },
  {
    id: 'acc-gold-chain',
    name: 'Cuban Gold Chain',
    category: 'accessory',
    rarity: 'rare',
    price: 390,
    description: 'Heavy gleaming gold chain with star pendant',
    primaryColor: '#FBBF24',
    secondaryColor: '#B45309',
    accentColor: '#FEF9C3',
  },
  {
    id: 'acc-star-shades',
    name: 'Starlight Shades',
    category: 'accessory',
    rarity: 'rare',
    price: 440,
    description: 'Iconic sharp star-rimmed tinted glasses',
    primaryColor: '#18181B',
    secondaryColor: '#F472B6',
    accentColor: '#67E8F9',
  },
  {
    id: 'acc-cyber-visor',
    name: 'Holo Cyber Visor',
    category: 'accessory',
    rarity: 'epic',
    price: 760,
    description: 'Translucent HUD wrap-around neon visor',
    primaryColor: '#06B6D4',
    secondaryColor: '#E879F9',
    accentColor: '#CFFAFE',
  },
  {
    id: 'acc-arcane-orbitals',
    name: 'Arcane Rune Orbs',
    category: 'accessory',
    rarity: 'arcane',
    price: 1450,
    description: 'Floating starlight gems orbiting around FROST',
    primaryColor: '#67E8F9',
    secondaryColor: '#C084FC',
    accentColor: '#FBBF24',
  },
];

export const VALID_SKIN_IDS = new Set(FROST_SKINS.map((s) => s.id));
export const VALID_CLOTHING_IDS = new Set(CLOTHING_CATALOG.map((c) => c.id));

export function getSkinById(id?: string): FrostSkinDef {
  if (!id) return FROST_SKINS[0];
  return FROST_SKINS.find((s) => s.id === id) ?? FROST_SKINS[0];
}

export function getClothingById(id?: string): ClothingItemDef | null {
  if (!id) return null;
  return CLOTHING_CATALOG.find((c) => c.id === id) ?? null;
}

export function normalizeCosmetics(raw: unknown): EquippedCosmetics {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_COSMETICS };
  const obj = raw as Record<string, unknown>;
  const skin = typeof obj.skin === 'string' && VALID_SKIN_IDS.has(obj.skin)
    ? obj.skin
    : 'classic-red';
  const shirt = typeof obj.shirt === 'string' && VALID_CLOTHING_IDS.has(obj.shirt)
    ? obj.shirt
    : '';
  const jacket = typeof obj.jacket === 'string' && VALID_CLOTHING_IDS.has(obj.jacket)
    ? obj.jacket
    : '';
  const hat = typeof obj.hat === 'string' && VALID_CLOTHING_IDS.has(obj.hat)
    ? obj.hat
    : '';
  const accessory = typeof obj.accessory === 'string' && VALID_CLOTHING_IDS.has(obj.accessory)
    ? obj.accessory
    : '';
  return { skin, shirt, jacket, hat, accessory };
}

export const CLOTHING_CATEGORIES: { id: ClothingCategory; label: string }[] = [
  { id: 'shirt', label: 'T-Shirts' },
  { id: 'jacket', label: 'Jackets' },
  { id: 'hat', label: 'Hats' },
  { id: 'accessory', label: 'Accessories' },
];
