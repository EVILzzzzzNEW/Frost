'use client';

import { useEffect, useState } from 'react';
import { formatDateShort, isSiteExpired, type HostedSite } from '@/lib/frost-storage';

interface HostedSiteViewerProps {
  site: HostedSite;
}

export default function HostedSiteViewer({ site }: HostedSiteViewerProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(tick);
  }, []);

  const expired = isSiteExpired(site, now);

  if (expired) {
    return (
      <div className="fixed inset-0 z-[100] flex h-screen w-screen flex-col items-center justify-center bg-[#060507] px-6 text-center text-[#F5F2F3]">
        <h1 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight text-white">
          Link Deactivated
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A69B9F]">
          <span className="font-mono text-[#F5F2F3]">{site.url}</span> expired on{' '}
          {formatDateShort(site.expiresAt)} after completing its 1-year hosting period.
        </p>
      </div>
    );
  }

  // Renders 100% pure uploaded HTML across the entire viewport with zero Frost UI or chrome
  return (
    <iframe
      srcDoc={site.html}
      title={site.url}
      sandbox="allow-scripts allow-forms allow-modals allow-popups"
      className="fixed inset-0 z-[100] h-screen w-screen border-0 bg-white"
    />
  );
}
