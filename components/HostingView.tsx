'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCode2,
  Globe,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  FROST_SITE_BASE_URL,
  ONE_YEAR_MS,
  buildHostedUrl,
  formatBytes,
  normalizeDisplayUrl,
  sanitizeSubdomain,
} from '@/lib/frost-storage';
import { getEffectiveTier } from '@/lib/frost-catalog';
import {
  checkHostedSiteNameTaken,
  publishHostedSite,
  type CloudHostedSite,
  type FrostUser,
} from '@/lib/frost-db';

interface HostingViewProps {
  user: FrostUser | null;
  onOpenSite: (site: CloudHostedSite) => void;
}

interface PendingUpload {
  fileName: string;
  html: string;
  sizeBytes: number;
}

export default function HostingView({ user, onOpenSite }: HostingViewProps) {
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(null);
  const [rawName, setRawName] = useState('');
  const [checkedResult, setCheckedResult] = useState<{
    name: string;
    taken: boolean;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [justCreated, setJustCreated] = useState<CloudHostedSite | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const normalizedName = useMemo(() => sanitizeSubdomain(rawName), [rawName]);

  const previewUrl = useMemo(
    () => (normalizedName ? buildHostedUrl(normalizedName) : ''),
    [normalizedName]
  );

  const hasWatermarkFreeSub = useMemo(() => {
    if (!user) return false;
    return getEffectiveTier(user.subscriptionTier, user.subscriptionExpiresAt) !== 'none';
  }, [user]);

  const checkingName = Boolean(
    normalizedName && checkedResult?.name !== normalizedName
  );
  const isDuplicateName = Boolean(
    normalizedName && checkedResult?.name === normalizedName && checkedResult.taken
  );

  // Debounced availability check against Firestore + local storage
  useEffect(() => {
    if (!normalizedName) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const taken = await checkHostedSiteNameTaken(normalizedName);
        if (!cancelled) {
          setCheckedResult({ name: normalizedName, taken });
        }
      } catch {
        if (!cancelled) {
          setCheckedResult({ name: normalizedName, taken: false });
        }
      }
    }, 260);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [normalizedName]);

  const readHtmlFile = (file: File) => {
    setUploadError(null);
    setJustCreated(null);

    const lower = file.name.toLowerCase();
    const validType =
      lower.endsWith('.html') ||
      lower.endsWith('.htm') ||
      file.type === 'text/html';

    if (!validType) {
      setUploadError('Please upload an HTML file (.html or .htm).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setUploadError('The selected HTML file is empty.');
        return;
      }
      setPendingUpload({
        fileName: file.name,
        html: content,
        sizeBytes: file.size,
      });
      const suggested = sanitizeSubdomain(file.name.replace(/\.(html?|HTML?)$/, ''));
      setRawName(suggested);
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file. Please try again.');
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readHtmlFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readHtmlFile(file);
  };

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUpload) return;
    setUploadError(null);

    if (!normalizedName) {
      setUploadError('Enter a valid name using letters, numbers, or hyphens.');
      return;
    }

    const generatedUrl = buildHostedUrl(normalizedName);

    setIsCreating(true);
    try {
      const taken = await checkHostedSiteNameTaken(normalizedName);
      if (taken) {
        setCheckedResult({ name: normalizedName, taken: true });
        setUploadError(`"${generatedUrl}" is already in use. Please choose another name.`);
        setIsCreating(false);
        return;
      }

      const createdAt = Date.now();
      const newSite: CloudHostedSite = {
        id: `${normalizedName}-${createdAt}`,
        name: normalizedName,
        url: generatedUrl,
        fileName: pendingUpload.fileName,
        html: pendingUpload.html,
        sizeBytes: pendingUpload.sizeBytes,
        ownerUserId: user?.userId ?? '',
        hideWatermark: hasWatermarkFreeSub,
        createdAt,
        expiresAt: createdAt + ONE_YEAR_MS,
      };

      await publishHostedSite(newSite);
      setJustCreated(newSite);
      setPendingUpload(null);
      setRawName('');
    } catch {
      setUploadError('Unable to publish this HTML file right now. Try a smaller file.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCopyUrl = async (site: CloudHostedSite) => {
    try {
      await navigator.clipboard.writeText(normalizeDisplayUrl(site.url));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleResetUpload = () => {
    setPendingUpload(null);
    setRawName('');
    setUploadError(null);
  };

  return (
    <section
      aria-label="Frost HTML Hosting"
      className="mx-auto w-full max-w-2xl px-3.5 sm:px-8 py-7 sm:py-16"
    >
      {/* Clean Page Header */}
      <div className="mb-6 sm:mb-9 border-b border-white/[0.08] pb-5 sm:pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#E85D6E]">
          <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span>Frost Hosting</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="text-[#9E9397]">Unlimited links · 1-year lifespan</span>
          {hasWatermarkFreeSub && (
            <>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Watermark-free enabled</span>
              </span>
            </>
          )}
        </div>
        <h1
          className="mt-2 font-[var(--font-display)] text-2xl sm:text-4xl font-semibold tracking-tight text-white"
          style={{ textWrap: 'balance' }}
        >
          Host Your HTML Pages
        </h1>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#A69B9F]">
          Upload any HTML file, choose a unique name, and get a direct link at{' '}
          <span className="break-all font-mono text-[#F5D0D5]">{FROST_SITE_BASE_URL}your-name</span>. Each
          link stays active for one year before deactivating automatically.
        </p>
      </div>

      {/* Centered Upload & Name Card (NO saved Hosted Links list section) */}
      <div className="rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 p-4 sm:p-8 shadow-[0_18px_50px_-24px_rgba(239,35,60,0.42)]">
        <input
          ref={fileInputRef}
          type="file"
          accept=".html,.htm,text/html"
          onChange={handleFileChange}
          className="hidden"
        />

        <AnimatePresence mode="wait">
          {!pendingUpload ? (
            <motion.div
              key="step-upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                  1. Upload HTML File
                </h2>
                <span className="text-xs font-mono text-[#8F8489]">.html / .htm</span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`group flex min-h-[185px] sm:min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 sm:px-6 py-6 sm:py-8 text-center transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
                  isDragging
                    ? 'border-[#FF3B4E] bg-[#EF233C]/14 shadow-[0_0_32px_-8px_rgba(239,35,60,0.6)]'
                    : 'border-[#EF233C]/30 bg-[#151013]/80 hover:border-[#EF233C]/60 hover:bg-[#191216]'
                }`}
              >
                <motion.div
                  animate={{ y: isDragging ? -6 : 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#EF233C]/30 bg-[#EF233C]/12 text-[#FF4D60] shadow-[0_0_24px_-6px_rgba(239,35,60,0.65)]"
                >
                  <Upload className="h-5 w-5" strokeWidth={1.9} />
                </motion.div>

                <p className="mt-4 text-sm font-medium text-white">
                  Drop your HTML file here or click to browse
                </p>
                <p className="mt-1.5 text-xs text-[#9B9095]">
                  After uploading, you will enter a unique name for your link.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="step-name"
              onSubmit={handleCreateSite}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                  2. Choose Upload Name
                </h2>
                <button
                  type="button"
                  onClick={handleResetUpload}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#A69B9F] transition-colors duration-400 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>Change file</span>
                </button>
              </div>

              {/* Selected file summary */}
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#151013] px-4 py-3">
                <FileCode2 className="h-5 w-5 shrink-0 text-[#FF4D60]" strokeWidth={1.8} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {pendingUpload.fileName}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-[#9B9095]">
                    {formatBytes(pendingUpload.sizeBytes)} · Ready to host
                  </p>
                </div>
              </div>

              {/* Direct URL name input with https://myfrost.vercel.app/#site/ prefix */}
              <div>
                <label
                  htmlFor="frost-site-name-input"
                  className="block text-xs font-medium text-[#C8BEC2]"
                >
                  Upload name
                </label>
                <div
                  className={`mt-2 flex flex-col sm:flex-row sm:items-center overflow-hidden rounded-xl border bg-[#0B080A] transition-colors duration-400 focus-within:ring-2 ${
                    isDuplicateName
                      ? 'border-[#FF4D60] focus-within:ring-[#FF4D60]/40'
                      : 'border-white/12 focus-within:border-[#EF233C]/65 focus-within:ring-[#EF233C]/30'
                  }`}
                >
                  <span className="flex h-10 sm:h-11 shrink-0 items-center truncate border-b sm:border-b-0 sm:border-r border-white/10 bg-[#161014] px-3.5 font-mono text-xs text-[#FF6B7B] select-none">
                    {FROST_SITE_BASE_URL}
                  </span>
                  <input
                    id="frost-site-name-input"
                    type="text"
                    value={rawName}
                    onChange={(e) => {
                      setRawName(e.target.value);
                      setUploadError(null);
                    }}
                    placeholder="test"
                    autoFocus
                    autoComplete="off"
                    className="h-11 min-w-0 flex-1 bg-transparent px-3.5 font-mono text-sm text-white placeholder:text-[#6B6065] focus:outline-none"
                  />
                </div>

                {/* Live URL availability check */}
                <div className="mt-2.5 min-h-[20px]">
                  {normalizedName ? (
                    checkingName ? (
                      <p className="text-xs text-[#9E9397]">Checking availability...</p>
                    ) : isDuplicateName ? (
                      <div className="flex items-start gap-2 text-xs text-[#FF6B7B]">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                        <span className="break-all">
                          <strong className="font-mono">{previewUrl}</strong> already exists.
                          Please choose another name.
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2 text-xs text-[#86EFAC]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                        <span className="break-all">
                          <strong className="font-mono">{previewUrl}</strong> is available · Active
                          for 1 year
                        </span>
                      </div>
                    )
                  ) : (
                    <p className="text-xs text-[#857A7F]">
                      Letters, numbers, and hyphens only.
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={!normalizedName || isDuplicateName || checkingName || isCreating}
                whileHover={
                  !normalizedName || isDuplicateName || checkingName || isCreating
                    ? undefined
                    : { y: -1 }
                }
                whileTap={
                  !normalizedName || isDuplicateName || checkingName || isCreating
                    ? undefined
                    : { scale: 0.98 }
                }
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#EF233C] px-4 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(239,35,60,0.75)] transition-all duration-500 hover:bg-[#FF2E47] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D60]"
              >
                <Globe className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span>{isCreating ? 'Creating URL...' : 'Create URL'}</span>
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Inline Upload Error */}
        <AnimatePresence>
          {uploadError && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 flex items-start gap-2 rounded-xl border border-[#EF233C]/40 bg-[#EF233C]/12 px-3.5 py-2.5 text-xs text-[#FFB3BC]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={2} />
              <span className="break-all">{uploadError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generated Link Card */}
        <AnimatePresence>
          {justCreated && !pendingUpload && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 rounded-xl border border-[#EF233C]/40 bg-[#180E12] p-5 shadow-[0_0_28px_-12px_rgba(239,35,60,0.65)]"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#86EFAC]">
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span>
                  Your link is ready · Active for 1 year
                  {justCreated.hideWatermark ? ' · Watermark removed' : ''}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenSite(justCreated)}
                className="mt-3 flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B080A] px-3.5 py-3 text-left transition-colors duration-400 hover:border-[#EF233C]/55"
              >
                <span className="truncate font-mono text-xs sm:text-sm text-[#FF6B7B] underline decoration-[#EF233C]/40 underline-offset-4">
                  {normalizeDisplayUrl(justCreated.url)}
                </span>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={1.9} />
              </button>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSite(justCreated)}
                  className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#EF233C] px-4 text-xs font-semibold text-white transition-colors duration-400 hover:bg-[#FF2E47]"
                >
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Open Site</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(justCreated)}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-4 text-xs font-medium text-[#E5DDE0] transition-colors duration-400 hover:border-[#EF233C]/45 hover:text-white"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#4ADE80]" strokeWidth={2} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.9} />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
