'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Copy,
  Crown,
  Edit3,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Snowflake,
  Sparkles,
  Terminal,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { GlowingName } from './GlowingName';
import {
  formatSubscriptionRemaining,
  getEffectiveNameColor,
  getEffectiveTier,
} from '@/lib/frost-catalog';
import {
  adminGiveSnowflakes,
  adminRenameUser,
  adminSetSnowflakes,
  createSubscriptionCodeInDebug,
  createUserInDebug,
  listAllUsersInDebug,
  listSubscriptionCodesInDebug,
  subscribeToAllUsersInDebug,
  type FrostUser,
  type SubscriptionCodeRecord,
} from '@/lib/frost-db';

interface DebugPanelProps {
  currentUser: FrostUser | null;
  onClose: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const DURATION_PRESETS = [
  { label: '1 Hour', ms: 60 * 60 * 1000 },
  { label: '1 Day', ms: 24 * 60 * 60 * 1000 },
  { label: '7 Days', ms: 7 * 24 * 60 * 60 * 1000 },
  { label: '30 Days', ms: 30 * 24 * 60 * 60 * 1000 },
  { label: '1 Year', ms: 365 * 24 * 60 * 60 * 1000 },
];

export default function DebugPanel({ currentUser, onClose }: DebugPanelProps) {
  const [users, setUsers] = useState<FrostUser[]>([]);
  const [subCodes, setSubCodes] = useState<SubscriptionCodeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  // Add user form
  const [newUserName, setNewUserName] = useState('');
  const [creatingUser, setCreatingUser] = useState(false);
  const [createdUser, setCreatedUser] = useState<FrostUser | null>(null);

  // Own snowflakes direct setter
  const [ownSnowInput, setOwnSnowInput] = useState(
    currentUser ? String(currentUser.snowflakes) : '0'
  );
  const [settingOwn, setSettingOwn] = useState(false);

  // Subscription purchase code generator
  const [subTier, setSubTier] = useState<'pro' | 'premium'>('pro');
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(1); // 1 Day default
  const [customDays, setCustomDays] = useState('');
  const [customHours, setCustomHours] = useState('');
  const [creatingSubCode, setCreatingSubCode] = useState(false);
  const [latestSubCode, setLatestSubCode] = useState<SubscriptionCodeRecord | null>(null);

  // Per-user inline actions
  const [giveAmounts, setGiveAmounts] = useState<Record<string, string>>({});
  const [setAmounts, setSetAmounts] = useState<Record<string, string>>({});
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [busyUserCode, setBusyUserCode] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [userList, codeList] = await Promise.all([
        listAllUsersInDebug(),
        listSubscriptionCodesInDebug(),
      ]);
      setUsers(userList);
      setSubCodes(codeList);
    } catch {
      setLoadError('Unable to load users from database. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const unsubUsers = subscribeToAllUsersInDebug(
      (liveUsers) => {
        if (!active) return;
        setUsers(liveUsers);
        setLoadError(null);
        setLoading(false);
      },
      () => {
        if (!active) return;
        setLoadError('Unable to load registered users right now.');
        setLoading(false);
      }
    );

    listSubscriptionCodesInDebug()
      .then((codeList) => {
        if (!active) return;
        setSubCodes(codeList);
      })
      .catch(() => {
        // Ignore transient error; refresh button retries
      });

    return () => {
      active = false;
      unsubUsers();
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.loginCode.toLowerCase().includes(q) ||
        u.userId.includes(q)
    );
  }, [users, userSearch]);

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || creatingUser) return;
    setCreatingUser(true);
    try {
      const created = await createUserInDebug(newUserName);
      setCreatedUser(created);
      setNewUserName('');
      flashStatus(`Created user "${created.name}" (${created.loginCode})`);
      await refreshAll();
    } finally {
      setCreatingUser(false);
    }
  };

  const handleSetOwnSnowflakes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || settingOwn) return;
    const parsed = Math.max(0, Math.floor(Number(ownSnowInput)));
    if (!Number.isFinite(parsed)) return;
    setSettingOwn(true);
    try {
      await adminSetSnowflakes(currentUser.loginCode, parsed);
      flashStatus(`Set your snowflakes to ${parsed.toLocaleString()}`);
      await refreshAll();
    } finally {
      setSettingOwn(false);
    }
  };

  const handleGenerateSubCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingSubCode) return;

    let durationMs = DURATION_PRESETS[selectedPresetIdx].ms;
    let durationLabel = DURATION_PRESETS[selectedPresetIdx].label;

    const dNum = Number(customDays);
    const hNum = Number(customHours);
    if ((customDays.trim() !== '' && dNum > 0) || (customHours.trim() !== '' && hNum > 0)) {
      const safeDays = Number.isFinite(dNum) && dNum > 0 ? Math.floor(dNum) : 0;
      const safeHours = Number.isFinite(hNum) && hNum > 0 ? Math.floor(hNum) : 0;
      durationMs = safeDays * 86400000 + safeHours * 3600000;
      if (durationMs < 60000) durationMs = 3600000;
      const parts: string[] = [];
      if (safeDays > 0) parts.push(`${safeDays}d`);
      if (safeHours > 0) parts.push(`${safeHours}h`);
      durationLabel = parts.join(' ');
    }

    setCreatingSubCode(true);
    try {
      const record = await createSubscriptionCodeInDebug(
        subTier,
        durationMs,
        durationLabel
      );
      setLatestSubCode(record);
      setCustomDays('');
      setCustomHours('');
      flashStatus(`Generated ${record.tier.toUpperCase()} code: ${record.code}`);
      await refreshAll();
    } finally {
      setCreatingSubCode(false);
    }
  };

  const handleGiveSnowflakes = async (target: FrostUser) => {
    const raw = giveAmounts[target.loginCode] ?? '';
    const amount = Math.floor(Number(raw));
    if (!Number.isFinite(amount) || amount <= 0) return;
    setBusyUserCode(target.loginCode);
    try {
      await adminGiveSnowflakes(target, amount);
      setGiveAmounts((prev) => ({ ...prev, [target.loginCode]: '' }));
      flashStatus(`Gave +${amount.toLocaleString()} snowflakes to ${target.name}`);
      await refreshAll();
    } finally {
      setBusyUserCode(null);
    }
  };

  const handleSetUserSnowflakes = async (target: FrostUser) => {
    const raw = setAmounts[target.loginCode] ?? '';
    const exact = Math.floor(Number(raw));
    if (!Number.isFinite(exact) || exact < 0 || raw.trim() === '') return;
    setBusyUserCode(target.loginCode);
    try {
      await adminSetSnowflakes(target.loginCode, exact);
      setSetAmounts((prev) => ({ ...prev, [target.loginCode]: '' }));
      flashStatus(`Set ${target.name}'s snowflakes to ${exact.toLocaleString()}`);
      await refreshAll();
    } finally {
      setBusyUserCode(null);
    }
  };

  const handleSaveRename = async (target: FrostUser) => {
    const trimmed = renameValue.trim();
    if (!trimmed) return;
    setBusyUserCode(target.loginCode);
    try {
      await adminRenameUser(target, trimmed);
      setEditingCode(null);
      setRenameValue('');
      flashStatus(`Renamed user to "${trimmed}"`);
      await refreshAll();
    } finally {
      setBusyUserCode(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Frost Debug Console"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-6 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className="flex max-h-[90dvh] sm:max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#EF233C]/35 bg-[#0B080B] shadow-[0_32px_90px_-16px_rgba(239,35,60,0.55)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#120C10] px-3.5 py-3 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EF233C]/35 bg-[#EF233C]/15 text-[#FF4D60]">
              <Terminal className="h-4 w-4" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-[var(--font-display)] text-base sm:text-lg font-semibold text-white">
                Frost Debug Panel
              </h2>
              <p className="truncate text-[11px] sm:text-xs text-[#9E9397]">
                Live Firestore user management, snowflakes &amp; subscription codes
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => void refreshAll()}
              aria-label="Refresh users and codes"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 sm:px-3 text-xs font-medium text-[#D8CFD2] transition-colors hover:border-[#EF233C]/45 hover:text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#C9C0C3] transition-colors hover:border-[#EF233C]/50 hover:text-white"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {statusMsg && (
          <div className="border-b border-emerald-400/25 bg-emerald-500/12 px-4 sm:px-5 py-2.5 text-xs font-medium text-emerald-300">
            {statusMsg}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 sm:space-y-6 overflow-y-auto p-3.5 sm:p-6">
          {/* Top Grid: Create User + Own Snowflakes + Subscription Code Generator */}
          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
            {/* Add User Card */}
            <div className="rounded-xl border border-white/10 bg-[#130E12] p-3.5 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <UserPlus className="h-4 w-4 text-[#FF4D60]" strokeWidth={2} />
                <span>Add New User</span>
              </div>
              <p className="mt-1 text-xs text-[#9B9095]">
                Generates an active 4-letter login code and 4-digit User ID synced across Frost.
              </p>

              <form onSubmit={handleCreateUser} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Enter user name..."
                  maxLength={40}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-white/12 bg-[#09070A] px-3.5 text-sm text-white placeholder:text-[#665C61] focus:border-[#EF233C]/65 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={creatingUser || !newUserName.trim()}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#EF233C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#FF2E47] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>{creatingUser ? 'Adding...' : 'Create'}</span>
                </button>
              </form>

              {createdUser && (
                <div className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-emerald-300">
                      Created: {createdUser.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void copyValue(`created-${createdUser.loginCode}`, createdUser.loginCode)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-white hover:bg-emerald-500/25"
                    >
                      {copiedKey === `created-${createdUser.loginCode}` ? (
                        <Check className="h-3 w-3 text-emerald-300" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>Code: {createdUser.loginCode}</span>
                    </button>
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] text-emerald-200/80">
                    User ID: #{createdUser.userId} · Active immediately
                  </p>
                </div>
              )}

              {/* Set Own Snowflakes */}
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Snowflake className="h-3.5 w-3.5 text-sky-400" strokeWidth={2} />
                  <span>Set Your Own Snowflakes</span>
                </div>
                {currentUser ? (
                  <form onSubmit={handleSetOwnSnowflakes} className="mt-2.5 flex gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100000000}
                      value={ownSnowInput}
                      onChange={(e) => setOwnSnowInput(e.target.value)}
                      className="h-9 min-w-0 flex-1 rounded-lg border border-white/12 bg-[#09070A] px-3 font-mono text-sm tabular-nums text-white focus:border-sky-400/65 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={settingOwn}
                      className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
                    >
                      <span>{settingOwn ? 'Saving...' : 'Set Balance'}</span>
                    </button>
                  </form>
                ) : (
                  <p className="mt-1.5 text-xs text-[#8E8388]">
                    Log in to an account to set your own snowflakes directly, or adjust any user below.
                  </p>
                )}
              </div>
            </div>

            {/* Subscription Purchase Code Generator */}
            <div className="rounded-xl border border-white/10 bg-[#130E12] p-3.5 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Crown className="h-4 w-4 text-purple-400" strokeWidth={2} />
                <span>Create Subscription Purchase Code</span>
              </div>
              <p className="mt-1 text-xs text-[#9B9095]">
                Users redeem this code on Pro or Premium cards. Deactivates automatically when duration expires.
              </p>

              <form onSubmit={handleGenerateSubCode} className="mt-4 space-y-3.5">
                {/* Tier Picker */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSubTier('pro')}
                    className={`h-9 cursor-pointer rounded-lg border text-xs font-semibold transition-all ${
                      subTier === 'pro'
                        ? 'border-emerald-400/60 bg-purple-500/20 text-white shadow-[0_0_16px_-4px_rgba(168,85,247,0.7)]'
                        : 'border-white/10 bg-[#09070A] text-[#9E9397] hover:text-white'
                    }`}
                  >
                    Pro (+1,500 Snowflakes)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTier('premium')}
                    className={`h-9 cursor-pointer rounded-lg border text-xs font-semibold transition-all ${
                      subTier === 'premium'
                        ? 'border-amber-400/60 bg-amber-500/20 text-white shadow-[0_0_16px_-4px_rgba(245,158,11,0.65)]'
                        : 'border-white/10 bg-[#09070A] text-[#9E9397] hover:text-white'
                    }`}
                  >
                    Premium (+3,000 Snowflakes)
                  </button>
                </div>

                {/* Preset Durations */}
                <div className="flex flex-wrap gap-1.5">
                  {DURATION_PRESETS.map((preset, idx) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSelectedPresetIdx(idx);
                        setCustomDays('');
                        setCustomHours('');
                      }}
                      className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        selectedPresetIdx === idx && !customDays && !customHours
                          ? 'border-[#EF233C]/60 bg-[#EF233C]/18 text-white'
                          : 'border-white/10 bg-[#09070A] text-[#A89EA2] hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Custom Duration Inputs */}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    max={3650}
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    placeholder="Custom days"
                    className="h-9 rounded-lg border border-white/12 bg-[#09070A] px-3 text-xs text-white placeholder:text-[#665C61] focus:border-[#EF233C]/65 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    max={8760}
                    value={customHours}
                    onChange={(e) => setCustomHours(e.target.value)}
                    placeholder="Custom hours"
                    className="h-9 rounded-lg border border-white/12 bg-[#09070A] px-3 text-xs text-white placeholder:text-[#665C61] focus:border-[#EF233C]/65 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creatingSubCode}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#EF233C] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#FF2E47] disabled:opacity-45"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>
                    {creatingSubCode ? 'Generating...' : `Generate ${subTier === 'pro' ? 'Pro' : 'Premium'} Code`}
                  </span>
                </button>
              </form>

              {latestSubCode && (
                <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg border border-purple-400/35 bg-purple-500/12 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-bold text-white">{latestSubCode.code}</p>
                    <p className="text-[11px] text-purple-200/80">
                      {latestSubCode.tier.toUpperCase()} · {latestSubCode.durationLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyValue(`sub-${latestSubCode.code}`, latestSubCode.code)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-white/15 bg-black/35 px-2.5 text-xs font-medium text-white hover:border-white/30"
                  >
                    {copiedKey === `sub-${latestSubCode.code}` ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>Copy</span>
                  </button>
                </div>
              )}

              {/* Recent Subscription Codes */}
              {subCodes.length > 0 && (
                <div className="mt-4 max-h-28 space-y-1.5 overflow-y-auto border-t border-white/10 pt-3">
                  {subCodes.map((sc) => (
                    <div
                      key={sc.code}
                      className="flex items-center justify-between gap-2 rounded-md border border-white/8 bg-[#09070A] px-2.5 py-1.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-semibold text-white">{sc.code}</span>
                        <span className="text-[11px] uppercase text-[#A89EA2]">
                          {sc.tier} · {sc.durationLabel}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-medium ${
                            sc.used ? 'text-[#7F757A]' : 'text-emerald-400'
                          }`}
                        >
                          {sc.used ? 'Used' : 'Active'}
                        </span>
                        {!sc.used && (
                          <button
                            type="button"
                            onClick={() => void copyValue(`sc-${sc.code}`, sc.code)}
                            className="cursor-pointer text-[#B8AEB2] hover:text-white"
                            aria-label={`Copy ${sc.code}`}
                          >
                            {copiedKey === `sc-${sc.code}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Section: Active Users List — All Registered Login Codes & User Names */}
          <div className="rounded-xl border border-white/10 bg-[#130E12] p-3.5 sm:p-5">
            <div className="mb-4 flex flex-col gap-3 border-b border-white/10 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#FF4D60]" strokeWidth={2} />
                <h3 className="font-[var(--font-display)] text-base font-semibold text-white">
                  Active Users ({users.length})
                </h3>
                <span className="text-xs text-[#8F8489]">
                  · All registered login codes &amp; names
                </span>
              </div>

              {users.length > 0 && (
                <div className="relative w-full sm:w-56">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7F757A]"
                    strokeWidth={2}
                  />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Filter name, code, ID..."
                    className="h-8 w-full rounded-lg border border-white/12 bg-[#09070A] pr-3 pl-8 text-xs text-white placeholder:text-[#665C61] focus:border-[#EF233C]/60 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {loadError && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#EF233C]/40 bg-[#EF233C]/12 px-3.5 py-2.5 text-xs text-[#FFB3BC]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#FF4D60]" />
                <span>{loadError}</span>
              </div>
            )}

            {filteredUsers.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#8E8388]">
                {loading
                  ? 'Loading all registered users...'
                  : users.length === 0
                    ? 'No registered users yet. Create one above.'
                    : 'No users match your search.'}
              </p>
            ) : (
              <div className="space-y-3">
                {filteredUsers.map((u) => {
                  const activeTier = getEffectiveTier(
                    u.subscriptionTier,
                    u.subscriptionExpiresAt
                  );
                  const activeColor = getEffectiveNameColor(
                    u.subscriptionTier,
                    u.subscriptionExpiresAt,
                    u.nameColor
                  );
                  const isEditing = editingCode === u.loginCode;
                  const isBusy = busyUserCode === u.loginCode;

                  return (
                    <div
                      key={u.loginCode}
                      className="rounded-xl border border-white/10 bg-[#0A070B] p-3 sm:p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        {/* User Name + Prominent Registered Login Code */}
                        <div className="min-w-0 space-y-2">
                          {isEditing ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={renameValue}
                                onChange={(e) => setRenameValue(e.target.value)}
                                maxLength={40}
                                className="h-8 min-w-0 flex-1 rounded-md border border-[#EF233C]/60 bg-[#140E13] px-2.5 text-sm text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => void handleSaveRename(u)}
                                disabled={isBusy}
                                className="h-8 shrink-0 cursor-pointer rounded-md bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCode(null)}
                                className="h-8 shrink-0 cursor-pointer rounded-md border border-white/12 px-2.5 text-xs text-[#B8AEB2] hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2.5">
                              {/* Prominent Copyable 4-Letter Login Code */}
                              <button
                                type="button"
                                onClick={() => void copyValue(`u-${u.loginCode}`, u.loginCode)}
                                title="Copy login code"
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#EF233C]/40 bg-[#EF233C]/14 px-2.5 py-1 font-mono text-xs font-bold tracking-[0.2em] text-[#FFD1D7] transition-colors hover:border-[#EF233C]/70 hover:bg-[#EF233C]/22 hover:text-white"
                              >
                                <KeyRound className="h-3 w-3 shrink-0 text-[#FF596E]" />
                                <span>{u.loginCode}</span>
                                {copiedKey === `u-${u.loginCode}` ? (
                                  <Check className="h-3 w-3 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3 w-3 opacity-75" />
                                )}
                              </button>

                              {/* User Name */}
                              <GlowingName
                                name={u.name}
                                colorId={activeColor}
                                cosmetics={u.equippedCosmetics}
                                miniFrostSize={22}
                                className="font-[var(--font-display)] text-base font-semibold"
                              />

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCode(u.loginCode);
                                  setRenameValue(u.name);
                                }}
                                title="Rename user"
                                className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#9E9397] transition-colors hover:text-white"
                              >
                                <Edit3 className="h-3 w-3" />
                                <span>Rename</span>
                              </button>

                              {activeTier !== 'none' && (
                                <span className="font-mono text-[11px] font-semibold uppercase text-purple-300">
                                  · {activeTier} ({formatSubscriptionRemaining(u.subscriptionExpiresAt)})
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9E9397]">
                            <span className="font-mono tabular-nums">ID: #{u.userId}</span>
                            <span className="font-mono tabular-nums text-sky-300">
                              {u.snowflakes.toLocaleString()} snowflakes
                            </span>
                            <span className="font-mono tabular-nums text-amber-300">
                              Streak: {u.feedStreak}d
                            </span>
                          </div>
                        </div>

                        {/* Snowflake Controls */}
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={1}
                              value={giveAmounts[u.loginCode] ?? ''}
                              onChange={(e) =>
                                setGiveAmounts((prev) => ({
                                  ...prev,
                                  [u.loginCode]: e.target.value,
                                }))
                              }
                              placeholder="+Add"
                              className="h-8 w-22 rounded-md border border-white/12 bg-[#140E13] px-2 font-mono text-xs tabular-nums text-white placeholder:text-[#665C61] focus:border-sky-400/60 focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleGiveSnowflakes(u)}
                              className="h-8 cursor-pointer rounded-md border border-sky-400/35 bg-sky-500/15 px-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45"
                            >
                              Give
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              value={setAmounts[u.loginCode] ?? ''}
                              onChange={(e) =>
                                setSetAmounts((prev) => ({
                                  ...prev,
                                  [u.loginCode]: e.target.value,
                                }))
                              }
                              placeholder="=Set"
                              className="h-8 w-22 rounded-md border border-white/12 bg-[#140E13] px-2 font-mono text-xs tabular-nums text-white placeholder:text-[#665C61] focus:border-amber-400/60 focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleSetUserSnowflakes(u)}
                              className="h-8 cursor-pointer rounded-md border border-amber-400/35 bg-amber-500/15 px-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45"
                            >
                              Set
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
