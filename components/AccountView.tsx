'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  LogOut,
  Palette,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Snowflake,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { AccountBannerBg, GlowingName } from './GlowingName';
import SnowflakePackIcon from './SnowflakePackIcons';
import {
  ACCOUNT_BANNERS,
  canUseTier,
  formatSubscriptionRemaining,
  getEffectiveBanner,
  getEffectiveNameColor,
  getEffectiveTier,
  NAME_COLORS,
  SNOWFLAKE_PACKS,
  type BannerId,
  type NameColorId,
  type PackAmount,
} from '@/lib/frost-catalog';
import {
  lookupUserById,
  redeemSubscriptionCode,
  sendSnowflakePack,
  updateAccountStyle,
  type DirectoryUser,
  type FrostUser,
} from '@/lib/frost-db';

interface AccountViewProps {
  user: FrostUser;
  onLogout: () => void;
  onOpenDebug?: () => void;
  onOpenStore?: () => void;
  isPhone?: boolean;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function AccountView({
  user,
  onLogout,
  onOpenDebug,
  onOpenStore,
  isPhone = false,
}: AccountViewProps) {
  const [showCode, setShowCode] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Appearance update feedback
  const [savingStyle, setSavingStyle] = useState(false);

  // Send Snowflakes by 4-digit User ID
  const [targetIdInput, setTargetIdInput] = useState('');
  const [searchingUser, setSearchingUser] = useState(false);
  const [foundRecipient, setFoundRecipient] = useState<DirectoryUser | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [sendingPack, setSendingPack] = useState<PackAmount | null>(null);
  const [transferSuccess, setTransferSuccess] = useState<string | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  // Subscription Purchase Code Modal (zero mention of debug anywhere)
  const [redeemTier, setRedeemTier] = useState<'pro' | 'premium' | null>(null);
  const [purchaseCodeInput, setPurchaseCodeInput] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  // Live 1-second tick for subscription expiration countdown
  const [now, setNow] = useState(() => Date.now());
  const hasStoredSub =
    user.subscriptionTier !== 'none' && user.subscriptionExpiresAt > 0;

  useEffect(() => {
    if (!hasStoredSub) return;
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasStoredSub]);

  const activeTier = getEffectiveTier(
    user.subscriptionTier,
    user.subscriptionExpiresAt,
    now
  );
  const hasActiveSubscription = activeTier !== 'none';
  const effectiveColor = getEffectiveNameColor(
    user.subscriptionTier,
    user.subscriptionExpiresAt,
    user.nameColor,
    now
  );
  const effectiveBanner = getEffectiveBanner(
    user.subscriptionTier,
    user.subscriptionExpiresAt,
    user.banner,
    now
  );

  const expirationTimerLabel = (() => {
    const diff = Math.max(0, user.subscriptionExpiresAt - now);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    if (days > 0) return `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
    if (hours > 0) return `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
    return `${pad(mins)}m ${pad(secs)}s`;
  })();

  const nameTapCountRef = useRef(0);
  const nameTapResetRef = useRef<number | null>(null);

  const handleNameTap = () => {
    if (!onOpenDebug) return;
    nameTapCountRef.current += 1;
    if (nameTapResetRef.current !== null) {
      window.clearTimeout(nameTapResetRef.current);
    }
    if (nameTapCountRef.current >= 20) {
      nameTapCountRef.current = 0;
      nameTapResetRef.current = null;
      onOpenDebug();
      return;
    }
    nameTapResetRef.current = window.setTimeout(() => {
      nameTapCountRef.current = 0;
      nameTapResetRef.current = null;
    }, 4000);
  };

  // Look up recipient immediately when 4 digits are entered (no synchronous setState in effect)
  const lookupSeqRef = useRef(0);
  const handleTargetIdChange = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '').slice(0, 4);
    setTargetIdInput(digits);
    setTransferSuccess(null);
    setTransferError(null);
    lookupSeqRef.current += 1;
    const seq = lookupSeqRef.current;

    if (digits.length < 4) {
      setFoundRecipient(null);
      setLookupError(null);
      setSearchingUser(false);
      return;
    }

    if (digits === user.userId) {
      setFoundRecipient(null);
      setLookupError('That is your own User ID. Enter another user’s 4-digit ID.');
      setSearchingUser(false);
      return;
    }

    setSearchingUser(true);
    setLookupError(null);

    lookupUserById(digits)
      .then((res) => {
        if (lookupSeqRef.current !== seq) return;
        if (!res) {
          setFoundRecipient(null);
          setLookupError(`No user found with ID #${digits}.`);
        } else {
          setFoundRecipient(res);
          setLookupError(null);
        }
      })
      .catch(() => {
        if (lookupSeqRef.current !== seq) return;
        setFoundRecipient(null);
        setLookupError('Unable to look up that User ID right now.');
      })
      .finally(() => {
        if (lookupSeqRef.current === seq) setSearchingUser(false);
      });
  };

  const handleCopyText = async (text: string, type: 'id' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'id') {
        setCopiedId(true);
        window.setTimeout(() => setCopiedId(false), 1800);
      } else {
        setCopiedCode(true);
        window.setTimeout(() => setCopiedCode(false), 1800);
      }
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSelectNameColor = async (colorId: NameColorId) => {
    if (savingStyle || colorId === effectiveColor) return;
    setSavingStyle(true);
    try {
      await updateAccountStyle(user, colorId, effectiveBanner);
    } finally {
      setSavingStyle(false);
    }
  };

  const handleSelectBanner = async (bannerId: BannerId) => {
    if (savingStyle || bannerId === effectiveBanner) return;
    setSavingStyle(true);
    try {
      await updateAccountStyle(user, effectiveColor, bannerId);
    } finally {
      setSavingStyle(false);
    }
  };

  const handleSendPack = async (amount: PackAmount) => {
    if (!foundRecipient || sendingPack !== null) return;
    if (user.snowflakes < amount) return;

    setSendingPack(amount);
    setTransferError(null);
    setTransferSuccess(null);

    try {
      await sendSnowflakePack(user, foundRecipient, amount);
      setTransferSuccess(
        `Sent ${amount.toLocaleString()} snowflakes pack to ${foundRecipient.name}!`
      );
    } catch (err) {
      setTransferError(
        err instanceof Error ? err.message : 'Unable to send snowflakes.'
      );
    } finally {
      setSendingPack(null);
    }
  };

  const handleRedeemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemTier || redeeming || !purchaseCodeInput.trim()) return;

    setRedeeming(true);
    setRedeemError(null);

    try {
      const res = await redeemSubscriptionCode(user, purchaseCodeInput, redeemTier);
      setRedeemSuccess(
        `${res.tier === 'premium' ? 'Premium' : 'Pro'} activated for ${res.durationLabel}! +${res.bonusSnowflakes.toLocaleString()} snowflakes added.`
      );
      setPurchaseCodeInput('');
      setRedeemTier(null);
    } catch (err) {
      setRedeemError(
        err instanceof Error ? err.message : 'Invalid purchase code.'
      );
    } finally {
      setRedeeming(false);
    }
  };

  const recipientColor = foundRecipient
    ? getEffectiveNameColor(
        foundRecipient.subscriptionTier,
        foundRecipient.subscriptionExpiresAt,
        foundRecipient.nameColor
      )
    : 'normal';

  const unlockedColors = NAME_COLORS.filter((c) => canUseTier(activeTier, c.minTier));
  const unlockedBanners = ACCOUNT_BANNERS.filter((b) => canUseTier(activeTier, b.minTier));

  return (
    <section
      aria-label="Frost Account"
      className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-8 px-3.5 sm:px-8 py-6 sm:py-14"
    >
      {/* 1. Profile Hero Card with Active Animated Banner */}
      <AccountBannerBg
        bannerId={effectiveBanner}
        className="rounded-2xl border border-[#EF233C]/25 p-4 sm:p-8 shadow-[0_24px_60px_-24px_rgba(239,35,60,0.45)]"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#E5DDE0]/85">
              <span>Frost Account</span>
              {activeTier !== 'none' && (
                <>
                  <span aria-hidden="true" className="text-white/35">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-emerald-300">
                    <Crown className="h-3.5 w-3.5" />
                    <span>
                      {activeTier} · {formatSubscriptionRemaining(user.subscriptionExpiresAt)}
                    </span>
                  </span>
                </>
              )}
            </div>

            {/* Locked Account Name — rendered in active glowing color */}
            <h1
              onClick={handleNameTap}
              className="w-fit select-none font-[var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight"
            >
              <GlowingName
                name={user.name}
                colorId={effectiveColor}
                cosmetics={user.equippedCosmetics}
                miniFrostSize={34}
              />
            </h1>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm text-[#D6CDD0]">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Snowflake className="h-4 w-4 text-sky-300" strokeWidth={2} />
                <strong className="text-white">{user.snowflakes.toLocaleString()}</strong>
                <span className="text-[#B8AEB2]">snowflakes</span>
                {onOpenStore && (
                  <button
                    type="button"
                    onClick={onOpenStore}
                    aria-label="Buy more snowflakes"
                    title="Buy snowflakes"
                    className="ml-1 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-sky-400/35 bg-sky-500/20 text-sky-200 transition-colors hover:bg-sky-400 hover:text-[#04131E] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                )}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Flame className="h-4 w-4 text-amber-400" strokeWidth={2} />
                <strong className="text-white">{user.feedStreak}d</strong>
                <span className="text-[#B8AEB2]">FROST streak</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 self-start rounded-xl border border-white/15 bg-black/40 px-4 text-xs font-semibold text-[#EFE8EA] backdrop-blur-sm transition-colors hover:border-[#EF233C]/60 hover:bg-[#EF233C]/20 hover:text-white"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.9} />
            <span>Log Out</span>
          </button>
        </div>

        {/* Credentials Row: 4-Digit User ID + Hideable 4-Letter Login Code */}
        <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-2.5 sm:gap-3 rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 sm:px-4 sm:py-3 backdrop-blur-md">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[#B8AEB2]">
                User ID (For Receiving Snowflakes)
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tracking-widest tabular-nums text-white">
                {user.userId}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyText(user.userId, 'id')}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.06] px-3 text-xs font-medium text-white transition-colors hover:border-white/30"
            >
              {copiedId ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedId ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2.5 sm:gap-3 rounded-xl border border-white/12 bg-black/45 px-3.5 py-2.5 sm:px-4 sm:py-3 backdrop-blur-md">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-[#B8AEB2]">
                Login Code
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tracking-[0.3em] text-white">
                {showCode ? user.loginCode : '••••'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                aria-label={showCode ? 'Hide login code' : 'Unhide login code'}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.06] px-3 text-xs font-medium text-white transition-colors hover:border-white/30"
              >
                {showCode ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                <span>{showCode ? 'Hide' : 'Unhide'}</span>
              </button>
              {showCode && (
                <button
                  type="button"
                  onClick={() => void handleCopyText(user.loginCode, 'code')}
                  aria-label="Copy login code"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/14 bg-white/[0.06] text-white hover:border-white/30"
                >
                  {copiedCode ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </AccountBannerBg>

      {/* Subscription Activation Success Banner */}
      <AnimatePresence>
        {redeemSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{redeemSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setRedeemSuccess(null)}
              className="cursor-pointer text-emerald-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Appearance Customization (ONLY visible when user has active Pro or Premium) */}
      {activeTier !== 'none' && (
        <div className="rounded-2xl border border-white/10 bg-[#0F0B0D]/90 p-4 sm:p-8 space-y-5 sm:space-y-6">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <Palette className="h-5 w-5 shrink-0 text-purple-400" strokeWidth={1.9} />
              <div>
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                  Name Color &amp; Account Banner
                </h2>
                <p className="text-xs text-[#9E9397]">
                  Your glowing name appears everywhere on Frost. Switch back to normal anytime.
                </p>
              </div>
            </div>
          </div>

          {/* Name Color Preview Cards showing user's ACTUAL name */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#B8AEB2]">
              Name Color Preview
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
              {unlockedColors.map((colorDef) => {
                const selected = effectiveColor === colorDef.id;
                return (
                  <button
                    key={colorDef.id}
                    type="button"
                    disabled={savingStyle}
                    onClick={() => void handleSelectNameColor(colorDef.id)}
                    className={`flex cursor-pointer flex-col items-start justify-between rounded-xl border p-3 sm:p-4 text-left transition-all duration-400 ${
                      selected
                        ? 'border-emerald-400/70 bg-[#18121B] shadow-[0_0_24px_-8px_rgba(52,211,153,0.65)]'
                        : 'border-white/10 bg-[#0B080A] hover:border-white/25'
                    }`}
                  >
                    <span className="w-full font-[var(--font-display)] text-base sm:text-lg font-bold">
                      <GlowingName
                        name={user.name}
                        colorId={colorDef.id}
                        cosmetics={user.equippedCosmetics}
                        miniFrostSize={20}
                      />
                    </span>
                    <div className="mt-2 sm:mt-2.5 flex w-full items-center justify-between text-[11px]">
                      <span className="text-[#A89EA2]">{colorDef.label}</span>
                      {selected && (
                        <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.5} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Account Banner Preview Cards */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#B8AEB2]">
              Account Banner Preview
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {unlockedBanners.map((bannerDef) => {
                const selected = effectiveBanner === bannerDef.id;
                return (
                  <button
                    key={bannerDef.id}
                    type="button"
                    disabled={savingStyle}
                    onClick={() => void handleSelectBanner(bannerDef.id)}
                    className={`group overflow-hidden rounded-xl border text-left cursor-pointer transition-all duration-400 ${
                      selected
                        ? 'border-emerald-400/75 ring-1 ring-emerald-400/40'
                        : 'border-white/10 hover:border-white/28'
                    }`}
                  >
                    <AccountBannerBg
                      bannerId={bannerDef.id}
                      className="flex h-20 items-end p-3"
                    >
                      <GlowingName
                        name={user.name}
                        colorId={effectiveColor}
                        cosmetics={user.equippedCosmetics}
                        miniFrostSize={18}
                        className="font-[var(--font-display)] text-sm font-bold truncate"
                      />
                    </AccountBannerBg>
                    <div className="flex items-center justify-between bg-[#0B080A] px-3 py-2 text-xs">
                      <span className="text-[#D4CBD0]">{bannerDef.label}</span>
                      {selected && (
                        <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.5} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Transfer Snowflakes to Another User by 4-Digit User ID */}
      <div className="rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 p-4 sm:p-8">
        <div className="border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2 text-xs text-sky-300">
            <Send className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Snowflake Transfer</span>
          </div>
          <h2 className="mt-1 font-[var(--font-display)] text-xl font-semibold text-white">
            Send Snowflakes to Another User
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#9E9397]">
            Enter a recipient&apos;s 4-digit User ID to find them and send a snowflake pack to their Inbox.
          </p>
        </div>

        {/* 4-Digit ID Search Box */}
        <div className="mt-5 max-w-sm">
          <label
            htmlFor="frost-transfer-id"
            className="block text-xs font-medium text-[#C8BEC2]"
          >
            Recipient 4-digit User ID
          </label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8F8489]"
              strokeWidth={2}
            />
            <input
              id="frost-transfer-id"
              type="text"
              inputMode="numeric"
              value={targetIdInput}
              onChange={(e) => handleTargetIdChange(e.target.value)}
              placeholder="e.g. 4821"
              maxLength={4}
              className="h-11 w-full rounded-xl border border-white/14 bg-[#09070A] pr-4 pl-10 font-mono text-base tracking-[0.25em] text-white placeholder:tracking-normal placeholder:text-[#5E5459] focus:border-sky-400/65 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
            />
          </div>
        </div>

        {/* Lookup Result */}
        <div className="mt-4">
          {searchingUser && (
            <p className="text-xs text-[#9E9397]">Searching for user #{targetIdInput}...</p>
          )}
          {lookupError && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF233C]/35 bg-[#EF233C]/12 px-3.5 py-2.5 text-xs text-[#FFB3BC]">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4D60]" />
              <span>{lookupError}</span>
            </div>
          )}
          {foundRecipient && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: SMOOTH_EASE }}
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3"
            >
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-5 w-5 shrink-0 text-emerald-400" strokeWidth={2} />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                    Recipient Found · ID #{foundRecipient.userId}
                  </p>
                  <p className="font-[var(--font-display)] text-lg font-bold">
                    <GlowingName
                      name={foundRecipient.name}
                      colorId={recipientColor}
                      cosmetics={foundRecipient.equippedCosmetics}
                      miniFrostSize={24}
                    />
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {transferSuccess && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-4 py-2.5 text-xs font-medium text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{transferSuccess}</span>
          </div>
        )}

        {transferError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#EF233C]/35 bg-[#EF233C]/12 px-4 py-2.5 text-xs text-[#FFB3BC]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4D60]" />
            <span>{transferError}</span>
          </div>
        )}

        {/* 5 Snowflake Pack Cards (50, 100, 300, 500, 1000) */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SNOWFLAKE_PACKS.map((pack) => {
            const canAfford = user.snowflakes >= pack.amount;
            const canSend = Boolean(foundRecipient) && canAfford && sendingPack === null;
            const isSendingThis = sendingPack === pack.amount;

            return (
              <div
                key={pack.amount}
                className={`flex flex-col items-center justify-between rounded-xl border p-3 sm:p-4 text-center transition-all duration-400 ${
                  canAfford
                    ? 'border-white/12 bg-[#140E13] hover:border-sky-400/45'
                    : 'border-white/6 bg-[#0B080A]/65 opacity-45'
                }`}
              >
                <SnowflakePackIcon amount={pack.amount} size={isPhone ? 54 : 66} />
                <div className="mt-2">
                  <p className="font-mono text-base font-bold tabular-nums text-white">
                    {pack.amount.toLocaleString()}
                  </p>
                  <p className="text-xs font-medium text-sky-300">{pack.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#8E8388]">{pack.subtitle}</p>
                </div>

                <button
                  type="button"
                  disabled={!canSend}
                  onClick={() => void handleSendPack(pack.amount)}
                  className="mt-3.5 inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#EF233C] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#FF2E47] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-[#8E8388]"
                >
                  <Send className="h-3 w-3" />
                  <span>
                    {isSendingThis
                      ? 'Sending...'
                      : !canAfford
                        ? 'Need More'
                        : 'Send'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Subscription Cards — 2 Vertical 9:16 Cards under Account */}
      <div className="pt-2">
        <div className="mb-6 text-center">
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Frost Subscriptions
          </h2>
          <p className="mt-1.5 text-sm text-[#9E9397]">
            Unlock glowing animated names, custom account banners, bonus snowflakes, and watermark-free hosting.
          </p>
        </div>

        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2 place-items-center">
          {/* Card 1: Pro (9:16 Vertical Aspect Ratio, Glowing Purple & Green) */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className="frost-banner-animated frost-banner-pro-aura relative flex aspect-[9/16] w-full max-w-[276px] sm:max-w-[300px] flex-col justify-between overflow-hidden rounded-3xl border border-emerald-400/50 p-5 sm:p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-300">
                  Tier 01
                </span>
                <Crown className="h-5 w-5 text-purple-300" strokeWidth={2} />
              </div>

              <h3 className="mt-4 font-[var(--font-display)] text-3xl font-bold">
                <GlowingName name="Frost Pro" colorId="pro-aura" />
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#E2D9EC]/85">
                Signature purple &amp; green glowing identity with watermark-free HTML hosting.
              </p>

              {/* Bonus Snowflakes Callout */}
              <div className="mt-5 rounded-xl border border-white/15 bg-black/35 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-2 font-mono text-xl font-bold tabular-nums text-white">
                  <Snowflake className="h-5 w-5 text-emerald-300" />
                  <span>+1,500</span>
                </div>
                <p className="mt-0.5 text-[11px] text-purple-200/80">
                  Instant Snowflakes Bonus
                </p>
              </div>

              {/* Perks List */}
              <ul className="mt-5 space-y-2.5 text-xs text-[#F3EEF8]">
                <li className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <span>Animated purple &amp; green glowing Pro Banner</span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-300" />
                  <span>Glowing purple &amp; green Name Color visible everywhere</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <span>Removes &ldquo;Hosted with Frost&rdquo; watermark on your sites</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled={hasActiveSubscription}
              onClick={() => {
                if (hasActiveSubscription) return;
                setRedeemTier('pro');
                setPurchaseCodeInput('');
                setRedeemError(null);
              }}
              className={
                hasActiveSubscription
                  ? 'mt-6 inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-700/80 px-3 font-mono text-xs font-semibold tabular-nums text-zinc-200'
                  : 'mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-purple-500 to-emerald-400 text-sm font-bold text-[#070B09] shadow-[0_12px_30px_-8px_rgba(52,211,153,0.75)] transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]'
              }
            >
              {hasActiveSubscription ? (
                <>
                  <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-300" strokeWidth={2} />
                  <span>{expirationTimerLabel}</span>
                </>
              ) : (
                'Get'
              )}
            </button>
          </motion.div>

          {/* Card 2: Premium (9:16 Vertical Aspect Ratio, Prismatic Multi-Color Glow) */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className="frost-banner-animated frost-banner-plasma-rose relative flex aspect-[9/16] w-full max-w-[276px] sm:max-w-[300px] flex-col justify-between overflow-hidden rounded-3xl border border-amber-300/55 p-5 sm:p-6 shadow-[0_0_48px_-10px_rgba(244,114,182,0.58)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-300">
                  Tier 02
                </span>
                <Sparkles className="h-5 w-5 text-amber-300" strokeWidth={2} />
              </div>

              <h3 className="mt-4 font-[var(--font-display)] text-3xl font-bold">
                <GlowingName name="Frost Premium" colorId="solar-flare" />
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F5E1EC]/85">
                Full collection of 5 glowing animated name styles, 5 glowing banners, and maximum snowflakes.
              </p>

              {/* Bonus Snowflakes Callout */}
              <div className="mt-5 rounded-xl border border-amber-300/25 bg-black/35 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-2 font-mono text-xl font-bold tabular-nums text-white">
                  <Snowflake className="h-5 w-5 text-amber-300" />
                  <span>+3,000</span>
                </div>
                <p className="mt-0.5 text-[11px] text-amber-200/85">
                  Instant Snowflakes Bonus
                </p>
              </div>

              {/* Perks List */}
              <ul className="mt-5 space-y-2.5 text-xs text-[#FDF2F8]">
                <li className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>5 different glowing animated Name Colors</span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-300" />
                  <span>5 different glowing animated Account Banners</span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>Glowing name appears everywhere across Frost</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>Removes &ldquo;Hosted with Frost&rdquo; watermark on your sites</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled={hasActiveSubscription}
              onClick={() => {
                if (hasActiveSubscription) return;
                setRedeemTier('premium');
                setPurchaseCodeInput('');
                setRedeemError(null);
              }}
              className={
                hasActiveSubscription
                  ? 'mt-6 inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/15 bg-zinc-700/80 px-3 font-mono text-xs font-semibold tabular-nums text-zinc-200'
                  : 'mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 text-sm font-bold text-white shadow-[0_12px_30px_-8px_rgba(236,72,153,0.75)] transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]'
              }
            >
              {hasActiveSubscription ? (
                <>
                  <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-300" strokeWidth={2} />
                  <span>{expirationTimerLabel}</span>
                </>
              ) : (
                'Get'
              )}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Purchase Code Prompt Modal — NEVER mentions debug menu */}
      <AnimatePresence>
        {redeemTier && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Enter purchase code"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.4, ease: SMOOTH_EASE }}
              className="w-full max-w-md rounded-2xl border border-[#EF233C]/30 bg-[#0F0B0E] p-6 shadow-[0_28px_72px_-18px_rgba(239,35,60,0.55)]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-[var(--font-display)] text-lg font-semibold text-white">
                  Activate {redeemTier === 'premium' ? 'Frost Premium' : 'Frost Pro'}
                </h3>
                <button
                  type="button"
                  onClick={() => setRedeemTier(null)}
                  aria-label="Close modal"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-[#C9C0C3] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#A69B9F]">
                Enter your purchase code below to unlock{' '}
                {redeemTier === 'premium' ? 'Frost Premium' : 'Frost Pro'} and claim your bonus snowflakes.
              </p>

              <form onSubmit={handleRedeemSubmit} className="mt-5 space-y-4">
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8F8489]"
                    strokeWidth={2}
                  />
                  <input
                    type="text"
                    value={purchaseCodeInput}
                    onChange={(e) => {
                      setPurchaseCodeInput(e.target.value.toUpperCase());
                      setRedeemError(null);
                    }}
                    placeholder="Enter purchase code"
                    autoFocus
                    autoComplete="off"
                    maxLength={24}
                    className="h-11 w-full rounded-xl border border-white/14 bg-[#080609] pr-4 pl-10 font-mono text-sm tracking-widest text-white placeholder:tracking-normal placeholder:text-[#5E5459] focus:border-[#EF233C]/65 focus:outline-none"
                  />
                </div>

                {redeemError && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#EF233C]/35 bg-[#EF233C]/12 px-3.5 py-2.5 text-xs text-[#FFB3BC]">
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4D60]" />
                    <span>{redeemError}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRedeemTier(null)}
                    className="h-10 flex-1 cursor-pointer rounded-xl border border-white/12 bg-white/[0.04] text-xs font-medium text-[#D4CBD0] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={redeeming || !purchaseCodeInput.trim()}
                    className="h-10 flex-1 cursor-pointer rounded-xl bg-[#EF233C] text-xs font-semibold text-white hover:bg-[#FF2E47] disabled:opacity-45"
                  >
                    {redeeming ? 'Activating...' : 'Activate'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
