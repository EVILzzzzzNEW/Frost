'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Snowflake, Wallet } from 'lucide-react';
import SnowflakePackIcon from './SnowflakePackIcons';
import XylorixPaymentModal from './XylorixPaymentModal';
import {
  SNOWFLAKE_STORE_PACKS,
  type SnowflakeStorePackDef,
} from '@/lib/frost-catalog';
import type { FrostUser } from '@/lib/frost-db';

interface SnowflakeStoreViewProps {
  user: FrostUser;
  onBack: () => void;
  isPhone?: boolean;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const CARD_THEME: Record<
  SnowflakeStorePackDef['accent'],
  {
    surface: string;
    border: string;
    glow: string;
    tierText: string;
    countAccent: string;
    button: string;
  }
> = {
  ice: {
    surface:
      'bg-[radial-gradient(ellipse_at_50%_22%,rgba(56,189,248,0.22),rgba(12,18,28,0.96)_58%,rgba(8,10,16,0.98)_100%)]',
    border: 'border-sky-400/35 hover:border-sky-300/65',
    glow: 'shadow-[0_24px_56px_-24px_rgba(56,189,248,0.45)]',
    tierText: 'text-sky-300',
    countAccent: 'text-sky-200',
    button:
      'bg-sky-400 text-[#04131E] hover:bg-sky-300 shadow-[0_12px_28px_-8px_rgba(56,189,248,0.65)]',
  },
  glacier: {
    surface:
      'bg-[radial-gradient(ellipse_at_50%_22%,rgba(168,85,247,0.28),rgba(20,11,32,0.96)_58%,rgba(10,7,16,0.98)_100%)]',
    border: 'border-purple-400/45 hover:border-amber-300/65',
    glow: 'shadow-[0_26px_64px_-22px_rgba(168,85,247,0.55)]',
    tierText: 'text-purple-300',
    countAccent: 'text-purple-100',
    button:
      'bg-gradient-to-r from-purple-500 to-amber-400 text-[#0B0612] hover:brightness-110 shadow-[0_12px_30px_-8px_rgba(168,85,247,0.7)]',
  },
  royal: {
    surface:
      'bg-[radial-gradient(ellipse_at_50%_22%,rgba(239,35,60,0.34),rgba(30,10,18,0.96)_58%,rgba(12,6,10,0.98)_100%)]',
    border: 'border-amber-300/50 hover:border-amber-200/80',
    glow: 'shadow-[0_28px_72px_-20px_rgba(239,35,60,0.62)]',
    tierText: 'text-amber-300',
    countAccent: 'text-amber-100',
    button:
      'bg-gradient-to-r from-[#EF233C] via-rose-500 to-amber-400 text-white hover:brightness-110 shadow-[0_14px_34px_-8px_rgba(239,35,60,0.8)]',
  },
};

export default function SnowflakeStoreView({
  user,
  onBack,
  isPhone = false,
}: SnowflakeStoreViewProps) {
  const [selectedPack, setSelectedPack] =
    useState<SnowflakeStorePackDef | null>(null);

  return (
    <section
      aria-label="Snowflakes Store"
      className="mx-auto w-full max-w-5xl px-3.5 sm:px-8 py-6 sm:py-12"
    >
      {/* Top Action Bar: Back + Live Frost Snowflakes Balance */}
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-xs sm:text-sm font-medium text-[#E5DDE0] transition-colors hover:border-white/25 hover:text-white whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 rounded-xl border border-sky-400/25 bg-sky-500/10 px-3.5 py-2">
          <Snowflake className="h-4 w-4 shrink-0 text-sky-300" strokeWidth={2} />
          <span className="font-mono text-sm font-bold tabular-nums text-white">
            {user.snowflakes.toLocaleString()}
          </span>
          <span className="hidden sm:inline text-xs text-sky-200/80">
            snowflakes
          </span>
        </div>
      </div>

      {/* Storefront Heading */}
      <div className="mt-7 sm:mt-9 text-center">
        <h1 className="mx-auto max-w-2xl text-balance font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Snowflakes Store
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-xs sm:text-sm text-[#A69B9F]">
          Top up your Snowflakes using Krons (₭) through your connected Xylorix wallet.
        </p>
      </div>

      {/* 3 Vertical 9:16 Pack Cards (100, 500, 1,000 Snowflakes) */}
      <div className="mx-auto mt-8 sm:mt-10 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3 place-items-center">
        {SNOWFLAKE_STORE_PACKS.map((pack, idx) => {
          const theme = CARD_THEME[pack.accent];
          return (
            <motion.article
              key={pack.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.06,
                ease: SMOOTH_EASE,
              }}
              className={`relative flex aspect-[9/16] w-full max-w-[276px] sm:max-w-[292px] flex-col justify-between overflow-hidden rounded-3xl border p-5 sm:p-6 transition-colors duration-300 ${theme.surface} ${theme.border} ${theme.glow}`}
            >
              {/* Top Tier Line */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[11px] font-semibold tracking-wider ${theme.tierText}`}
                >
                  {pack.tierLabel}
                </span>
                <Snowflake
                  className={`h-4 w-4 shrink-0 ${theme.tierText}`}
                  strokeWidth={2}
                />
              </div>

              {/* Center Pack Visual & Denomination */}
              <div className="flex flex-1 flex-col items-center justify-center py-3 text-center">
                <SnowflakePackIcon
                  amount={pack.amount}
                  size={isPhone ? 114 : 128}
                  className="drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
                />
                <p className="mt-4 font-mono text-4xl font-bold tracking-tight tabular-nums text-white">
                  {pack.amount.toLocaleString()}
                </p>
                <p
                  className={`mt-0.5 text-xs font-semibold tracking-wide ${theme.countAccent}`}
                >
                  Snowflakes
                </p>
              </div>

              {/* Bottom Contiguous Purchase Block */}
              <div className="space-y-4">
                <div className="border-t border-white/10 pt-3.5 text-left">
                  <h2 className="font-[var(--font-display)] text-lg font-bold text-white">
                    {pack.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#C9BFC5]">
                    {pack.subtitle}
                  </p>
                  <p className="mt-2 text-[11px] text-[#9A8F96]">
                    {pack.perkLine}
                  </p>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[#A89DA4]">Price</span>
                  <span className="font-mono text-2xl font-bold tabular-nums text-amber-300">
                    ₭ {pack.krons.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPack(pack)}
                  className={`inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-bold whitespace-nowrap transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] ${theme.button}`}
                >
                  <span>Buy</span>
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Quiet Payment Method Note */}
      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#8E838A]">
        <Wallet className="h-3.5 w-3.5 shrink-0 text-violet-300" strokeWidth={2} />
        <span>Powered by Xylorix · Paid in Krons (₭)</span>
      </div>

      {/* Xylorix Payment Window Modal */}
      <AnimatePresence>
        {selectedPack && (
          <XylorixPaymentModal
            user={user}
            pack={selectedPack}
            onClose={() => setSelectedPack(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
