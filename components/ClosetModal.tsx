'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Palette,
  Plus,
  RotateCcw,
  Shirt,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react';
import FrostLogo from './FrostLogo';
import { ClothingPreviewSvg } from './FrostClothingLayers';
import {
  CLOTHING_CATALOG,
  CLOTHING_CATEGORIES,
  DEFAULT_COSMETICS,
  FROST_SKINS,
  getClothingById,
  getSkinById,
  RARITY_META,
  type ClothingCategory,
  type ClothingItemDef,
  type EquippedCosmetics,
  type FrostSkinDef,
  type WardrobeRarity,
} from '@/lib/frost-wardrobe';
import {
  buyAndEquipClothing,
  buyAndEquipSkin,
  updateEquippedCosmetics,
  type FrostUser,
} from '@/lib/frost-db';

interface ClosetModalProps {
  user: FrostUser;
  isPhone?: boolean;
  onClose: () => void;
  onOpenStore?: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const RARITY_FILTERS: { id: 'all' | WardrobeRarity; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'common', label: 'Common' },
  { id: 'uncommon', label: 'Uncommon' },
  { id: 'rare', label: 'Rare' },
  { id: 'epic', label: 'Epic' },
  { id: 'arcane', label: 'Arcane' },
];

/**
 * Ornate corner accents for each rarity frame card so every rarity feels bespoke.
 */
function RarityCornerAccents({ rarity }: { rarity: WardrobeRarity }) {
  const meta = RARITY_META[rarity];
  const isOrnate = rarity === 'epic' || rarity === 'arcane';
  const isRareOrHigher = rarity === 'rare' || isOrnate;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {/* Top-left & Top-right corner brackets */}
      <span
        className="absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t-2 border-l-2 rounded-tl-[2px]"
        style={{ borderColor: meta.cornerHex, opacity: isRareOrHigher ? 0.9 : 0.45 }}
      />
      <span
        className="absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t-2 border-r-2 rounded-tr-[2px]"
        style={{ borderColor: meta.cornerHex, opacity: isRareOrHigher ? 0.9 : 0.45 }}
      />
      {/* Bottom-left & Bottom-right corner brackets */}
      <span
        className="absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b-2 border-l-2 rounded-bl-[2px]"
        style={{ borderColor: meta.cornerHex, opacity: isRareOrHigher ? 0.9 : 0.45 }}
      />
      <span
        className="absolute right-1.5 bottom-1.5 h-2.5 w-2.5 border-r-2 border-b-2 rounded-br-[2px]"
        style={{ borderColor: meta.cornerHex, opacity: isRareOrHigher ? 0.9 : 0.45 }}
      />

      {/* Top diamond crest for Epic & Arcane frames */}
      {isOrnate && (
        <span
          className="absolute top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45"
          style={{
            backgroundColor: meta.accentHex,
            boxShadow: `0 0 10px ${meta.accentHex}`,
          }}
        />
      )}
    </div>
  );
}

export default function ClosetModal({
  user,
  isPhone = false,
  onClose,
  onOpenStore,
}: ClosetModalProps) {
  // Animated closet opening choreography
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [menuRevealed, setMenuRevealed] = useState(false);

  // Wardrobe navigation state
  const [activeTab, setActiveTab] = useState<'skins' | 'clothes'>('skins');
  const [activeCategory, setActiveCategory] = useState<ClothingCategory>('shirt');
  const [rarityFilter, setRarityFilter] = useState<'all' | WardrobeRarity>('all');

  // Preview + interaction feedback state
  const [previewPatch, setPreviewPatch] = useState<Partial<EquippedCosmetics> | null>(null);
  const [previewLabel, setPreviewLabel] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [frostSpeech, setFrostSpeech] = useState('Welcome to my Closet!');

  useEffect(() => {
    const t1 = window.setTimeout(() => setDoorsOpen(true), 190);
    const t2 = window.setTimeout(() => setMenuRevealed(true), 620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const showToast = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 2600);
  };

  const ownedSkinSet = useMemo(() => {
    const set = new Set<string>(['classic-red']);
    user.ownedSkins.forEach((id) => set.add(id));
    return set;
  }, [user.ownedSkins]);

  const ownedClothSet = useMemo(() => new Set<string>(user.ownedClothes), [user.ownedClothes]);

  const displayCosmetics: EquippedCosmetics = useMemo(
    () => ({
      ...user.equippedCosmetics,
      ...(previewPatch ?? {}),
    }),
    [user.equippedCosmetics, previewPatch]
  );

  const hasAnyEquippedCustomization =
    user.equippedCosmetics.skin !== 'classic-red' ||
    user.equippedCosmetics.shirt !== '' ||
    user.equippedCosmetics.jacket !== '' ||
    user.equippedCosmetics.hat !== '' ||
    user.equippedCosmetics.accessory !== '';

  const filteredSkins = useMemo(() => {
    if (rarityFilter === 'all') return FROST_SKINS;
    return FROST_SKINS.filter((s) => s.rarity === rarityFilter);
  }, [rarityFilter]);

  const filteredClothes = useMemo(() => {
    return CLOTHING_CATALOG.filter((item) => {
      if (item.category !== activeCategory) return false;
      if (rarityFilter !== 'all' && item.rarity !== rarityFilter) return false;
      return true;
    });
  }, [activeCategory, rarityFilter]);

  const handleSkinAction = async (skin: FrostSkinDef) => {
    if (busyId) return;
    const isOwned = ownedSkinSet.has(skin.id);
    const isEquipped = user.equippedCosmetics.skin === skin.id;

    if (isEquipped) {
      if (skin.id === 'classic-red') return;
      setBusyId(skin.id);
      try {
        await updateEquippedCosmetics(user, {
          ...user.equippedCosmetics,
          skin: 'classic-red',
        });
        setPreviewPatch(null);
        setPreviewLabel(null);
        setFrostSpeech('Back to Classic Frost!');
        showToast(`Took off ${skin.name}`);
      } catch {
        showToast('Could not update skin right now.', 'err');
      } finally {
        setBusyId(null);
      }
      return;
    }

    if (isOwned) {
      setBusyId(skin.id);
      try {
        await updateEquippedCosmetics(user, {
          ...user.equippedCosmetics,
          skin: skin.id,
        });
        setPreviewPatch(null);
        setPreviewLabel(null);
        setFrostSpeech(`Wearing ${skin.name}!`);
        showToast(`Equipped ${skin.name}`);
      } catch {
        showToast('Could not equip skin right now.', 'err');
      } finally {
        setBusyId(null);
      }
      return;
    }

    if (user.snowflakes < skin.price) {
      showToast(`Need ${(skin.price - user.snowflakes).toLocaleString()} more snowflakes.`, 'err');
      return;
    }

    setBusyId(skin.id);
    try {
      await buyAndEquipSkin(user, skin.id, skin.price);
      setPreviewPatch(null);
      setPreviewLabel(null);
      setFrostSpeech(`Unlocked ${skin.name}!`);
      showToast(`Unlocked & equipped ${skin.name}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Purchase failed.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleClothingAction = async (item: ClothingItemDef) => {
    if (busyId) return;
    const isOwned = ownedClothSet.has(item.id);
    const isEquipped = user.equippedCosmetics[item.category] === item.id;

    if (isEquipped) {
      setBusyId(item.id);
      try {
        await updateEquippedCosmetics(user, {
          ...user.equippedCosmetics,
          [item.category]: '',
        });
        setPreviewPatch(null);
        setPreviewLabel(null);
        setFrostSpeech(`Took off ${item.name}!`);
        showToast(`Took off ${item.name}`);
      } catch {
        showToast('Could not update outfit right now.', 'err');
      } finally {
        setBusyId(null);
      }
      return;
    }

    if (isOwned) {
      setBusyId(item.id);
      try {
        await updateEquippedCosmetics(user, {
          ...user.equippedCosmetics,
          [item.category]: item.id,
        });
        setPreviewPatch(null);
        setPreviewLabel(null);
        setFrostSpeech(`Loving this ${item.name}!`);
        showToast(`Equipped ${item.name}`);
      } catch {
        showToast('Could not equip item right now.', 'err');
      } finally {
        setBusyId(null);
      }
      return;
    }

    if (user.snowflakes < item.price) {
      showToast(`Need ${(item.price - user.snowflakes).toLocaleString()} more snowflakes.`, 'err');
      return;
    }

    setBusyId(item.id);
    try {
      await buyAndEquipClothing(user, item);
      setPreviewPatch(null);
      setPreviewLabel(null);
      setFrostSpeech(`New ${item.name}! Looking fresh!`);
      showToast(`Unlocked & equipped ${item.name}!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Purchase failed.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleTakeOffAll = async () => {
    if (busyId || !hasAnyEquippedCustomization) return;
    setBusyId('reset-all');
    try {
      await updateEquippedCosmetics(user, { ...DEFAULT_COSMETICS });
      setPreviewPatch(null);
      setPreviewLabel(null);
      setFrostSpeech('Fresh & classic again!');
      showToast('Removed all skins and clothes.');
    } catch {
      showToast('Could not reset outfit right now.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const equippedSummary = useMemo(() => {
    const skin = getSkinById(user.equippedCosmetics.skin);
    const items = [
      skin.name,
      getClothingById(user.equippedCosmetics.shirt)?.name,
      getClothingById(user.equippedCosmetics.jacket)?.name,
      getClothingById(user.equippedCosmetics.hat)?.name,
      getClothingById(user.equippedCosmetics.accessory)?.name,
    ].filter(Boolean) as string[];
    return items;
  }, [user.equippedCosmetics]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="FROST Closet"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-2 sm:p-5 backdrop-blur-lg"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className={`relative flex w-full max-w-6xl overflow-hidden rounded-2xl border border-[#EF233C]/35 bg-[#0A070A] shadow-[0_32px_100px_-18px_rgba(239,35,60,0.62)] ${
          isPhone
            ? 'h-[93dvh] flex-col'
            : 'h-[86vh] max-h-[780px] flex-col md:flex-row'
        }`}
      >
        {/* LEFT (or TOP on phone): Animated 3D Opening Closet Stage with Waving FROST */}
        <div
          className={`relative flex shrink-0 flex-col items-center justify-between overflow-hidden border-white/10 bg-[radial-gradient(ellipse_at_50%_20%,rgba(239,35,60,0.22),rgba(20,10,16,0.96)_62%,rgba(8,5,8,1)_100%)] ${
            isPhone
              ? 'h-[245px] w-full border-b px-3 py-3'
              : 'w-full border-b px-6 py-6 md:h-full md:w-[42%] md:border-r md:border-b-0'
          }`}
        >
          {/* Closet Top Crown Bar & Interior Coat Rack Silhouette */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-[#3A1620] to-[#1A0B10] border-b border-[#EF233C]/25" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-6 h-[3px] rounded-full bg-gradient-to-r from-transparent via-amber-200/30 to-transparent" />

          {/* Warm Closet Interior Overhead Spotlight Beam */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scaleY: 0.5 }}
            animate={{ opacity: doorsOpen ? 1 : 0, scaleY: doorsOpen ? 1 : 0.5 }}
            transition={{ duration: 0.9, ease: SMOOTH_EASE }}
            className="pointer-events-none absolute top-0 left-1/2 h-full w-72 -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,220,190,0.24),rgba(239,35,60,0.08)_50%,transparent_76%)]"
          />

          {/* Top-left Closet Heading + Phone Close Button */}
          <div className="relative z-20 flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#FF4D60]" strokeWidth={2} />
              <span className="font-[var(--font-display)] text-sm sm:text-base font-semibold tracking-wide text-white">
                FROST&apos;s Closet
              </span>
            </div>

            {isPhone && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg border border-sky-400/25 bg-sky-500/12 py-1 pr-1 pl-2">
                  <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                  <span className="font-mono text-xs font-semibold tabular-nums text-white">
                    {user.snowflakes.toLocaleString()}
                  </span>
                  {onOpenStore && (
                    <button
                      type="button"
                      onClick={onOpenStore}
                      aria-label="Buy more snowflakes"
                      className="ml-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded bg-sky-400/25 text-sky-100 transition-colors hover:bg-sky-400 hover:text-[#04131E]"
                    >
                      <Plus className="h-3 w-3" strokeWidth={2.6} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close closet"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/50 text-[#D8CFD2] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Center Stage: FROST inside the Closet Waving his Hand */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
            {/* Speech Bubble */}
            <AnimatePresence mode="wait">
              {doorsOpen && (
                <motion.div
                  key={previewLabel ? `preview-${previewLabel}` : frostSpeech}
                  initial={{ opacity: 0, y: 8, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.94 }}
                  transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                  className={`relative rounded-xl border px-3.5 py-1.5 text-center text-xs sm:text-sm font-medium shadow-[0_10px_28px_-10px_rgba(239,35,60,0.55)] ${
                    previewLabel
                      ? 'border-amber-300/45 bg-[#201610]/95 text-amber-100'
                      : 'border-[#EF233C]/35 bg-[#180E14]/95 text-white'
                  } ${isPhone ? 'mb-1' : 'mb-3'}`}
                >
                  <span>{previewLabel ? `Previewing: ${previewLabel}` : frostSpeech}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r border-b ${
                      previewLabel
                        ? 'border-amber-300/45 bg-[#201610]'
                        : 'border-[#EF233C]/35 bg-[#180E14]'
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Waving Frost Mascot */}
            <motion.div
              initial={{ scale: 0.72, y: 18, opacity: 0.2 }}
              animate={
                doorsOpen
                  ? {
                      scale: 1,
                      y: [0, -8, 0],
                      opacity: 1,
                    }
                  : { scale: 0.72, y: 18, opacity: 0.2 }
              }
              transition={
                doorsOpen
                  ? {
                      scale: { duration: 0.7, ease: SMOOTH_EASE },
                      opacity: { duration: 0.55 },
                      y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
                    }
                  : { duration: 0.2 }
              }
              className="relative flex items-center justify-center"
            >
              <FrostLogo
                size={isPhone ? 128 : 216}
                face={previewLabel ? 'sparkle' : 'joy'}
                wavingHand={true}
                cosmetics={displayCosmetics}
                glowIntensity="strong"
              />
            </motion.div>

            {/* Closet Pedestal Shadow */}
            <div
              aria-hidden="true"
              className={`rounded-full bg-[#EF233C]/22 blur-xl ${
                isPhone ? 'h-3 w-28 -mt-1' : 'h-4 w-44 mt-1'
              }`}
            />
          </div>

          {/* Bottom Equipped Summary (desktop/iPad; compact strip on phone) */}
          <div className="relative z-20 flex w-full items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
            <p className="truncate text-[11px] sm:text-xs text-[#BEB3B8]">
              <span className="text-[#8E8388]">Wearing: </span>
              <span className="text-[#F1EAED]">{equippedSummary.join(' · ')}</span>
            </p>
            {hasAnyEquippedCustomization && (
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => void handleTakeOffAll()}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-white/14 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-[#E5DDE0] transition-colors hover:border-[#EF233C]/50 hover:text-white disabled:opacity-45"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Take Off All</span>
              </button>
            )}
          </div>

          {/* 3D SWINGING DOUBLE CLOSET DOORS OVERLAY */}
          <div
            aria-hidden="true"
            style={{ perspective: '1300px' }}
            className="pointer-events-none absolute inset-0 z-30 flex overflow-hidden"
          >
            {/* Left Closet Door */}
            <motion.div
              initial={{ rotateY: 0, opacity: 1 }}
              animate={
                doorsOpen
                  ? { rotateY: -108, opacity: 0 }
                  : { rotateY: 0, opacity: 1 }
              }
              transition={{
                rotateY: { duration: 1.05, ease: SMOOTH_EASE },
                opacity: { duration: 0.45, delay: 0.65 },
              }}
              style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
              className="relative flex h-full w-1/2 items-center justify-end border-r-2 border-[#0A0508] bg-gradient-to-br from-[#2B1219] via-[#1C0B10] to-[#11060A] pr-3 shadow-[inset_-12px_0_24px_rgba(0,0,0,0.65)]"
            >
              {/* Recessed wood panel molding */}
              <div className="absolute inset-4 rounded-xl border border-[#EF233C]/22 bg-[#16080C]/70 shadow-[inset_0_2px_18px_rgba(0,0,0,0.6)]" />
              <div className="absolute inset-7 rounded-lg border border-amber-200/10" />
              {/* Vertical brass-ruby door handle */}
              <div className="relative z-10 h-16 w-2.5 rounded-full bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 shadow-[0_0_16px_rgba(251,191,36,0.55)]" />
            </motion.div>

            {/* Right Closet Door */}
            <motion.div
              initial={{ rotateY: 0, opacity: 1 }}
              animate={
                doorsOpen
                  ? { rotateY: 108, opacity: 0 }
                  : { rotateY: 0, opacity: 1 }
              }
              transition={{
                rotateY: { duration: 1.05, ease: SMOOTH_EASE },
                opacity: { duration: 0.45, delay: 0.65 },
              }}
              style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
              className="relative flex h-full w-1/2 items-center justify-start border-l-2 border-[#0A0508] bg-gradient-to-bl from-[#2B1219] via-[#1C0B10] to-[#11060A] pl-3 shadow-[inset_12px_0_24px_rgba(0,0,0,0.65)]"
            >
              {/* Recessed wood panel molding */}
              <div className="absolute inset-4 rounded-xl border border-[#EF233C]/22 bg-[#16080C]/70 shadow-[inset_0_2px_18px_rgba(0,0,0,0.6)]" />
              <div className="absolute inset-7 rounded-lg border border-amber-200/10" />
              {/* Vertical brass-ruby door handle */}
              <div className="relative z-10 h-16 w-2.5 rounded-full bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 shadow-[0_0_16px_rgba(251,191,36,0.55)]" />
            </motion.div>
          </div>
        </div>

        {/* RIGHT (or BOTTOM on phone): Dynamic Sliding Wardrobe Menu */}
        <motion.div
          initial={isPhone ? { opacity: 0, y: 24 } : { opacity: 0, x: 44 }}
          animate={
            menuRevealed
              ? { opacity: 1, x: 0, y: 0 }
              : isPhone
                ? { opacity: 0, y: 24 }
                : { opacity: 0, x: 44 }
          }
          transition={{ duration: 0.6, ease: SMOOTH_EASE }}
          className="flex min-h-0 flex-1 flex-col bg-[#0D090C]"
        >
          {/* Desktop/iPad Menu Header */}
          {!isPhone && (
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#140D11] px-5 py-4">
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                  Skins &amp; Clothes Wardrobe
                </h2>
                <p className="text-xs text-[#9E9397]">
                  Unlock styles with snowflakes — equipped looks save forever and show beside your name
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <div className="flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 py-1 pr-1 pl-3">
                  <Snowflake className="h-4 w-4 text-sky-300" strokeWidth={2} />
                  <span className="font-mono text-sm font-semibold tabular-nums text-white">
                    {user.snowflakes.toLocaleString()}
                  </span>
                  {onOpenStore && (
                    <button
                      type="button"
                      onClick={onOpenStore}
                      aria-label="Buy more snowflakes"
                      title="Buy snowflakes"
                      className="ml-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md bg-sky-400/25 text-sky-100 transition-colors hover:bg-sky-400 hover:text-[#04131E]"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close closet"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#C9C0C3] transition-colors hover:border-[#EF233C]/50 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Primary Tabs (Skins | Clothes) + Sub-Category & Rarity Filters */}
          <div className="space-y-2.5 border-b border-white/10 bg-[#110B0F] px-3.5 py-3 sm:px-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('skins');
                  setPreviewPatch(null);
                  setPreviewLabel(null);
                }}
                className={`flex h-9 sm:h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'skins'
                    ? 'border-[#EF233C]/65 bg-[#EF233C]/18 text-white shadow-[0_0_20px_-6px_rgba(239,35,60,0.75)]'
                    : 'border-white/10 bg-[#0A070A] text-[#A89EA2] hover:border-white/20 hover:text-white'
                }`}
              >
                <Palette className="h-4 w-4 shrink-0 text-[#FF596E]" strokeWidth={2} />
                <span>Skins ({FROST_SKINS.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('clothes');
                  setPreviewPatch(null);
                  setPreviewLabel(null);
                }}
                className={`flex h-9 sm:h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'clothes'
                    ? 'border-[#EF233C]/65 bg-[#EF233C]/18 text-white shadow-[0_0_20px_-6px_rgba(239,35,60,0.75)]'
                    : 'border-white/10 bg-[#0A070A] text-[#A89EA2] hover:border-white/20 hover:text-white'
                }`}
              >
                <Shirt className="h-4 w-4 shrink-0 text-sky-300" strokeWidth={2} />
                <span>Clothes ({CLOTHING_CATALOG.length})</span>
              </button>
            </div>

            {/* Clothes Category Selector */}
            {activeTab === 'clothes' && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {CLOTHING_CATEGORIES.map((cat) => {
                  const selected = activeCategory === cat.id;
                  const equippedInSlot = Boolean(user.equippedCosmetics[cat.id]);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setPreviewPatch(null);
                        setPreviewLabel(null);
                      }}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-white/30 bg-white/12 text-white'
                          : 'border-white/8 bg-[#0A070A] text-[#9E9397] hover:text-white'
                      }`}
                    >
                      <span>{cat.label}</span>
                      {equippedInSlot && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Rarity Filter Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {RARITY_FILTERS.map((rf) => {
                const selected = rarityFilter === rf.id;
                const colorClass =
                  rf.id === 'all' ? 'text-white' : RARITY_META[rf.id].textClass;
                return (
                  <button
                    key={rf.id}
                    type="button"
                    onClick={() => setRarityFilter(rf.id)}
                    className={`shrink-0 cursor-pointer border-b-2 px-2 py-1 text-[11px] font-semibold tracking-wide transition-colors ${
                      selected
                        ? `border-current ${colorClass}`
                        : 'border-transparent text-[#857A80] hover:text-[#D4CBD0]'
                    }`}
                  >
                    {rf.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={`flex items-center gap-2 border-b px-4 py-2 text-xs font-medium ${
                  toast.tone === 'ok'
                    ? 'border-emerald-400/25 bg-emerald-500/12 text-emerald-300'
                    : 'border-[#EF233C]/35 bg-[#EF233C]/14 text-[#FFB3BC]'
                }`}
              >
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{toast.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scrollable Item Grid with Rarity-Specific Frames */}
          <div className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-5">
            {activeTab === 'skins' ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filteredSkins.map((skin) => {
                  const meta = RARITY_META[skin.rarity];
                  const isOwned = ownedSkinSet.has(skin.id);
                  const isEquipped = user.equippedCosmetics.skin === skin.id;
                  const canAfford = user.snowflakes >= skin.price;
                  const isBusy = busyId === skin.id;

                  return (
                    <div
                      key={skin.id}
                      onMouseEnter={() => {
                        if (!isEquipped) {
                          setPreviewPatch({ skin: skin.id });
                          setPreviewLabel(skin.name);
                        }
                      }}
                      onMouseLeave={() => {
                        setPreviewPatch(null);
                        setPreviewLabel(null);
                      }}
                      className={`frost-wardrobe-card relative flex flex-col justify-between rounded-2xl p-3 sm:p-3.5 transition-transform duration-300 hover:-translate-y-0.5 ${meta.frameClass}`}
                    >
                      <RarityCornerAccents rarity={skin.rarity} />

                      {/* Top Rarity & Status Row */}
                      <div className="relative z-10 flex items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[0.14em] ${meta.textClass}`}
                        >
                          {meta.label}
                        </span>
                        {isEquipped ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-300">
                            <Check className="h-3 w-3" strokeWidth={2.6} />
                            <span>On</span>
                          </span>
                        ) : isOwned ? (
                          <span className="text-[10px] font-medium text-[#B8AEB2]">
                            Owned
                          </span>
                        ) : null}
                      </div>

                      {/* Skin Preview Star */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!isEquipped) {
                            setPreviewPatch({ skin: skin.id });
                            setPreviewLabel(skin.name);
                          }
                        }}
                        aria-label={`Preview ${skin.name}`}
                        className="relative z-10 my-2.5 flex cursor-pointer items-center justify-center py-1"
                      >
                        <FrostLogo
                          size={isPhone ? 58 : 70}
                          face="happy"
                          skinId={skin.id}
                          glowIntensity="normal"
                        />
                      </button>

                      {/* Name + Description + Buy/Equip/Take Off */}
                      <div className="relative z-10">
                        <h3 className="truncate font-[var(--font-display)] text-xs sm:text-sm font-semibold text-white">
                          {skin.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#ABA0A6]">
                          {skin.description}
                        </p>

                        <button
                          type="button"
                          disabled={
                            isBusy ||
                            (isEquipped && skin.id === 'classic-red') ||
                            (!isOwned && !canAfford)
                          }
                          onClick={() => void handleSkinAction(skin)}
                          className={`mt-2.5 inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
                            isEquipped
                              ? skin.id === 'classic-red'
                                ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 opacity-80'
                                : 'border border-white/18 bg-white/10 text-white hover:border-[#EF233C]/60 hover:bg-[#EF233C]/22'
                              : isOwned
                                ? 'border border-emerald-400/45 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/28'
                                : canAfford
                                  ? 'bg-[#EF233C] text-white hover:bg-[#FF2E47]'
                                  : 'bg-white/8 text-[#8A7F85]'
                          }`}
                        >
                          {isBusy ? (
                            <span>Saving...</span>
                          ) : isEquipped ? (
                            <span>{skin.id === 'classic-red' ? 'Wearing' : 'Take Off'}</span>
                          ) : isOwned ? (
                            <span>Wear</span>
                          ) : (
                            <>
                              <Snowflake className="h-3.5 w-3.5 shrink-0 text-sky-200" />
                              <span className="font-mono tabular-nums">
                                {skin.price.toLocaleString()}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filteredClothes.map((item) => {
                  const meta = RARITY_META[item.rarity];
                  const isOwned = ownedClothSet.has(item.id);
                  const isEquipped = user.equippedCosmetics[item.category] === item.id;
                  const canAfford = user.snowflakes >= item.price;
                  const isBusy = busyId === item.id;

                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => {
                        if (!isEquipped) {
                          setPreviewPatch({ [item.category]: item.id });
                          setPreviewLabel(item.name);
                        }
                      }}
                      onMouseLeave={() => {
                        setPreviewPatch(null);
                        setPreviewLabel(null);
                      }}
                      className={`frost-wardrobe-card relative flex flex-col justify-between rounded-2xl p-3 sm:p-3.5 transition-transform duration-300 hover:-translate-y-0.5 ${meta.frameClass}`}
                    >
                      <RarityCornerAccents rarity={item.rarity} />

                      {/* Top Rarity & Status Row */}
                      <div className="relative z-10 flex items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[0.14em] ${meta.textClass}`}
                        >
                          {meta.label}
                        </span>
                        {isEquipped ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-300">
                            <Check className="h-3 w-3" strokeWidth={2.6} />
                            <span>On</span>
                          </span>
                        ) : isOwned ? (
                          <span className="text-[10px] font-medium text-[#B8AEB2]">
                            Owned
                          </span>
                        ) : null}
                      </div>

                      {/* Standalone Clothing SVG Preview */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!isEquipped) {
                            setPreviewPatch({ [item.category]: item.id });
                            setPreviewLabel(item.name);
                          }
                        }}
                        aria-label={`Preview ${item.name}`}
                        className="relative z-10 my-2.5 flex h-[66px] sm:h-[74px] cursor-pointer items-center justify-center"
                      >
                        <ClothingPreviewSvg item={item} size={isPhone ? 58 : 68} />
                      </button>

                      {/* Name + Description + Buy/Equip/Take Off */}
                      <div className="relative z-10">
                        <h3 className="truncate font-[var(--font-display)] text-xs sm:text-sm font-semibold text-white">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#ABA0A6]">
                          {item.description}
                        </p>

                        <button
                          type="button"
                          disabled={isBusy || (!isOwned && !canAfford)}
                          onClick={() => void handleClothingAction(item)}
                          className={`mt-2.5 inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
                            isEquipped
                              ? 'border border-white/18 bg-white/10 text-white hover:border-[#EF233C]/60 hover:bg-[#EF233C]/22'
                              : isOwned
                                ? 'border border-emerald-400/45 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/28'
                                : canAfford
                                  ? 'bg-[#EF233C] text-white hover:bg-[#FF2E47]'
                                  : 'bg-white/8 text-[#8A7F85]'
                          }`}
                        >
                          {isBusy ? (
                            <span>Saving...</span>
                          ) : isEquipped ? (
                            <span>Take Off</span>
                          ) : isOwned ? (
                            <span>Wear</span>
                          ) : (
                            <>
                              <Snowflake className="h-3.5 w-3.5 shrink-0 text-sky-200" />
                              <span className="font-mono tabular-nums">
                                {item.price.toLocaleString()}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
