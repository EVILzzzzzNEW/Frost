'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  FolderKanban,
  Globe,
  Home,
  Inbox,
  Info,
  LogIn,
  Settings,
  User,
} from 'lucide-react';
import FrostLogo from './FrostLogo';
import { GlowingName } from './GlowingName';
import { getEffectiveNameColor } from '@/lib/frost-catalog';
import type { FrostUser } from '@/lib/frost-db';

export type FrostPage =
  | 'home'
  | 'about'
  | 'projects'
  | 'hosting'
  | 'settings'
  | 'login'
  | 'account'
  | 'inbox'
  | 'store';

interface TopBarProps {
  activePage: FrostPage;
  onNavigate: (page: FrostPage) => void;
  user: FrostUser | null;
  unreadInboxCount: number;
  isPhone?: boolean;
}

const NAV_ITEMS: {
  id: 'about' | 'projects' | 'hosting';
  label: string;
  icon: typeof Info;
}[] = [
  { id: 'about', label: 'About', icon: Info },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'hosting', label: 'Hosting', icon: Globe },
];

const PHONE_TABS: {
  id: 'home' | 'about' | 'projects' | 'hosting';
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'about', label: 'About', icon: Info },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'hosting', label: 'Hosting', icon: Globe },
];

export default function TopBar({
  activePage,
  onNavigate,
  user,
  unreadInboxCount,
  isPhone = false,
}: TopBarProps) {
  const [jumpCount, setJumpCount] = useState(0);

  // Every 5 seconds the top-left red logo jumps, spins 360°, and lands back on the exact same spot
  useEffect(() => {
    const timer = window.setInterval(() => {
      setJumpCount((c) => c + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const userColor = user
    ? getEffectiveNameColor(
        user.subscriptionTier,
        user.subscriptionExpiresAt,
        user.nameColor
      )
    : 'normal';

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-[#EF233C]/18 bg-[#080608]/85 backdrop-blur-xl shadow-[0_6px_32px_-12px_rgba(239,35,60,0.32)]">
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between ${
            isPhone ? 'h-14 gap-2 px-3' : 'h-18 gap-2 sm:gap-6 px-3 sm:px-8'
          }`}
        >
          {/* Zone 1: Left top corner red Frost logo — jumps & spins every 5 seconds */}
          <motion.button
            type="button"
            onClick={() => onNavigate('home')}
            aria-label="Frost Home"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            <motion.div
              key={jumpCount}
              initial={false}
              animate={
                jumpCount > 0
                  ? {
                      y: [0, 3, -18, -20, 3, 0],
                      rotate: [0, 0, 180, 360, 360, 360],
                      scaleX: [1, 1.14, 0.92, 0.96, 1.1, 1],
                      scaleY: [1, 0.86, 1.1, 1.04, 0.9, 1],
                    }
                  : { y: 0, rotate: 0, scaleX: 1, scaleY: 1 }
              }
              transition={{
                duration: 1.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center justify-center"
            >
              <FrostLogo
                size={isPhone ? 32 : 38}
                face="none"
                glowIntensity="subtle"
              />
            </motion.div>
          </motion.button>

          {/* Zone 2: Primary navigation buttons — shown in TopBar on iPad & Desktop, moved to bottom tab bar on Phone */}
          {!isPhone && (
            <nav aria-label="Primary navigation" className="flex items-center gap-0.5 sm:gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className={`relative flex h-10 shrink-0 cursor-pointer items-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
                      isActive
                        ? 'text-white'
                        : 'text-[#A89EA2] hover:text-[#F5F2F3]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors duration-500 ${
                        isActive
                          ? 'text-[#FF3B4E] drop-shadow-[0_0_8px_rgba(239,35,60,0.75)]'
                          : 'text-[#92878C]'
                      }`}
                      strokeWidth={1.9}
                    />
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="frost-topbar-active"
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute inset-x-2 -bottom-[15px] h-[2px] rounded-full bg-[#EF233C] shadow-[0_0_12px_rgba(239,35,60,0.95)]"
                      />
                    )}
                  </motion.button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Right actions — Settings + Login (or Inbox + Account when logged in) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <motion.button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Settings"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative flex h-10 w-10 md:w-auto shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border md:px-3 text-sm font-medium whitespace-nowrap transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
                activePage === 'settings'
                  ? 'border-[#EF233C]/50 bg-[#EF233C]/14 text-white shadow-[0_0_20px_-4px_rgba(239,35,60,0.55)]'
                  : 'border-white/10 bg-white/[0.03] text-[#C9C0C3] hover:border-[#EF233C]/35 hover:bg-[#EF233C]/10 hover:text-white'
              }`}
            >
              <motion.span
                animate={{ rotate: activePage === 'settings' ? 90 : 0 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                <Settings
                  className={`h-4 w-4 shrink-0 transition-transform duration-700 group-hover:rotate-45 ${
                    activePage === 'settings'
                      ? 'text-[#FF3B4E]'
                      : 'text-[#C9C0C3] group-hover:text-[#FF3B4E]'
                  }`}
                  strokeWidth={1.9}
                />
              </motion.span>
              {!isPhone && <span className="hidden md:inline">Settings</span>}
            </motion.button>

            {!user ? (
              <motion.button
                type="button"
                onClick={() => onNavigate('login')}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`flex h-10 shrink-0 cursor-pointer items-center gap-1.5 sm:gap-2 rounded-lg px-3 sm:px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
                  activePage === 'login'
                    ? 'bg-[#FF2E47] text-white shadow-[0_0_22px_-4px_rgba(239,35,60,0.85)]'
                    : 'bg-[#EF233C] text-white shadow-[0_8px_24px_-8px_rgba(239,35,60,0.75)] hover:bg-[#FF2E47]'
                }`}
              >
                <LogIn className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span>Login</span>
              </motion.button>
            ) : (
              <>
                <motion.button
                  type="button"
                  onClick={() => onNavigate('inbox')}
                  aria-label="Inbox"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative flex h-10 shrink-0 cursor-pointer items-center gap-1.5 sm:gap-2 rounded-lg border px-2.5 sm:px-3 text-sm font-medium whitespace-nowrap transition-all duration-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
                    activePage === 'inbox'
                      ? 'border-sky-400/55 bg-sky-500/16 text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.5)]'
                      : 'border-white/10 bg-white/[0.03] text-[#C9C0C3] hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-white'
                  }`}
                >
                  <Inbox
                    className={`h-4 w-4 shrink-0 ${
                      activePage === 'inbox' ? 'text-sky-300' : 'text-[#C9C0C3]'
                    }`}
                    strokeWidth={1.9}
                  />
                  {!isPhone && <span className="hidden sm:inline">Inbox</span>}
                  {unreadInboxCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF233C] px-1.5 font-mono text-[11px] font-bold tabular-nums text-white shadow-[0_0_12px_rgba(239,35,60,0.8)]">
                      {unreadInboxCount}
                    </span>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => onNavigate('account')}
                  aria-label="Account"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex h-10 shrink-0 cursor-pointer items-center gap-1.5 sm:gap-2 rounded-lg border px-2.5 sm:px-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70 ${
                    isPhone ? 'max-w-[144px]' : 'max-w-[196px]'
                  } ${
                    activePage === 'account'
                      ? 'border-[#EF233C]/55 bg-[#EF233C]/16 text-white shadow-[0_0_20px_-4px_rgba(239,35,60,0.55)]'
                      : 'border-white/12 bg-white/[0.04] text-white hover:border-[#EF233C]/45 hover:bg-[#EF233C]/10'
                  }`}
                >
                  <User className="h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={2} />
                  <GlowingName
                    name={user.name}
                    colorId={userColor}
                    cosmetics={user.equippedCosmetics}
                    miniFrostSize={20}
                    className="truncate"
                  />
                </motion.button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Phone-Only Bottom Tab Bar — keeps phone top bar clean and fits all controls effortlessly */}
      {isPhone && (
        <nav
          aria-label="Mobile navigation"
          className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#EF233C]/20 bg-[#080608]/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_-12px_rgba(239,35,60,0.35)]"
        >
          <div className="grid h-14 grid-cols-4 items-center px-1">
            {PHONE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activePage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  className={`relative flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-300 ${
                    isActive ? 'text-white' : 'text-[#8F8489] active:text-white'
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      isActive
                        ? 'text-[#FF3B4E] drop-shadow-[0_0_8px_rgba(239,35,60,0.85)]'
                        : 'text-[#8F8489]'
                    }`}
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                  <span className="text-[10px] font-medium tracking-tight">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
