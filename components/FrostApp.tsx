'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import IntroOverlay from './IntroOverlay';
import SnowCanvas from './SnowCanvas';
import TopBar, { type FrostPage } from './TopBar';
import MainHeroMascot from './MainHeroMascot';
import NotFoundView from './NotFoundView';
import HostingView from './HostingView';
import SettingsView from './SettingsView';
import HostedSiteViewer from './HostedSiteViewer';
import {
  getHostedSiteByName,
  getSnowPreference,
  setSnowPreference,
  type HostedSite,
} from '@/lib/frost-storage';

export default function FrostApp() {
  const [introKey, setIntroKey] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [mainVisible, setMainVisible] = useState(false);
  const [snowTriggered, setSnowTriggered] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [activePage, setActivePage] = useState<FrostPage>('home');
  const [viewingSite, setViewingSite] = useState<HostedSite | null>(null);

  // Restore saved snow preference & check if URL hash opens a hosted site directly
  useEffect(() => {
    const checkHashSite = async () => {
      const savedSnow = getSnowPreference();
      setSnowEnabled(savedSnow);

      const hash = window.location.hash;
      if (hash.startsWith('#site/')) {
        const sub = decodeURIComponent(hash.slice('#site/'.length));
        const found = await getHostedSiteByName(sub);
        if (found) {
          setShowIntro(false);
          setMainVisible(true);
          setSnowTriggered(true);
          setActivePage('hosting');
          setViewingSite(found);
        }
      }
    };

    void checkHashSite();
    window.addEventListener('hashchange', checkHashSite);
    return () => window.removeEventListener('hashchange', checkHashSite);
  }, []);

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

  const handleOpenSite = useCallback((site: HostedSite) => {
    setViewingSite(site);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#site/${encodeURIComponent(site.name)}`);
    }
  }, []);

  const handleCloseSite = useCallback(() => {
    setViewingSite(null);
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#site/')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <div className="frost-canvas-glow relative min-h-screen w-full overflow-x-hidden bg-[#060507] text-[#F5F2F3]">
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
          />
        )}
      </AnimatePresence>

      {/* Main Application Shell — fades in smoothly and slowly once intro begins revealing */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: mainVisible ? 1 : 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex min-h-screen flex-col"
      >
        <TopBar activePage={activePage} onNavigate={setActivePage} />

        <main className="relative flex-1">
          <AnimatePresence mode="wait">
            {activePage === 'home' && (
              <motion.div
                key="page-home"
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              >
                <MainHeroMascot />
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
                <NotFoundView
                  sectionName="About"
                  onReturnHome={() => setActivePage('home')}
                />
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
                <HostingView onOpenSite={handleOpenSite} />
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
          </AnimatePresence>
        </main>
      </motion.div>

      {/* Fullscreen Sandboxed Live Viewer for uploaded .frost.com links */}
      <AnimatePresence>
        {viewingSite && (
          <HostedSiteViewer site={viewingSite} onClose={handleCloseSite} />
        )}
      </AnimatePresence>
    </div>
  );
}
