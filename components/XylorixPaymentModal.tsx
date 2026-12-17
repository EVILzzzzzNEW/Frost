'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Snowflake,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import SnowflakePackIcon from './SnowflakePackIcons';
import type { SnowflakeStorePackDef } from '@/lib/frost-catalog';
import { creditPurchasedSnowflakes, type FrostUser } from '@/lib/frost-db';
import {
  isXylorixPayConfigured,
  startXylorixHostedCheckout,
  type XylorixPaySession,
} from '@/lib/xylorix-pay';

interface XylorixPaymentModalProps {
  user: FrostUser;
  pack: SnowflakeStorePackDef;
  onClose: () => void;
}

interface CompletedReceipt {
  orderId: string;
  paidKrons: number;
  addedSnowflakes: number;
  newSnowflakeBalance: number;
}

interface FailedTransaction {
  title: string;
  detail: string;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function XylorixPaymentModal({
  user,
  pack,
  onClose,
}: XylorixPaymentModalProps) {
  const configured = isXylorixPayConfigured();

  const [phase, setPhase] = useState<'ready' | 'awaiting_popup' | 'crediting'>('ready');
  const [notice, setNotice] = useState<string | null>(null);
  const [failedTx, setFailedTx] = useState<FailedTransaction | null>(null);
  const [receipt, setReceipt] = useState<CompletedReceipt | null>(null);

  const sessionRef = useRef<XylorixPaySession | null>(null);

  const isBusy = phase === 'awaiting_popup' || phase === 'crediting';

  // Clean up any open popup listener on unmount
  useEffect(() => {
    return () => {
      sessionRef.current?.cancel();
      sessionRef.current = null;
    };
  }, []);

  // Close on Escape unless actively crediting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase !== 'crediting') {
        sessionRef.current?.cancel();
        sessionRef.current = null;
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, phase]);

  const handleCancelCheckout = () => {
    sessionRef.current?.cancel();
    sessionRef.current = null;
    setPhase('ready');
    setNotice('Checkout cancelled. No Krons were deducted.');
  };

  const handleCloseModal = () => {
    if (phase === 'crediting') return;
    sessionRef.current?.cancel();
    sessionRef.current = null;
    onClose();
  };

  const handlePayWithXylorix = () => {
    if (!configured || isBusy) return;

    setNotice(null);
    setFailedTx(null);

    const orderId = `frost_${user.userId}_${pack.amount}_${Date.now()}`;
    const itemName = `${pack.amount.toLocaleString()} Snowflakes (${pack.title})`;

    const session = startXylorixHostedCheckout({
      item: itemName,
      amount: pack.krons,
      orderId,
      onPopupBlocked: () => {
        setPhase('ready');
        setNotice(
          'Your browser blocked the Xylorix checkout popup. Please allow popups for this site and tap Pay again.'
        );
      },
      onOutcome: async (outcome) => {
        sessionRef.current = null;

        if (outcome.status === 'cancelled') {
          setPhase('ready');
          setNotice('Checkout closed before completing payment.');
          return;
        }

        if (outcome.status === 'failed') {
          setPhase('ready');
          setFailedTx({
            title: 'Transaction Failed',
            detail:
              outcome.reason ||
              'Not enough Krons (₭) in your Xylorix account to complete this payment.',
          });
          return;
        }

        // Paid! Credit the purchased snowflakes to the user's Frost account immediately
        setPhase('crediting');
        try {
          const newSnowflakeBalance = await creditPurchasedSnowflakes({
            user,
            packSnowflakes: pack.amount,
            amountKrons: pack.krons,
            orderId: outcome.orderId,
            xylorixUid: outcome.payerRef,
          });
          setReceipt({
            orderId: outcome.orderId,
            paidKrons: pack.krons,
            addedSnowflakes: pack.amount,
            newSnowflakeBalance,
          });
        } catch {
          setFailedTx({
            title: 'Delivery Delayed',
            detail:
              'Your Xylorix payment succeeded, but Frost could not update your balance right now. Please keep your order ID and try again.',
          });
        } finally {
          setPhase('ready');
        }
      },
    });

    if (session) {
      sessionRef.current = session;
      setPhase('awaiting_popup');
    }
  };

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
              {receipt
                ? 'Payment Confirmed'
                : failedTx
                  ? 'Transaction Failed'
                  : 'Complete Purchase'}
            </h2>
            <p className="text-xs text-[#9D9299]">
              {receipt
                ? 'Your snowflakes have been added immediately'
                : failedTx
                  ? 'No Krons were deducted from your account'
                  : 'Checkout securely with Xylorix Pay'}
            </p>
          </div>
          <button
            type="button"
            disabled={phase === 'crediting'}
            onClick={handleCloseModal}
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
        ) : failedTx ? (
          /* Transaction Failed View */
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EF233C]/45 bg-[#EF233C]/16 text-[#FF4D60]">
                <XCircle className="h-7 w-7" strokeWidth={2} />
              </div>
              <h3 className="mt-3.5 font-[var(--font-display)] text-xl font-bold text-white">
                {failedTx.title}
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#C6B8BE]">
                {failedTx.detail}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#09070B] px-4 py-3 text-xs">
              <span className="text-[#9B9096]">Attempted Purchase</span>
              <span className="font-mono font-semibold tabular-nums text-amber-300">
                {pack.amount.toLocaleString()} Snowflakes · ₭ {pack.krons.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-sm font-medium text-[#DED5DA] transition-colors hover:border-white/25 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setFailedTx(null)}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#EF233C] text-sm font-bold text-white transition-colors hover:bg-[#FF2E47]"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          /* Main Checkout View — Option 1 Hosted Xylorix /pay Popup */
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
                      Hosted Xylorix Pay checkout (₭)
                    </p>
                  </div>
                </div>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-400 text-[#0B0712]">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                </span>
              </div>
            </div>

            {/* Status Panel */}
            {!configured ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-[#E9DFCE]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold text-white">Xylorix URL Needed</p>
                  <p className="mt-0.5 text-[#C9BEB0]">
                    Add your live Xylorix app URL to connect the Xylorix Pay checkout popup.
                  </p>
                </div>
              </div>
            ) : phase === 'awaiting_popup' ? (
              <div className="space-y-3 rounded-xl border border-violet-400/30 bg-violet-500/10 p-4 text-center">
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white">
                  <Loader2 className="h-4 w-4 animate-spin text-violet-300" />
                  <span>Complete payment in Xylorix</span>
                </div>
                <p className="text-xs leading-relaxed text-[#C9BFD1]">
                  Confirm the ₭ {pack.krons.toLocaleString()} payment in the Xylorix popup window. Your snowflakes will credit here automatically.
                </p>
                <button
                  type="button"
                  onClick={handleCancelCheckout}
                  className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] px-3 text-xs font-medium text-[#DED5E2] transition-colors hover:border-white/30 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            ) : null}

            {/* Notice Banner */}
            {notice && phase === 'ready' && (
              <div className="flex items-start gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-[#D8CFD4]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>{notice}</span>
              </div>
            )}

            {/* Primary Pay Button */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!configured || isBusy}
                onClick={handlePayWithXylorix}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-[#EF233C] px-4 text-sm font-bold text-white shadow-[0_14px_34px_-10px_rgba(168,85,247,0.75)] transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
              >
                {phase === 'crediting' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Adding Snowflakes...</span>
                  </>
                ) : phase === 'awaiting_popup' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Waiting for Xylorix Pay...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" strokeWidth={2.1} />
                    <span>Pay ₭ {pack.krons.toLocaleString()} with Xylorix</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-[#8A7F86]">
                Opens Xylorix Pay to confirm your payment and credits snowflakes to {user.name} immediately.
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
