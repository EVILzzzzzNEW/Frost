'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  Snowflake,
  Wallet,
  X,
} from 'lucide-react';
import SnowflakePackIcon from './SnowflakePackIcons';
import type { SnowflakeStorePackDef } from '@/lib/frost-catalog';
import { creditPurchasedSnowflakes, type FrostUser } from '@/lib/frost-db';
import {
  isXylorixConfigured,
  payWithXylorixWallet,
  signInToXylorixGoogle,
  signOutOfXylorix,
  subscribeToXylorixAuth,
  subscribeToXylorixBalance,
  type XylorixAccount,
  type XylorixWalletSnapshot,
} from '@/lib/xylorix-wallet';

interface XylorixPaymentModalProps {
  user: FrostUser;
  pack: SnowflakeStorePackDef;
  onClose: () => void;
}

interface CompletedReceipt {
  orderId: string;
  paidKrons: number;
  newKronBalance: number;
  addedSnowflakes: number;
  newSnowflakeBalance: number;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function XylorixPaymentModal({
  user,
  pack,
  onClose,
}: XylorixPaymentModalProps) {
  const configured = isXylorixConfigured();
  const [account, setAccount] = useState<XylorixAccount | null>(null);
  const [authReady, setAuthReady] = useState(!configured);
  const [walletState, setWalletState] = useState<{
    uid: string;
    snap: XylorixWalletSnapshot;
  } | null>(null);

  const [signingIn, setSigningIn] = useState(false);
  const [paying, setPaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CompletedReceipt | null>(null);

  // Close on Escape unless a payment is actively processing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !paying) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, paying]);

  // Track Xylorix Google sign-in state
  useEffect(() => {
    if (!configured) return;
    const unsub = subscribeToXylorixAuth((acc) => {
      setAccount(acc);
      setAuthReady(true);
      if (!acc) {
        setWalletState(null);
      }
    });
    return () => unsub();
  }, [configured]);

  // Subscribe live to signed-in user's Xylorix Krons balance
  const accountUid = account?.uid ?? '';
  useEffect(() => {
    if (!configured || !accountUid) return;
    const unsub = subscribeToXylorixBalance(
      accountUid,
      (snap) => {
        setWalletState({ uid: accountUid, snap });
        setErrorMsg(null);
      },
      (err) => {
        setWalletState({
          uid: accountUid,
          snap: {
            exists: false,
            matched: false,
            krons: 0,
            docPath: ['users', accountUid],
            balancePath: 'kronBalance',
            isStringField: false,
          },
        });
        setErrorMsg(
          err.message.includes('permission')
            ? 'Could not read your Xylorix balance. Make sure your Xylorix Firestore rules allow signed-in users to read their wallet.'
            : err.message
        );
      }
    );
    return () => unsub();
  }, [configured, accountUid]);

  const wallet =
    accountUid && walletState?.uid === accountUid ? walletState.snap : null;
  const walletLoading = Boolean(configured && accountUid && !wallet);

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setErrorMsg(null);
    try {
      await signInToXylorixGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('unauthorized-domain')) {
        setErrorMsg(
          'This Frost domain is not authorized in Xylorix Firebase Authentication yet. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.'
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setErrorMsg(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (paying) return;
    setErrorMsg(null);
    try {
      await signOutOfXylorix();
    } catch {
      // Ignore transient sign-out issues
    }
  };

  const handlePayNow = async () => {
    if (!account || !wallet || paying) return;
    if (!wallet.exists) {
      setErrorMsg(
        'No Xylorix wallet found for this Google account. Open Xylorix once while signed in to initialize your wallet.'
      );
      return;
    }
    if (wallet.krons < pack.krons) {
      setErrorMsg(
        `Not enough Krons. You need ₭${(pack.krons - wallet.krons).toLocaleString()} more.`
      );
      return;
    }

    setPaying(true);
    setErrorMsg(null);

    const orderId = `frost_${user.userId}_${pack.amount}_${Date.now()}`;

    try {
      const paymentResult = await payWithXylorixWallet({
        uid: account.uid,
        itemName: `${pack.amount.toLocaleString()} Snowflakes (${pack.title})`,
        amountKrons: pack.krons,
        orderId,
        walletDocPath: wallet.docPath,
      });

      const newSnowflakeBalance = await creditPurchasedSnowflakes({
        user,
        packSnowflakes: pack.amount,
        amountKrons: pack.krons,
        orderId: paymentResult.orderId,
        xylorixUid: account.uid,
      });

      setReceipt({
        orderId: paymentResult.orderId,
        paidKrons: paymentResult.amountKrons,
        newKronBalance: paymentResult.newKronBalance,
        addedSnowflakes: pack.amount,
        newSnowflakeBalance,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment could not be completed.';
      setErrorMsg(msg);
    } finally {
      setPaying(false);
    }
  };

  const hasEnoughKrons = Boolean(wallet?.exists && wallet.krons >= pack.krons);
  const canSubmitPayment =
    configured && Boolean(account) && !walletLoading && hasEnoughKrons && !paying;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xylorix Payment Window"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3.5 sm:p-5 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.35, ease: SMOOTH_EASE }}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/14 bg-[#0D0A0F] shadow-[0_32px_88px_-16px_rgba(0,0,0,0.9)]"
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#130E16] px-5 py-4">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
              {receipt ? 'Payment Confirmed' : 'Complete Purchase'}
            </h2>
            <p className="text-xs text-[#9D9299]">
              {receipt
                ? 'Your snowflakes have been added immediately'
                : 'Pay securely with your Xylorix Krons wallet'}
            </p>
          </div>
          <button
            type="button"
            disabled={paying}
            onClick={onClose}
            aria-label="Close payment window"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#C8BEC4] transition-colors hover:border-white/30 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Receipt Confirmation View */}
        {receipt ? (
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/14 text-emerald-300">
                <CheckCircle2 className="h-7 w-7" strokeWidth={2} />
              </div>
              <h3 className="mt-3.5 font-[var(--font-display)] text-xl font-bold text-white">
                +{receipt.addedSnowflakes.toLocaleString()} Snowflakes Added
              </h3>
              <p className="mt-1 text-xs text-[#A79CA3]">
                Credited to {user.name} · ID #{user.userId}
              </p>
            </div>

            <div className="divide-y divide-white/[0.07] rounded-xl border border-white/10 bg-[#09070B] text-xs">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9B9096]">Order ID</span>
                <span className="font-mono text-[11px] text-[#E6DEE2]">
                  {receipt.orderId}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9B9096]">Paid via Xylorix</span>
                <span className="font-mono font-semibold tabular-nums text-amber-300">
                  ₭ {receipt.paidKrons.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9B9096]">Xylorix Balance</span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  ₭ {receipt.newKronBalance.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#9B9096]">New Frost Balance</span>
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums text-sky-300">
                  <Snowflake className="h-3.5 w-3.5" />
                  <span>{receipt.newSnowflakeBalance.toLocaleString()}</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-[#05120C] transition-colors hover:bg-emerald-400"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-5 p-5 sm:p-6">
            {/* Order Item Summary */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#140F17] p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0A070C]">
                  <SnowflakePackIcon amount={pack.amount} size={46} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-[var(--font-display)] text-sm font-semibold text-white">
                    {pack.amount.toLocaleString()} Snowflakes
                  </p>
                  <p className="truncate text-xs text-[#9D9299]">{pack.title}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-lg font-bold tabular-nums text-amber-300">
                  ₭ {pack.krons.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#8E838A]">Krons</p>
              </div>
            </div>

            {/* Payment Method (1 method for now: Xylorix) */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#B8AEB4]">Payment Method</p>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-violet-400/55 bg-violet-500/12 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-violet-300/30 bg-violet-500/20 text-violet-200">
                    <Wallet className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">Xylorix</p>
                    <p className="text-xs text-violet-200/80">
                      Pay directly with Krons (₭)
                    </p>
                  </div>
                </div>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-400 text-[#0B0712]">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                </span>
              </div>
            </div>

            {/* Xylorix Google Account Sign-In & Live Krons Balance */}
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#09070B] p-4">
              {!configured ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div className="space-y-1 text-xs leading-relaxed text-[#D8CFD4]">
                      <p className="font-semibold text-white">
                        Xylorix Wallet Not Linked Yet
                      </p>
                      <p className="text-[#A89DA4]">
                        Add Xylorix&apos;s Firebase configuration to connect live Google Sign-In and display your real-time Krons (₭) balance here.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] text-sm font-semibold text-[#8E838A]"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Sign in with Google (Xylorix)</span>
                  </button>
                </div>
              ) : !authReady ? (
                <div className="flex items-center justify-center gap-2 py-5 text-xs text-[#A89DA4]">
                  <Loader2 className="h-4 w-4 animate-spin text-violet-300" />
                  <span>Connecting to Xylorix...</span>
                </div>
              ) : !account ? (
                <div className="space-y-3.5">
                  <p className="text-xs leading-relaxed text-[#C2B7BE]">
                    Sign in to the Google account you use on <strong className="text-white">Xylorix</strong> to load your live Krons (₭) balance and complete this payment.
                  </p>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void handleGoogleSignIn()}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-white px-4 text-sm font-semibold text-[#0E0B10] transition-colors hover:bg-[#F1ECF0] disabled:opacity-60"
                  >
                    {signingIn ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogIn className="h-4 w-4" />
                    )}
                    <span>
                      {signingIn
                        ? 'Signing in to Xylorix...'
                        : 'Sign in with Google (Xylorix)'}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {/* Signed-in Google Account Row */}
                  <div className="flex items-center justify-between gap-2.5 border-b border-white/[0.08] pb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-violet-300/35 bg-violet-500/25 font-[var(--font-display)] text-sm font-bold text-white">
                        {account.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {account.displayName}
                        </p>
                        <p className="truncate text-[11px] text-[#9A8F96]">
                          {account.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={paying}
                      onClick={() => void handleSignOut()}
                      className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-[11px] font-medium text-[#D1C7CD] transition-colors hover:border-white/25 hover:text-white disabled:opacity-45"
                    >
                      <LogOut className="h-3 w-3" />
                      <span>Switch</span>
                    </button>
                  </div>

                  {/* Live Xylorix Krons Balance */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-[#9D9299]">
                        Your Xylorix Balance
                      </p>
                      {walletLoading ? (
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#B8AEB4]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-300" />
                          <span>Loading Krons...</span>
                        </div>
                      ) : wallet?.exists ? (
                        <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-white">
                          ₭ {wallet.krons.toLocaleString()}
                        </p>
                      ) : (
                        <p className="mt-1 text-xs font-medium text-amber-300">
                          No Xylorix wallet found
                        </p>
                      )}
                    </div>

                    {wallet?.exists && !walletLoading && (
                      <div className="text-right">
                        <p className="text-[11px] text-[#9D9299]">
                          {hasEnoughKrons ? 'After payment' : 'Short by'}
                        </p>
                        <p
                          className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                            hasEnoughKrons ? 'text-emerald-300' : 'text-[#FF6B7B]'
                          }`}
                        >
                          ₭{' '}
                          {hasEnoughKrons
                            ? (wallet.krons - pack.krons).toLocaleString()
                            : (pack.krons - wallet.krons).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[#EF233C]/40 bg-[#EF233C]/12 px-3.5 py-2.5 text-xs leading-relaxed text-[#FFB7C0]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D60]" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!canSubmitPayment}
                onClick={() => void handlePayNow()}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-[#EF233C] px-4 text-sm font-bold text-white shadow-[0_14px_34px_-10px_rgba(168,85,247,0.75)] transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                {paying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" strokeWidth={2.1} />
                    <span>
                      Pay ₭ {pack.krons.toLocaleString()} with Xylorix
                    </span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-[#8A7F86]">
                Krons are deducted from your Xylorix wallet in real time and snowflakes credit immediately.
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
