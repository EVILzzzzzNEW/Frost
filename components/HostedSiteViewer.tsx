'use client';

import { useEffect, useState } from 'react';
import {
  formatDateShort,
  isSiteExpired,
  normalizeDisplayUrl,
  type HostedSite,
} from '@/lib/frost-storage';

interface HostedSiteViewerProps {
  site: HostedSite;
}

export default function HostedSiteViewer({ site }: HostedSiteViewerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 30000);
    // Prevent parent page scrollbars from interfering with the hosted HTML viewport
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

  // Uses fixed inset-0 + h-full w-full inside an exact viewport-fitted container
  // so mobile browser bars and dynamic viewports never cut off the bottom of the page
  return (
    <div className="fixed inset-0 z-[100] h-full w-full overflow-hidden bg-white">
      <iframe
        srcDoc={site.html}
        title={displayUrl}
        sandbox="allow-scripts allow-forms allow-modals allow-popups"
        className="block h-full w-full border-0 bg-white"
      />
    </div>
  );
}
