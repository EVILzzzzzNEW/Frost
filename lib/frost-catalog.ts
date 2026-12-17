export type FoodId =
  | 'glacier-berry'
  | 'snowflake-cookie'
  | 'crimson-ramen'
  | 'frosty-sundae'
  | 'ember-pizza'
  | 'royal-cake';

export type SubscriptionTier = 'none' | 'pro' | 'premium';

export type NameColorId =
  | 'normal'
  | 'pro-aura'
  | 'solar-flare'
  | 'glacier-prism'
  | 'sakura-pulse'
  | 'aurora-nova';

export type BannerId =
  | 'none'
  | 'pro-aura'
  | 'crimson-eclipse'
  | 'arctic-aurora'
  | 'plasma-rose'
  | 'gold-horizon';

export type PackAmount = 50 | 100 | 300 | 500 | 1000;

export interface FoodItemDef {
  id: FoodId;
  name: string;
  price: number;
  tagline: string;
  eatStyle: 'crunch' | 'crumbs' | 'slurp' | 'brainfreeze' | 'flip' | 'royal';
}

export const FOOD_CATALOG: FoodItemDef[] = [
  {
    id: 'glacier-berry',
    name: 'Glacier Berry',
    price: 35,
    tagline: 'Crisp frosted ruby berry',
    eatStyle: 'crunch',
  },
  {
    id: 'snowflake-cookie',
    name: 'Snowflake Cookie',
    price: 60,
    tagline: 'Warm sugar-glazed biscuit',
    eatStyle: 'crumbs',
  },
  {
    id: 'crimson-ramen',
    name: 'Crimson Ramen',
    price: 120,
    tagline: 'Steaming spicy noodle bowl',
    eatStyle: 'slurp',
  },
  {
    id: 'frosty-sundae',
    name: 'Frosty Sundae',
    price: 180,
    tagline: 'Chilled crystal parfait',
    eatStyle: 'brainfreeze',
  },
  {
    id: 'ember-pizza',
    name: 'Ember Pizza',
    price: 250,
    tagline: 'Melted mozzarella slice',
    eatStyle: 'flip',
  },
  {
    id: 'royal-cake',
    name: 'Royal Crystal Cake',
    price: 450,
    tagline: 'Velvet cake with ruby glaze',
    eatStyle: 'royal',
  },
];

export interface SnowflakePackDef {
  amount: PackAmount;
  label: string;
  subtitle: string;
}

export const SNOWFLAKE_PACKS: SnowflakePackDef[] = [
  { amount: 50, label: 'Snow Sack', subtitle: 'Small cloth sack' },
  { amount: 100, label: 'Frost Pouch', subtitle: 'Chilled gift pouch' },
  { amount: 300, label: 'Crystal Bundle', subtitle: 'Overflowing winter bundle' },
  { amount: 500, label: 'Glacier Chest', subtitle: 'Reinforced ice chest' },
  { amount: 1000, label: 'Royal Mega Bag', subtitle: 'Bursting treasure bag' },
];

export type StorePackAmount = 100 | 500 | 1000;

export interface SnowflakeStorePackDef {
  id: string;
  amount: StorePackAmount;
  krons: number;
  title: string;
  subtitle: string;
  perkLine: string;
  tierLabel: string;
  accent: 'ice' | 'glacier' | 'royal';
}

export const SNOWFLAKE_STORE_PACKS: SnowflakeStorePackDef[] = [
  {
    id: 'pack-100',
    amount: 100,
    krons: 25,
    title: 'Frost Pouch',
    subtitle: 'Quick refill for treats & starter wardrobe styles',
    perkLine: 'Instant delivery to your Frost balance',
    tierLabel: 'Pack 01',
    accent: 'ice',
  },
  {
    id: 'pack-500',
    amount: 500,
    krons: 110,
    title: 'Glacier Chest',
    subtitle: 'Unlock rare skins, jackets & gift packs for friends',
    perkLine: 'Save 12% compared to single pouches',
    tierLabel: 'Pack 02 · Popular',
    accent: 'glacier',
  },
  {
    id: 'pack-1000',
    amount: 1000,
    krons: 200,
    title: 'Royal Mega Pack',
    subtitle: 'Maximum stash for Epic & Arcane skins in the Closet',
    perkLine: 'Best value · 5 snowflakes per ₭1',
    tierLabel: 'Pack 03 · Best Value',
    accent: 'royal',
  },
];

export interface NameColorDef {
  id: NameColorId;
  label: string;
  minTier: SubscriptionTier;
  className: string;
}

export const NAME_COLORS: NameColorDef[] = [
  {
    id: 'normal',
    label: 'Normal',
    minTier: 'none',
    className: 'text-white',
  },
  {
    id: 'pro-aura',
    label: 'Pro Aura',
    minTier: 'pro',
    className: 'frost-glow-name frost-name-pro-aura',
  },
  {
    id: 'solar-flare',
    label: 'Solar Flare',
    minTier: 'premium',
    className: 'frost-glow-name frost-name-solar-flare',
  },
  {
    id: 'glacier-prism',
    label: 'Glacier Prism',
    minTier: 'premium',
    className: 'frost-glow-name frost-name-glacier-prism',
  },
  {
    id: 'sakura-pulse',
    label: 'Sakura Pulse',
    minTier: 'premium',
    className: 'frost-glow-name frost-name-sakura-pulse',
  },
  {
    id: 'aurora-nova',
    label: 'Aurora Nova',
    minTier: 'premium',
    className: 'frost-glow-name frost-name-aurora-nova',
  },
];

export interface BannerDef {
  id: BannerId;
  label: string;
  minTier: SubscriptionTier;
  className: string;
}

export const ACCOUNT_BANNERS: BannerDef[] = [
  {
    id: 'none',
    label: 'No Banner',
    minTier: 'none',
    className: 'bg-[#120D10]',
  },
  {
    id: 'pro-aura',
    label: 'Pro Neon Wave',
    minTier: 'pro',
    className: 'frost-banner-animated frost-banner-pro-aura',
  },
  {
    id: 'crimson-eclipse',
    label: 'Crimson Eclipse',
    minTier: 'premium',
    className: 'frost-banner-animated frost-banner-crimson-eclipse',
  },
  {
    id: 'arctic-aurora',
    label: 'Arctic Aurora',
    minTier: 'premium',
    className: 'frost-banner-animated frost-banner-arctic-aurora',
  },
  {
    id: 'plasma-rose',
    label: 'Plasma Rose',
    minTier: 'premium',
    className: 'frost-banner-animated frost-banner-plasma-rose',
  },
  {
    id: 'gold-horizon',
    label: 'Gold Horizon',
    minTier: 'premium',
    className: 'frost-banner-animated frost-banner-gold-horizon',
  },
];

export function canUseTier(
  activeTier: SubscriptionTier,
  requiredTier: SubscriptionTier
): boolean {
  if (requiredTier === 'none') return true;
  if (requiredTier === 'pro') return activeTier === 'pro' || activeTier === 'premium';
  return activeTier === 'premium';
}

export function getEffectiveTier(
  tier: SubscriptionTier,
  expiresAt: number,
  now = Date.now()
): SubscriptionTier {
  if (tier === 'none') return 'none';
  if (!expiresAt || now >= expiresAt) return 'none';
  return tier;
}

export function getEffectiveNameColor(
  tier: SubscriptionTier,
  expiresAt: number,
  selectedColor: NameColorId,
  now = Date.now()
): NameColorId {
  const active = getEffectiveTier(tier, expiresAt, now);
  if (active === 'none') return 'normal';
  const found = NAME_COLORS.find((c) => c.id === selectedColor);
  if (!found || !canUseTier(active, found.minTier)) return 'normal';
  return found.id;
}

export function getEffectiveBanner(
  tier: SubscriptionTier,
  expiresAt: number,
  selectedBanner: BannerId,
  now = Date.now()
): BannerId {
  const active = getEffectiveTier(tier, expiresAt, now);
  if (active === 'none') return 'none';
  const found = ACCOUNT_BANNERS.find((b) => b.id === selectedBanner);
  if (!found || !canUseTier(active, found.minTier)) return 'none';
  return found.id;
}

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(date = new Date()): string {
  const prev = new Date(date.getTime() - 24 * 60 * 60 * 1000);
  return getTodayDateKey(prev);
}

export function formatSubscriptionRemaining(expiresAt: number, now = Date.now()): string {
  const diff = expiresAt - now;
  if (diff <= 0) return 'Expired';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${Math.max(1, mins)}m left`;
}
