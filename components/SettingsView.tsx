'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Moon, RotateCcw, Settings, Snowflake } from 'lucide-react';

interface SettingsViewProps {
  snowEnabled: boolean;
  onToggleSnow: (next: boolean) => void;
  onReplayIntro: () => void;
}

export default function SettingsView({
  snowEnabled,
  onToggleSnow,
  onReplayIntro,
}: SettingsViewProps) {
  const [lockShakeKey, setLockShakeKey] = useState(0);

  return (
    <section
      aria-label="Frost Settings"
      className="mx-auto w-full max-w-2xl px-3.5 sm:px-8 py-7 sm:py-16"
    >
      <div className="mb-6 sm:mb-9 border-b border-white/[0.08] pb-5 sm:pb-6">
        <div className="flex items-center gap-2 text-xs text-[#E85D6E]">
          <Settings className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span>Preferences</span>
        </div>
        <h1
          className="mt-2 font-[var(--font-display)] text-2xl sm:text-4xl font-semibold tracking-tight text-white"
          style={{ textWrap: 'balance' }}
        >
          Settings
        </h1>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#A69B9F]">
          Adjust snowfall effects or replay the opening animation.
        </p>
      </div>

      <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 shadow-[0_18px_50px_-24px_rgba(239,35,60,0.38)]">
        {/* Snow Toggle Setting */}
        <div className="flex items-center justify-between gap-4 sm:gap-6 p-4 sm:p-6">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-[#EF233C]/26 bg-[#EF233C]/10 text-[#FF4D60]">
              <Snowflake className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-medium text-white">Snowfall</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#9D9297]">
                Turn the falling snow across Frost on or off.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={snowEnabled}
            aria-label="Toggle snowfall"
            onClick={() => onToggleSnow(!snowEnabled)}
            className={`relative inline-flex h-8 w-15 shrink-0 cursor-pointer items-center rounded-full border p-1 transition-colors duration-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
              snowEnabled
                ? 'border-[#FF4D60]/70 bg-[#EF233C]/85 shadow-[0_0_20px_-4px_rgba(239,35,60,0.85)]'
                : 'border-white/15 bg-[#1B1518]'
            }`}
          >
            <motion.span
              animate={{ x: snowEnabled ? 28 : 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="block h-6 w-6 rounded-full bg-white shadow-md"
            />
          </button>
        </div>

        {/* Locked Dark Red Glow Theme */}
        <div className="flex flex-col gap-3.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-[#EF233C]/26 bg-[#EF233C]/10 text-[#FF4D60]">
              <Moon className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-medium text-white">Appearance</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#9D9297]">
                Dark theme with red glow is permanent and cannot be changed.
              </p>
            </div>
          </div>

          <motion.button
            key={lockShakeKey}
            type="button"
            onClick={() => setLockShakeKey((k) => k + 1)}
            aria-label="Dark red glow theme is locked"
            animate={
              lockShakeKey > 0
                ? { x: [0, -5, 5, -3, 3, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="inline-flex h-10 shrink-0 self-start sm:self-auto cursor-not-allowed items-center gap-2 rounded-lg border border-white/10 bg-[#161014] px-3.5 text-xs font-medium text-[#BFB4B8] whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5 text-[#FF4D60]" strokeWidth={2} />
            <span>Dark · Red Glow</span>
          </motion.button>
        </div>

        {/* Replay Intro Animation */}
        <div className="flex flex-col gap-3.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#D8CFD2]">
              <RotateCcw className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-medium text-white">Opening Animation</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#9D9297]">
                Watch the Frost logo drop, slide, shake, and snowfall entrance again.
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onReplayIntro}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex h-10 shrink-0 self-start sm:self-auto cursor-pointer items-center gap-2 rounded-lg border border-[#EF233C]/35 bg-[#EF233C]/12 px-4 text-xs font-medium text-[#FCECEF] whitespace-nowrap transition-colors duration-400 hover:border-[#EF233C]/65 hover:bg-[#EF233C]/22 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#FF4D60]" strokeWidth={2} />
            <span>Replay Intro</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
