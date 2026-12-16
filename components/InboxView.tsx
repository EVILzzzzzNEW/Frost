'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Gift, Inbox, Snowflake, Sparkles } from 'lucide-react';
import { GlowingName } from './GlowingName';
import SnowflakePackIcon from './SnowflakePackIcons';
import {
  claimInboxPack,
  type FrostUser,
  type InboxPackItem,
} from '@/lib/frost-db';

interface InboxViewProps {
  user: FrostUser;
  items: InboxPackItem[];
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const BURST_RAYS = [
  { dx: -115, dy: -85, delay: 0.02 },
  { dx: 118, dy: -82, delay: 0.04 },
  { dx: -135, dy: 12, delay: 0.06 },
  { dx: 138, dy: 16, delay: 0.03 },
  { dx: -88, dy: 105, delay: 0.08 },
  { dx: 92, dy: 102, delay: 0.05 },
  { dx: 0, dy: -132, delay: 0.01 },
  { dx: 0, dy: 125, delay: 0.07 },
  { dx: -62, dy: -120, delay: 0.09 },
  { dx: 66, dy: -118, delay: 0.05 },
];

export default function InboxView({ user, items }: InboxViewProps) {
  const [openingItem, setOpeningItem] = useState<InboxPackItem | null>(null);
  const [openedPhase, setOpenedPhase] = useState<'shaking' | 'burst' | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const handleGetPack = async (item: InboxPackItem) => {
    if (claimingId || openingItem) return;
    setClaimingId(item.id);
    setOpeningItem(item);
    setOpenedPhase('shaking');

    // Start Firestore claim right away while pack charges & shakes
    const claimPromise = claimInboxPack(user, item).catch(() => {
      // Handled gracefully
    });

    window.setTimeout(() => {
      setOpenedPhase('burst');
    }, 850);

    await claimPromise;

    window.setTimeout(() => {
      setOpeningItem(null);
      setOpenedPhase(null);
      setClaimingId(null);
    }, 2400);
  };

  return (
    <section
      aria-label="Frost Inbox"
      className="mx-auto w-full max-w-3xl px-3.5 sm:px-8 py-7 sm:py-16"
    >
      {/* Header */}
      <div className="mb-6 sm:mb-8 flex flex-wrap items-end justify-between gap-3 sm:gap-4 border-b border-white/[0.08] pb-4 sm:pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-sky-300">
            <Inbox className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Frost Inbox</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="font-mono text-[#9E9397]">ID #{user.userId}</span>
          </div>
          <h1 className="mt-1.5 font-[var(--font-display)] text-2xl sm:text-4xl font-semibold tracking-tight text-white">
            Snowflake Gifts
          </h1>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-sky-400/25 bg-sky-500/10 px-3.5 py-2">
          <Snowflake className="h-4 w-4 text-sky-300" strokeWidth={2} />
          <span className="font-mono text-sm font-semibold tabular-nums text-white">
            {user.snowflakes.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Inbox List */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0F0B0D]/85 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#171115] text-[#8E8388]">
            <Gift className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <h2 className="mt-4 font-[var(--font-display)] text-lg font-semibold text-white">
            Your Inbox is Empty
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#9E9397]">
            Share your 4-digit User ID (<span className="font-mono text-white">#{user.userId}</span>) with friends so they can send you snowflake packs.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -10 }}
                transition={{ duration: 0.45, ease: SMOOTH_EASE }}
                className="flex flex-col gap-3.5 sm:gap-4 rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between shadow-[0_14px_40px_-22px_rgba(239,35,60,0.45)]"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#161015]">
                    <SnowflakePackIcon amount={item.packAmount} size={60} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-lg sm:text-xl font-bold tabular-nums text-white">
                      <Snowflake className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-sky-300" strokeWidth={2} />
                      <span className="truncate">+{item.packAmount.toLocaleString()} Snowflakes</span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#B8AEB2]">
                      From{' '}
                      <GlowingName
                        name={item.senderName}
                        colorId={item.senderNameColor}
                        cosmetics={item.senderCosmetics}
                        miniFrostSize={20}
                        className="font-semibold"
                      />
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  disabled={claimingId !== null}
                  onClick={() => void handleGetPack(item)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#EF233C] px-6 text-sm font-semibold text-white shadow-[0_10px_26px_-8px_rgba(239,35,60,0.75)] transition-colors hover:bg-[#FF2E47] disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" strokeWidth={2} />
                  <span>Get</span>
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pack-Opening Celebration Overlay */}
      <AnimatePresence>
        {openingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/82 p-6 backdrop-blur-lg"
          >
            <div className="relative flex h-64 w-64 items-center justify-center">
              {/* Radiant glow backdrop */}
              <motion.div
                aria-hidden="true"
                animate={
                  openedPhase === 'burst'
                    ? { scale: [0.8, 2.3], opacity: [0.85, 0] }
                    : { scale: [0.9, 1.15, 0.95], opacity: [0.35, 0.65, 0.4] }
                }
                transition={{
                  duration: openedPhase === 'burst' ? 1.1 : 0.85,
                  ease: SMOOTH_EASE,
                }}
                className="pointer-events-none absolute h-44 w-44 rounded-full bg-sky-400/35 blur-2xl"
              />

              {/* Pack Shaking -> Popping Open */}
              <motion.div
                animate={
                  openedPhase === 'shaking'
                    ? {
                        rotate: [0, -10, 12, -14, 14, -8, 8, 0],
                        scale: [1, 1.08, 0.96, 1.14, 1.04, 1.22],
                      }
                    : {
                        scale: [1.25, 1.55, 0],
                        opacity: [1, 1, 0],
                        rotate: [0, -8, 12],
                      }
                }
                transition={{
                  duration: openedPhase === 'shaking' ? 0.82 : 0.45,
                  ease: SMOOTH_EASE,
                }}
              >
                <SnowflakePackIcon amount={openingItem.packAmount} size={136} />
              </motion.div>

              {/* Bursting Snowflakes Explosion */}
              {openedPhase === 'burst' && (
                <>
                  {BURST_RAYS.map((ray, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                      animate={{
                        x: ray.dx,
                        y: ray.dy,
                        scale: [0.3, 1.25, 0],
                        opacity: [1, 1, 0],
                        rotate: 180,
                      }}
                      transition={{
                        duration: 1.25,
                        delay: ray.delay,
                        ease: SMOOTH_EASE,
                      }}
                      className="pointer-events-none absolute text-sky-300 drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]"
                    >
                      <Snowflake className="h-7 w-7" strokeWidth={2.2} />
                    </motion.div>
                  ))}

                  <motion.div
                    initial={{ opacity: 0, scale: 0.65, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.12, ease: SMOOTH_EASE }}
                    className="absolute flex flex-col items-center text-center"
                  >
                    <div className="flex items-center gap-2 font-mono text-4xl sm:text-5xl font-bold tabular-nums text-white drop-shadow-[0_0_24px_rgba(56,189,248,0.85)]">
                      <Snowflake className="h-9 w-9 text-sky-300" strokeWidth={2.2} />
                      <span>+{openingItem.packAmount.toLocaleString()}</span>
                    </div>
                    <p className="mt-2 text-sm text-sky-200">
                      Added to your account!
                    </p>
                  </motion.div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
