'use client';

import { useEffect, useState } from 'react';
import FrostLogo from './FrostLogo';
import {
  formatDateShort,
  isSiteExpired,
  normalizeDisplayUrl,
} from '@/lib/frost-storage';
import type { CloudHostedSite } from '@/lib/frost-db';

interface HostedSiteViewerProps {
  site: CloudHostedSite;
}

export default function HostedSiteViewer({ site }: HostedSiteViewerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 30000);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearInterval(tick);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const expired = isSiteExpired(site, now);
  const displayUrl = normalizeDisplayUrl(site.url);

  if (expired) {
    return (
      <div className="fixed inset-0 z-[100] flex h-dvh w-full flex-col items-center justify-center bg-[#060507] px-6 text-center text-[#F5F2F3]">
        <h1 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight text-white">
          Link Deactivated
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A69B9F]">
          <span className="font-mono text-[#F5F2F3] break-all">{displayUrl}</span> expired on{' '}
          {formatDateShort(site.expiresAt)} after completing its 1-year hosting period.
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] h-full w-full overflow-hidden bg-white">
      <iframe
        srcDoc={site.html}
        title={displayUrl}
        sandbox="allow-scripts allow-forms allow-modals allow-popups"
        className="block h-full w-full border-0 bg-white"
      />

      {/* Bottom-left watermark with smiling red Frost logo — hidden automatically for Pro & Premium */}
      {!site.hideWatermark && (
        <div className="pointer-events-none fixed bottom-4 left-4 z-[110] flex select-none items-center gap-2 rounded-xl border border-[#EF233C]/35 bg-[#090609]/88 px-3 py-1.5 backdrop-blur-md shadow-[0_10px_28px_-8px_rgba(0,0,0,0.75)]">
          <FrostLogo size={26} face="happy" glowIntensity="subtle" />
          <span className="font-[var(--font-display)] text-xs font-semibold tracking-wide text-white">
            Hosted with Frost
          </span>
        </div>
      )}
    </div>
  );
}
