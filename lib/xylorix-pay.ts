'use client';

import xylorixPayConfig from '@/xylorix-pay-config.json';

export type XylorixPayStatus = 'paid' | 'failed' | 'cancelled';

export interface XylorixPayOutcome {
  status: XylorixPayStatus;
  orderId: string;
  payerRef: string;
  reason?: string;
}

export interface XylorixPaySession {
  cancel: () => void;
}

function parseSafeOrigin(raw: string | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (!isHttps && !isLocalHttp) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getXylorixOrigin(): string | null {
  const fromEnv = parseSafeOrigin(process.env.NEXT_PUBLIC_XYLORIX_URL);
  if (fromEnv) return fromEnv;
  const fromConfig = parseSafeOrigin(
    (xylorixPayConfig as { xylorixUrl?: string }).xylorixUrl
  );
  return fromConfig;
}

export function isXylorixPayConfigured(): boolean {
  return getXylorixOrigin() !== null;
}

export function startXylorixHostedCheckout(params: {
  item: string;
  amount: number;
  orderId: string;
  onOutcome: (outcome: XylorixPayOutcome) => void;
  onPopupBlocked: () => void;
}): XylorixPaySession | null {
  const origin = getXylorixOrigin();
  if (!origin || typeof window === 'undefined') {
    return null;
  }

  const safeOrderId = params.orderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const safeAmount = Math.max(1, Math.floor(params.amount));
  const safeItem = params.item.trim().slice(0, 80);

  const payUrl = new URL('/pay', origin);
  payUrl.searchParams.set('app', 'Frost');
  payUrl.searchParams.set('item', safeItem);
  payUrl.searchParams.set('amount', String(safeAmount));
  payUrl.searchParams.set('orderId', safeOrderId);
  payUrl.searchParams.set('returnUrl', window.location.origin);

  const width = 460;
  const height = 640;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

  const popup = window.open(
    payUrl.toString(),
    'xylorix_pay',
    `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
  );

  if (!popup) {
    params.onPopupBlocked();
    return null;
  }

  let finished = false;
  let closeWatcher: number | null = null;

  const cleanup = () => {
    window.removeEventListener('message', onMessage);
    if (closeWatcher !== null) {
      window.clearInterval(closeWatcher);
      closeWatcher = null;
    }
  };

  const finish = (outcome: XylorixPayOutcome) => {
    if (finished) return;
    finished = true;
    cleanup();
    try {
      popup.close();
    } catch {
      // Ignore cross-origin close errors
    }
    params.onOutcome(outcome);
  };

  const onMessage = (event: MessageEvent) => {
    // Strictly enforce exact Xylorix origin match
    if (event.origin !== origin) return;
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type !== 'XYLORIX_PAY_RESULT') return;

    // Verify orderId if returned by Xylorix to prevent cross-order mismatch
    if (typeof data.orderId === 'string' && data.orderId && data.orderId !== safeOrderId) {
      return;
    }

    const rawStatus = String(data.status || '').toLowerCase();

    if (rawStatus === 'paid' || rawStatus === 'success' || rawStatus === 'completed') {
      const payerRaw =
        (typeof data.uid === 'string' && data.uid) ||
        (typeof data.userId === 'string' && data.userId) ||
        (typeof data.payerId === 'string' && data.payerId) ||
        'xylorix_pay';

      finish({
        status: 'paid',
        orderId: safeOrderId,
        payerRef: payerRaw.slice(0, 128),
      });
      return;
    }

    if (rawStatus === 'cancelled' || rawStatus === 'canceled' || rawStatus === 'closed') {
      finish({
        status: 'cancelled',
        orderId: safeOrderId,
        payerRef: 'xylorix_pay',
      });
      return;
    }

    const reason =
      typeof data.message === 'string' && data.message.trim()
        ? data.message.trim()
        : typeof data.error === 'string' && data.error.trim()
          ? data.error.trim()
          : 'Not enough Krons (₭) in your Xylorix account to complete this payment.';

    finish({
      status: 'failed',
      orderId: safeOrderId,
      payerRef: 'xylorix_pay',
      reason,
    });
  };

  window.addEventListener('message', onMessage);

  // Detect if user closes the popup window manually before finishing
  closeWatcher = window.setInterval(() => {
    if (popup.closed) {
      finish({
        status: 'cancelled',
        orderId: safeOrderId,
        payerRef: 'xylorix_pay',
      });
    }
  }, 450);

  return {
    cancel: () => {
      if (finished) return;
      finished = true;
      cleanup();
      try {
        if (!popup.closed) popup.close();
      } catch {
        // Ignore cross-origin close errors
      }
    },
  };
}
