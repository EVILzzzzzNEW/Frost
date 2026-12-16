'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowRight, Check, KeyRound } from 'lucide-react';
import FrostLogo from './FrostLogo';
import { GlowingName } from './GlowingName';
import { getEffectiveNameColor } from '@/lib/frost-catalog';
import { loginWithCode, type FrostUser } from '@/lib/frost-db';

interface LoginViewProps {
  onLoginSuccess: (user: FrostUser) => void;
  onOpenDebug: () => void;
  isPhone?: boolean;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function LoginView({
  onLoginSuccess,
  onOpenDebug,
  isPhone = false,
}: LoginViewProps) {
  const [inputValue, setInputValue] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchedUser, setMatchedUser] = useState<FrostUser | null>(null);
  const [checkClicked, setCheckClicked] = useState(false);

  const handleChange = (raw: string) => {
    setError(null);

    // Detect secret command silently without leaking anywhere in UI
    if (raw.trim().toLowerCase() === '/debug') {
      setInputValue('');
      onOpenDebug();
      return;
    }

    // Allow starting with "/" so secret command can be typed seamlessly;
    // otherwise format cleanly as 4 uppercase letters.
    if (raw.startsWith('/')) {
      setInputValue(raw.slice(0, 6));
      return;
    }

    const lettersOnly = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    setInputValue(lettersOnly);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking || matchedUser) return;

    const trimmed = inputValue.trim();
    if (trimmed.toLowerCase() === '/debug') {
      setInputValue('');
      onOpenDebug();
      return;
    }

    const code = trimmed.toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) {
      setError('Please enter a valid 4-letter login code.');
      return;
    }

    setChecking(true);
    setError(null);

    try {
      const user = await loginWithCode(code);
      if (!user) {
        setError('Login code not found. Please check your 4-letter code.');
        setChecking(false);
        return;
      }

      // Trigger jump + green checkmark click + greeting sequence
      setMatchedUser(user);
      setChecking(false);

      window.setTimeout(() => {
        setCheckClicked(true);
      }, 420);

      window.setTimeout(() => {
        onLoginSuccess(user);
      }, 2150);
    } catch {
      setError('Unable to verify code right now. Please try again.');
      setChecking(false);
    }
  };

  const matchedColor = matchedUser
    ? getEffectiveNameColor(
        matchedUser.subscriptionTier,
        matchedUser.subscriptionExpiresAt,
        matchedUser.nameColor
      )
    : 'normal';

  return (
    <section
      aria-label="Login to Frost"
      className={
        isPhone
          ? 'mx-auto flex min-h-[calc(100dvh-7.5rem)] w-full max-w-xl flex-col items-center justify-center px-3.5 py-5'
          : 'mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-xl flex-col items-center justify-center px-4 sm:px-8 py-12'
      }
    >
      <div className="w-full rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 p-5 sm:p-10 shadow-[0_24px_64px_-24px_rgba(239,35,60,0.45)]">
        {/* Mascot Greeting Stage */}
        <div className="relative flex flex-col items-center justify-center pt-2 pb-4 sm:pt-4 sm:pb-6">
          {/* Speech Bubble */}
          <AnimatePresence mode="wait">
            {!matchedUser ? (
              <motion.div
                key="bubble-hello"
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.94 }}
                transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                className="relative mb-5 rounded-xl border border-[#EF233C]/30 bg-[#191115] px-5 py-2.5 text-center shadow-[0_10px_28px_-12px_rgba(239,35,60,0.5)]"
              >
                <span className="font-[var(--font-display)] text-lg font-semibold text-white">
                  Hello!
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-[#EF233C]/30 bg-[#191115]"
                />
              </motion.div>
            ) : (
              <motion.div
                key="bubble-welcome"
                initial={{ opacity: 0, y: 10, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="relative mb-5 rounded-xl border border-emerald-400/40 bg-[#0D1E16] px-6 py-3 text-center shadow-[0_12px_36px_-10px_rgba(52,211,153,0.55)]"
              >
                <span className="font-[var(--font-display)] text-xl sm:text-2xl font-semibold text-white">
                  Hello{' '}
                  <GlowingName
                    name={matchedUser.name}
                    colorId={matchedColor}
                    cosmetics={matchedUser.equippedCosmetics}
                    miniFrostSize={26}
                    className="font-bold"
                  />
                  !
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-emerald-400/40 bg-[#0D1E16]"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Red Star Mascot + Jump-to-Click Green Checkmark */}
          <div
            className={`relative flex items-center justify-center ${
              isPhone ? 'h-36 w-48' : 'h-44 w-56'
            }`}
          >
            {/* Green Checkmark target that appears on success and gets clicked by Frost's jump */}
            <AnimatePresence>
              {matchedUser && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5, y: 12 }}
                  animate={{
                    opacity: 1,
                    scale: checkClicked ? [1, 0.78, 1.18, 1] : 1,
                    y: 0,
                  }}
                  transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                  className={`absolute -top-2 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    checkClicked
                      ? 'border-emerald-300 bg-emerald-500 text-white shadow-[0_0_32px_rgba(52,211,153,0.95)]'
                      : 'border-emerald-400/70 bg-emerald-500/20 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.45)]'
                  }`}
                >
                  <Check className="h-6 w-6" strokeWidth={3} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Burst ring when Frost taps the green checkmark */}
            {checkClicked && (
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.5, opacity: 0.9 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 0.85, ease: SMOOTH_EASE }}
                className="pointer-events-none absolute -top-2 right-4 z-10 h-12 w-12 rounded-full border-2 border-emerald-400"
              />
            )}

            {/* Smiling Red Star Mascot waving its hand, then jumping up to tap the green checkmark */}
            <motion.div
              animate={
                matchedUser
                  ? {
                      y: [0, 14, -56, -12, 0],
                      x: [0, 4, 28, 8, 0],
                      rotate: [0, -6, 16, -4, 0],
                      scaleX: [1, 1.14, 0.92, 1.06, 1],
                      scaleY: [1, 0.86, 1.1, 0.94, 1],
                    }
                  : {
                      y: [0, -7, 0],
                      rotate: [0, 1.2, -1.2, 0],
                    }
              }
              transition={
                matchedUser
                  ? { duration: 1.15, ease: SMOOTH_EASE }
                  : { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }
              }
              className="flex items-center justify-center"
            >
              <FrostLogo
                size={isPhone ? 116 : 146}
                face={matchedUser ? 'joy' : 'happy'}
                wavingHand={!matchedUser}
                cosmetics={matchedUser ? matchedUser.equippedCosmetics : undefined}
                glowIntensity="strong"
              />
            </motion.div>
          </div>
        </div>

        {/* Login Code Input Form */}
        <AnimatePresence mode="wait">
          {!matchedUser ? (
            <motion.form
              key="login-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease: SMOOTH_EASE }}
              className="space-y-4"
            >
              <div className="text-center">
                <label
                  htmlFor="frost-login-code-input"
                  className="font-[var(--font-display)] text-xl font-semibold tracking-tight text-white"
                >
                  Enter your login code
                </label>
                <p className="mt-1 text-xs text-[#9E9397]">
                  Sign in with your 4-letter uppercase access code
                </p>
              </div>

              <div className="relative mt-4">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#9E9397]"
                  strokeWidth={1.9}
                />
                <input
                  id="frost-login-code-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => handleChange(e.target.value)}
                  placeholder="ABCD"
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={6}
                  className="h-13 w-full rounded-xl border border-white/14 bg-[#09070A] pr-4 pl-11 text-center font-mono text-xl font-semibold tracking-[0.35em] text-white placeholder:tracking-[0.35em] placeholder:text-[#4F464B] transition-colors duration-400 focus:border-[#EF233C]/70 focus:outline-none focus:ring-2 focus:ring-[#EF233C]/30"
                />
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 rounded-xl border border-[#EF233C]/40 bg-[#EF233C]/12 px-3.5 py-2.5 text-xs text-[#FFB3BC]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={2} />
                  <span>{error}</span>
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={checking || inputValue.trim().length === 0}
                whileHover={checking ? undefined : { y: -1 }}
                whileTap={checking ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.4, ease: SMOOTH_EASE }}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#EF233C] px-5 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(239,35,60,0.75)] transition-all duration-500 hover:bg-[#FF2E47] disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D60]"
              >
                <span>{checking ? 'Checking code...' : 'Continue'}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} />
              </motion.button>
            </motion.form>
          ) : (
            <motion.div
              key="login-confirmed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: SMOOTH_EASE }}
              className="py-3 text-center"
            >
              <p className="text-sm text-emerald-300">
                Code verified · Loading your Frost profile...
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
