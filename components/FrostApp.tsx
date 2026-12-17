'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import IntroOverlay from './IntroOverlay';
import SnowCanvas from './SnowCanvas';
import TopBar, { type FrostPage } from './TopBar';
import MainHeroMascot from './MainHeroMascot';
import AboutView from './AboutView';
import NotFoundView from './NotFoundView';
import HostingView from './HostingView';
import SettingsView from './SettingsView';
import HostedSiteViewer from './HostedSiteViewer';
import LoginView from './LoginView';
import AccountView from './AccountView';
import InboxView from './InboxView';
import SnowflakeStoreView from './SnowflakeStoreView';
import DebugPanel from './DebugPanel';
import { useDeviceType } from '@/hooks/use-device';
import { getSnowPreference, setSnowPreference } from '@/lib/frost-storage';
import { getEffectiveTier } from '@/lib/frost-catalog';
import {
  deactivateExpiredSubscription,
  fetchHostedSiteByName,
  getSavedSessionCode,
  loginWithCode,
  setSavedSessionCode,
  subscribeToInbox,
  subscribeToUser,
  type CloudHostedSite,
  type FrostUser,
  type InboxPackItem,
} from '@/lib/frost-db';

export default function FrostApp() {
  const deviceType = useDeviceType();
  const isPhone = deviceType === 'phone';
  const [introKey, setIntroKey] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [mainVisible, setMainVisible] = useState(false);
  const [snowTriggered, setSnowTriggered] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [activePage, setActivePage] = useState<FrostPage>('home');
  const [storeReturnPage, setStoreReturnPage] = useState<FrostPage>('home');
  const [viewingSite, setViewingSite] = useState<CloudHostedSite | null>(null);

  // Firebase User Session, Live Inbox & Secret Debug Panel State
  const [sessionCode, setSessionCode] = useState<string | null>(null);
  const [user, setUser] = useState<FrostUser | null>(null);
  const [inboxItems, setInboxItems] = useState<InboxPackItem[]>([]);
  const [debugOpen, setDebugOpen] = useState(false);

  // Restore saved snow preference, saved login session, & sync URL hash for hosted HTML links
  useEffect(() => {
    const restoreSession = async () => {
      const savedCode = getSavedSessionCode();
      if (savedCode) {
        try {
          const foundUser = await loginWithCode(savedCode);
          if (foundUser) {
            setSessionCode(foundUser.loginCode);
            setUser(foundUser);
          } else {
            setSavedSessionCode(null);
          }
        } catch {
          // Ignore transient offline error
        }
      }
    };

    const syncFromHash = async () => {
      const savedSnow = getSnowPreference();
      setSnowEnabled(savedSnow);

      const hash = window.location.hash;
      if (hash.startsWith('#site/')) {
        const sub = decodeURIComponent(hash.slice('#site/'.length));
        const found = await fetchHostedSiteByName(sub);
        if (found) {
          setShowIntro(false);
          setMainVisible(true);
          setSnowTriggered(true);
          setActivePage('hosting');
          setViewingSite(found);
          return;
        }
      }
      setViewingSite(null);
    };

    void restoreSession();
    void syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  // Live Firestore listener for the logged-in user
  useEffect(() => {
    if (!sessionCode) return;
    const unsub = subscribeToUser(sessionCode, (liveUser) => {
      if (!liveUser) {
        setUser(null);
        setSessionCode(null);
        setSavedSessionCode(null);
        return;
      }
      setUser(liveUser);
    });
    return () => unsub();
  }, [sessionCode]);

  // Live Firestore listener for the logged-in user's Inbox
  const currentUserId = user?.userId ?? '';
  useEffect(() => {
    if (!currentUserId) return;
    const unsub = subscribeToInbox(currentUserId, (items) => {
      setInboxItems(items);
    });
    return () => unsub();
  }, [currentUserId]);

  // Auto-deactivate expired subscription cleanly while logged in
  const activeSubTier = user?.subscriptionTier ?? 'none';
  const activeSubExpiresAt = user?.subscriptionExpiresAt ?? 0;
  useEffect(() => {
    if (!user || activeSubTier === 'none') return;

    const checkExpiry = () => {
      if (getEffectiveTier(activeSubTier, activeSubExpiresAt) === 'none') {
        void deactivateExpiredSubscription(user);
      }
    };

    checkExpiry();
    const timer = window.setInterval(checkExpiry, 20000);
    return () => window.clearInterval(timer);
  }, [user, activeSubTier, activeSubExpiresAt]);

  const handleSnowStart = useCallback(() => {
    setSnowTriggered(true);
  }, []);

  const handleIntroFadeStart = useCallback(() => {
    setMainVisible(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setMainVisible(true);
  }, []);

  const handleToggleSnow = useCallback((next: boolean) => {
    setSnowEnabled(next);
    setSnowPreference(next);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setActivePage('home');
    setSnowTriggered(false);
    setMainVisible(false);
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  }, []);

  const handleOpenSite = useCallback((site: CloudHostedSite) => {
    setViewingSite(site);
    if (typeof window !== 'undefined') {
      window.history.pushState(
        { frostSite: site.name },
        '',
        `#site/${encodeURIComponent(site.name)}`
      );
    }
  }, []);

  const handleLoginSuccess = useCallback((loggedInUser: FrostUser) => {
    setSavedSessionCode(loggedInUser.loginCode);
    setSessionCode(loggedInUser.loginCode);
    setUser(loggedInUser);
    setActivePage('home');
  }, []);

  const handleOpenStore = useCallback((fromPage: FrostPage) => {
    setStoreReturnPage(fromPage === 'store' ? 'home' : fromPage);
    setActivePage('store');
  }, []);

  const handleLogout = useCallback(() => {
    setSavedSessionCode(null);
    setSessionCode(null);
    setUser(null);
    setInboxItems([]);
    setActivePage('home');
  }, []);

  // When viewing a hosted HTML link, render ONLY the uploaded HTML (+ bottom-left watermark unless Pro/Premium)
  if (viewingSite) {
    return <HostedSiteViewer site={viewingSite} />;
  }

  return (
    <div
      data-device={deviceType}
      className="frost-canvas-glow relative min-h-dvh w-full overflow-x-hidden bg-[#060507] text-[#F5F2F3]"
    >
      {/* Falling snow starts from above right after the intro shake and can be toggled in Settings */}
      <SnowCanvas active={snowTriggered && snowEnabled} />

      {/* Opening Intro Animation */}
      <AnimatePresence>
        {showIntro && (
          <IntroOverlay
            key={introKey}
            onSnowStart={handleSnowStart}
            onFadeStart={handleIntroFadeStart}
            onComplete={handleIntroComplete}
            isPhone={isPhone}
          />
        )}
      </AnimatePresence>

      {/* Main Application Shell — fades in smoothly and slowly once intro begins revealing */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: mainVisible ? 1 : 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex min-h-dvh flex-col"
      >
        <TopBar
          activePage={activePage}
          onNavigate={setActivePage}
          user={user}
          unreadInboxCount={user ? inboxItems.length : 0}
          isPhone={isPhone}
        />

        <main className={`relative flex-1 ${isPhone ? 'pb-18' : ''}`}>
          <AnimatePresence mode="wait">
            {activePage === 'home' && (
              <motion.div
                key="page-home"
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <MainHeroMascot
                  user={user}
                  isPhone={isPhone}
                  onOpenStore={() => handleOpenStore('home')}
                />
              </motion.div>
            )}

            {activePage === 'about' && (
              <motion.div
                key="page-about"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <AboutView />
              </motion.div>
            )}

            {activePage === 'projects' && (
              <motion.div
                key="page-projects"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <NotFoundView
                  sectionName="Projects"
                  onReturnHome={() => setActivePage('home')}
                  isPhone={isPhone}
                />
              </motion.div>
            )}

            {activePage === 'hosting' && (
              <motion.div
                key="page-hosting"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <HostingView user={user} onOpenSite={handleOpenSite} />
              </motion.div>
            )}

            {activePage === 'settings' && (
              <motion.div
                key="page-settings"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <SettingsView
                  snowEnabled={snowEnabled}
                  onToggleSnow={handleToggleSnow}
                  onReplayIntro={handleReplayIntro}
                />
              </motion.div>
            )}

            {activePage === 'login' && (
              <motion.div
                key="page-login"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <LoginView
                  onLoginSuccess={handleLoginSuccess}
                  onOpenDebug={() => setDebugOpen(true)}
                  isPhone={isPhone}
                />
              </motion.div>
            )}

            {activePage === 'account' && user && (
              <motion.div
                key="page-account"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <AccountView
                  user={user}
                  onLogout={handleLogout}
                  onOpenDebug={() => setDebugOpen(true)}
                  onOpenStore={() => handleOpenStore('account')}
                  isPhone={isPhone}
                />
              </motion.div>
            )}

            {activePage === 'inbox' && user && (
              <motion.div
                key="page-inbox"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <InboxView user={user} items={inboxItems} />
              </motion.div>
            )}

            {activePage === 'store' && user && (
              <motion.div
                key="page-store"
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <SnowflakeStoreView
                  user={user}
                  onBack={() => setActivePage(storeReturnPage)}
                  isPhone={isPhone}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </motion.div>

      {/* Secret Debug Panel Overlay (only opened via /debug in login input) */}
      <AnimatePresence>
        {debugOpen && (
          <DebugPanel
            currentUser={user}
            onClose={() => setDebugOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
