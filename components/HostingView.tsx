'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  Globe,
  Link2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ONE_YEAR_MS,
  deleteHostedSite,
  formatBytes,
  formatDateShort,
  formatRemainingTime,
  getAllHostedSites,
  isSiteExpired,
  sanitizeSubdomain,
  saveHostedSite,
  type HostedSite,
} from '@/lib/frost-storage';

interface HostingViewProps {
  onOpenSite: (site: HostedSite) => void;
}

interface PendingUpload {
  fileName: string;
  html: string;
  sizeBytes: number;
}

export default function HostingView({ onOpenSite }: HostingViewProps) {
  const [sites, setSites] = useState<HostedSite[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(null);
  const [rawName, setRawName] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [justCreated, setJustCreated] = useState<HostedSite | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [now, setNow] = useState(() => Date.now());

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    getAllHostedSites().then((list) => {
      if (active) {
        setSites(list);
        setLoadingSites(false);
      }
    });

    const tick = window.setInterval(() => setNow(Date.now()), 30000);
    return () => {
      active = false;
      window.clearInterval(tick);
    };
  }, []);

  const normalizedName = useMemo(() => sanitizeSubdomain(rawName), [rawName]);

  const isDuplicateName = useMemo(() => {
    if (!normalizedName) return false;
    return sites.some((s) => s.name.toLowerCase() === normalizedName.toLowerCase());
  }, [normalizedName, sites]);

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.url.toLowerCase().includes(q) ||
        s.fileName.toLowerCase().includes(q)
    );
  }, [sites, searchQuery]);

  const activeCount = useMemo(
    () => sites.filter((s) => !isSiteExpired(s, now)).length,
    [sites, now]
  );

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
      // Suggest a clean starting subdomain from the filename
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

    if (isDuplicateName) {
      setUploadError(
        `"${normalizedName}.frost.netlify.app" is already in use. Please choose another name.`
      );
      return;
    }

    setIsCreating(true);
    try {
      const createdAt = Date.now();
      const newSite: HostedSite = {
        id: `${normalizedName}-${createdAt}`,
        name: normalizedName,
        url: `${normalizedName}.frost.netlify.app`,
        fileName: pendingUpload.fileName,
        html: pendingUpload.html,
        sizeBytes: pendingUpload.sizeBytes,
        createdAt,
        expiresAt: createdAt + ONE_YEAR_MS,
      };

      await saveHostedSite(newSite);
      setSites((prev) => [newSite, ...prev]);
      setJustCreated(newSite);
      setPendingUpload(null);
      setRawName('');
    } catch {
      setUploadError('Unable to save this HTML file in browser storage. Try a smaller file.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteSite = async (id: string) => {
    await deleteHostedSite(id);
    setSites((prev) => prev.filter((s) => s.id !== id));
    if (justCreated?.id === id) {
      setJustCreated(null);
    }
  };

  const handleCopyUrl = async (site: HostedSite) => {
    try {
      await navigator.clipboard.writeText(`https://${site.url}`);
      setCopiedId(site.id);
      window.setTimeout(() => setCopiedId(null), 2000);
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
      className="mx-auto w-full max-w-5xl px-4 sm:px-8 py-10 sm:py-14"
    >
      {/* Clean Page Header */}
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-white/[0.08] pb-7">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#E85D6E]">
            <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>Frost Hosting</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="text-[#9E9397]">Unlimited links · 1-year lifespan</span>
          </div>
          <h1
            className="mt-2 font-[var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Host Your HTML Pages
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-[15px] leading-relaxed text-[#A69B9F]">
            Upload any HTML file, pick a unique name, and publish it on your own{' '}
            <span className="font-mono text-[#F5D0D5]">.frost.netlify.app</span> link. Every link
            stays active for one full year before deactivating automatically.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#A69B9F] shrink-0">
          <span>{activeCount} active</span>
          <span aria-hidden="true" className="text-white/25">
            /
          </span>
          <span>{sites.length} total</span>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Column: Upload & Name Form */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 p-6 shadow-[0_18px_50px_-24px_rgba(239,35,60,0.42)]">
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
                    className={`group flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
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
                      After uploading, you will choose your custom subdomain name.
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

                  {/* Subdomain input */}
                  <div>
                    <label
                      htmlFor="frost-subdomain-input"
                      className="block text-xs font-medium text-[#C8BEC2]"
                    >
                      Upload name
                    </label>
                    <div
                      className={`mt-2 flex items-center overflow-hidden rounded-xl border bg-[#0B080A] transition-colors duration-400 focus-within:ring-2 ${
                        isDuplicateName
                          ? 'border-[#FF4D60] focus-within:ring-[#FF4D60]/40'
                          : 'border-white/12 focus-within:border-[#EF233C]/65 focus-within:ring-[#EF233C]/30'
                      }`}
                    >
                      <input
                        id="frost-subdomain-input"
                        type="text"
                        value={rawName}
                        onChange={(e) => {
                          setRawName(e.target.value);
                          setUploadError(null);
                        }}
                        placeholder="my-page"
                        autoFocus
                        autoComplete="off"
                        className="h-11 min-w-0 flex-1 bg-transparent px-3.5 font-mono text-sm text-white placeholder:text-[#6B6065] focus:outline-none"
                      />
                      <span className="flex h-11 shrink-0 items-center border-l border-white/10 bg-[#161014] px-3.5 font-mono text-sm text-[#FF6B7B]">
                        .frost.netlify.app
                      </span>
                    </div>

                    {/* Live URL availability check */}
                    <div className="mt-2.5 min-h-[20px]">
                      {normalizedName ? (
                        isDuplicateName ? (
                          <div className="flex items-start gap-2 text-xs text-[#FF6B7B]">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                            <span>
                              <strong className="font-mono">
                                {normalizedName}.frost.netlify.app
                              </strong>{' '}
                              already exists. Please choose another name.
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2 text-xs text-[#86EFAC]">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                            <span>
                              <strong className="font-mono">
                                {normalizedName}.frost.netlify.app
                              </strong>{' '}
                              is available · Active for 1 year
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
                    disabled={!normalizedName || isDuplicateName || isCreating}
                    whileHover={
                      !normalizedName || isDuplicateName || isCreating ? undefined : { y: -1 }
                    }
                    whileTap={
                      !normalizedName || isDuplicateName || isCreating ? undefined : { scale: 0.98 }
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
                  <span>{uploadError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Freshly Generated Link Card */}
            <AnimatePresence>
              {justCreated && !pendingUpload && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 rounded-xl border border-[#EF233C]/40 bg-[#180E12] p-4 shadow-[0_0_28px_-12px_rgba(239,35,60,0.65)]"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-[#86EFAC]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} />
                    <span>Your site is live for 1 year</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSite(justCreated)}
                    className="mt-2.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0B080A] px-3 py-2.5 text-left transition-colors duration-400 hover:border-[#EF233C]/55"
                  >
                    <span className="truncate font-mono text-sm text-[#FF6B7B] underline decoration-[#EF233C]/40 underline-offset-4">
                      https://{justCreated.url}
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={1.9} />
                  </button>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSite(justCreated)}
                      className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#EF233C] px-3 text-xs font-semibold text-white transition-colors duration-400 hover:bg-[#FF2E47]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Open Site</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(justCreated)}
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-[#E5DDE0] transition-colors duration-400 hover:border-[#EF233C]/45 hover:text-white"
                    >
                      {copiedId === justCreated.id ? (
                        <Check className="h-3.5 w-3.5 text-[#4ADE80]" strokeWidth={2} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.9} />
                      )}
                      <span>{copiedId === justCreated.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Hosted URLs Directory */}
        <div className="lg:col-span-7">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-[#FF4D60]" strokeWidth={2} />
              <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                Hosted Links
              </h2>
            </div>

            {sites.length > 0 && (
              <div className="relative w-full sm:w-60">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8287]"
                  strokeWidth={2}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter links..."
                  aria-label="Filter hosted links"
                  className="h-9 w-full rounded-lg border border-white/10 bg-[#100C0E] pl-9 pr-3 text-xs text-white placeholder:text-[#73686D] transition-colors duration-400 focus:border-[#EF233C]/50 focus:outline-none"
                />
              </div>
            )}
          </div>

          {loadingSites ? (
            <div className="rounded-2xl border border-white/[0.07] bg-[#0F0B0D]/70 p-10 text-center text-sm text-[#8F8489]">
              Loading hosted links...
            </div>
          ) : filteredSites.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0F0B0D]/75 px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EF233C]/24 bg-[#EF233C]/10 text-[#FF4D60]">
                <Globe className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <p className="mt-4 text-sm font-medium text-[#EFE9EB]">
                {sites.length === 0 ? 'No hosted links yet' : 'No matching links found'}
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#92878C]">
                {sites.length === 0
                  ? 'Upload an HTML file on the left to generate your first .frost.netlify.app link.'
                  : 'Try another search term to find your uploaded site.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0F0B0D]/85">
              <AnimatePresence initial={false}>
                {filteredSites.map((site) => {
                  const expired = isSiteExpired(site, now);
                  const isCopied = copiedId === site.id;

                  return (
                    <motion.div
                      key={site.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 transition-colors duration-500 hover:bg-white/[0.025]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenSite(site)}
                            className={`truncate font-mono text-sm font-medium transition-colors duration-400 cursor-pointer text-left ${
                              expired
                                ? 'text-[#8C8085] line-through hover:text-[#B8ADB1]'
                                : 'text-[#FF6B7B] hover:text-[#FF95A1] underline decoration-[#EF233C]/35 underline-offset-4'
                            }`}
                          >
                            {site.url}
                          </button>
                        </div>

                        {/* Clean unboxed metadata per Zero-Pill discipline */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#988D92]">
                          <span className="truncate max-w-[160px]">{site.fileName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatBytes(site.sizeBytes)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Clock className="h-3 w-3 shrink-0" strokeWidth={1.9} />
                            {expired
                              ? `Deactivated (${formatDateShort(site.expiresAt)})`
                              : formatRemainingTime(site.expiresAt, now)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={expired ? 'text-[#FF6B7B]' : 'text-[#86EFAC]'}>
                            {expired ? 'Deactivated' : 'Active'}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <motion.button
                          type="button"
                          onClick={() => onOpenSite(site)}
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EF233C]/35 bg-[#EF233C]/12 px-3 text-xs font-medium text-[#FCECEF] whitespace-nowrap transition-colors duration-400 hover:border-[#EF233C]/65 hover:bg-[#EF233C]/22 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#FF4D60]" strokeWidth={2} />
                          <span>Open</span>
                        </motion.button>

                        <motion.button
                          type="button"
                          onClick={() => handleCopyUrl(site)}
                          aria-label={`Copy ${site.url}`}
                          whileTap={{ scale: 0.94 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#C2B7BC] transition-colors duration-400 hover:border-[#EF233C]/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
                        >
                          {isCopied ? (
                            <Check className="h-4 w-4 text-[#4ADE80]" strokeWidth={2} />
                          ) : (
                            <Copy className="h-4 w-4" strokeWidth={1.9} />
                          )}
                        </motion.button>

                        <motion.button
                          type="button"
                          onClick={() => handleDeleteSite(site.id)}
                          aria-label={`Delete ${site.url}`}
                          whileTap={{ scale: 0.94 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#A69B9F] transition-colors duration-400 hover:border-[#EF233C]/55 hover:bg-[#EF233C]/15 hover:text-[#FF6B7B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
