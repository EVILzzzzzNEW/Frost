'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import FrostLogo from './FrostLogo';
import frostWordmarkImg from '@/public/assets/frost-wordmark.png';

interface IntroOverlayProps {
  onSnowStart: () => void;
  onFadeStart?: () => void;
  onComplete: () => void;
  isPhone?: boolean;
}

type IntroPhase = 'drop' | 'slide' | 'shake' | 'fadeout';

export default function IntroOverlay({
  onSnowStart,
  onFadeStart,
  onComplete,
  isPhone = false,
}: IntroOverlayProps) {
  const [phase, setPhase] = useState<IntroPhase>('drop');

  useEffect(() => {
    // 1. Logo spins and falls into the screen (0ms - 1150ms)
    // 2. Frost text slides in from the right into the logo (1150ms - 1850ms)
    const slideTimer = window.setTimeout(() => {
      setPhase('slide');
    }, 1150);

    // 3. Little shake on collision + snow starts falling from above (1850ms)
    const shakeTimer = window.setTimeout(() => {
      setPhase('shake');
      onSnowStart();
    }, 1850);

    // 4. Begin smooth slow fade out so the main page fades in (2850ms)
    const fadeTimer = window.setTimeout(() => {
      setPhase('fadeout');
      onFadeStart?.();
    }, 2850);

    // 5. Unmount intro overlay once fully faded out (3850ms)
    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 3850);

    return () => {
      window.clearTimeout(slideTimer);
      window.clearTimeout(shakeTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onSnowStart, onFadeStart, onComplete]);

  const isTextVisible = phase === 'slide' || phase === 'shake' || phase === 'fadeout';
  const isShaking = phase === 'shake';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'fadeout' ? 0 : 1 }}
      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-transparent overflow-hidden"
    >
      {/* Shaking stage wrapper — completely transparent background */}
      <motion.div
        animate={
          isShaking
            ? {
                x: [0, -10, 9, -7, 6, -3, 2, 0],
                y: [0, 4, -5, 4, -3, 2, -1, 0],
              }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.52, ease: 'easeOut' }}
        className={`relative flex items-center justify-center bg-transparent ${
          isPhone ? 'scale-[0.62]' : 'scale-[0.74] sm:scale-100'
        }`}
      >
        <div className="flex items-center gap-4 sm:gap-5 bg-transparent">
          {/* Red logo spinning and falling down from above with no background */}
          <motion.div
            initial={{ y: -420, rotate: -620, opacity: 0, scale: 0.65 }}
            animate={{
              y: isShaking ? [0, -6, 0] : 0,
              rotate: 0,
              opacity: 1,
              scale: isShaking ? [1, 1.12, 1] : 1,
            }}
            transition={
              isShaking
                ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                : { duration: 1.12, ease: [0.16, 1, 0.3, 1] }
            }
            className="relative z-10 flex shrink-0 items-center justify-center bg-transparent"
          >
            <FrostLogo size={108} face="none" glowIntensity="strong" />
          </motion.div>

          {/* Exact icy "Frost" text extracted from the uploaded logo with true PNG transparency */}
          <motion.div
            initial={{ x: 260, opacity: 0 }}
            animate={isTextVisible ? { x: 0, opacity: 1 } : { x: 260, opacity: 0 }}
            transition={{
              duration: 0.72,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex items-center bg-transparent"
          >
            <Image
              src={frostWordmarkImg}
              alt="Frost"
              priority
              referrerPolicy="no-referrer"
              className="h-[104px] w-auto select-none bg-transparent"
              style={{
                filter: 'drop-shadow(0 0 14px rgba(170, 222, 255, 0.32))',
              }}
            />
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
