'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Lock,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  formatDateShort,
  formatRemainingTime,
  isSiteExpired,
  type HostedSite,
} from '@/lib/frost-storage';
import FrostLogo from './FrostLogo';

interface HostedSiteViewerProps {
  site: HostedSite;
  onClose: () => void;
}

export default function HostedSiteViewer({ site, onClose }: HostedSiteViewerProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 30000);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const expired = isSiteExpired(site, now);
  const fullUrl = `https://${site.url}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored silently
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[70] flex flex-col bg-[#060507]"
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing ${site.url}`}
    >
      {/* Frost Browser Bar */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#EF233C]/22 bg-[#0B080A] px-4 sm:px-6 shadow-[0_6px_28px_-14px_rgba(239,35,60,0.45)]">
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            onClick={onClose}
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm font-medium text-[#E8E1E4] whitespace-nowrap transition-colors duration-400 hover:border-[#EF233C]/45 hover:bg-[#EF233C]/12 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={1.9} />
            <span className="hidden sm:inline">Back</span>
          </motion.button>
        </div>

        {/* Address Bar displaying https://uploadname.frost.com */}
        <div className="flex min-w-0 max-w-xl flex-1 items-center justify-between gap-3 rounded-lg border border-[#EF233C]/24 bg-[#120D10] px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <Lock
              className={`h-3.5 w-3.5 shrink-0 ${
                expired ? 'text-[#8C8085]' : 'text-[#FF4D60]'
              }`}
              strokeWidth={2}
            />
            <span className="truncate font-mono text-xs sm:text-sm text-[#F5F2F3]">
              {fullUrl}
            </span>
          </div>

          <div className="hidden md:flex shrink-0 items-center gap-1.5 font-mono text-xs tabular-nums text-[#A69B9F]">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#A69B9F]" strokeWidth={1.8} />
            <span>{expired ? 'Deactivated' : formatRemainingTime(site.expiresAt, now)}</span>
          </div>
        </div>

        {/* Viewer actions */}
        <div className="flex shrink-0 items-center gap-2">
          <motion.button
            type="button"
            onClick={handleCopy}
            aria-label="Copy site URL"
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-xs font-medium text-[#E2DADC] whitespace-nowrap transition-colors duration-400 hover:border-[#EF233C]/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            {copied ? (
              <Check className="h-4 w-4 shrink-0 text-[#4ADE80]" strokeWidth={2} />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-[#B8ADB1]" strokeWidth={1.9} />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy URL'}</span>
          </motion.button>

          {!expired && (
            <motion.button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              aria-label="Reload hosted HTML"
              whileTap={{ rotate: 180, scale: 0.94 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#C8BEC2] transition-colors duration-400 hover:border-[#EF233C]/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={1.9} />
            </motion.button>
          )}

          <motion.button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#C8BEC2] transition-colors duration-400 hover:border-[#EF233C]/50 hover:bg-[#EF233C]/16 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </motion.button>
        </div>
      </div>

      {/* Sandboxed Hosted HTML Content or Deactivated Screen */}
      <div className="relative flex-1 overflow-hidden">
        {expired ? (
          <div className="frost-canvas-glow flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <FrostLogo size={132} face="sad" glowIntensity="normal" />
            <h2 className="mt-6 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-white">
              Link Deactivated
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A69B9F]">
              <span className="font-mono text-[#F5F2F3]">{site.url}</span> expired on{' '}
              {formatDateShort(site.expiresAt)} after completing its 1-year hosting period.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#EF233C]/40 bg-[#EF233C]/15 px-4 text-sm font-medium text-white transition-colors duration-400 hover:bg-[#EF233C]/25"
            >
              <ArrowLeft className="h-4 w-4 text-[#FF4D60]" strokeWidth={1.9} />
              <span>Return to Hosting</span>
            </button>
          </div>
        ) : (
          <iframe
            key={reloadKey}
            srcDoc={site.html}
            title={site.url}
            sandbox="allow-scripts allow-forms allow-modals"
            className="h-full w-full border-0 bg-white"
          />
        )}
      </div>
    </motion.div>
  );
}
