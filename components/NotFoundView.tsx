'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import FrostLogo, { type MascotFace } from './FrostLogo';

interface NotFoundViewProps {
  sectionName: 'About' | 'Projects';
  onReturnHome: () => void;
  isPhone?: boolean;
}

export default function NotFoundView({
  sectionName,
  onReturnHome,
  isPhone = false,
}: NotFoundViewProps) {
  const [attemptKey, setAttemptKey] = useState(0);
  const [face, setFace] = useState<MascotFace>('sad');
  const [blinking, setBlinking] = useState(false);

  // Loops every 4 seconds: red sad logo tries to jump, can't make it, and flops back to the same spot
  useEffect(() => {
    let strainTimer: number | undefined;
    let sadTimer: number | undefined;

    const triggerFailedJump = () => {
      setAttemptKey((k) => k + 1);
      setFace('strain');
      strainTimer = window.setTimeout(() => {
        setFace('sad');
      }, 620);
    };

    // First attempt shortly after arriving, then strictly every 4 seconds in a continuous loop
    const initialTimer = window.setTimeout(() => {
      triggerFailedJump();
    }, 900);

    const loopInterval = window.setInterval(() => {
      triggerFailedJump();
    }, 4000);

    const blinkInterval = window.setInterval(() => {
      setBlinking(true);
      sadTimer = window.setTimeout(() => setBlinking(false), 160);
    }, 3600);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(loopInterval);
      window.clearInterval(blinkInterval);
      if (strainTimer) window.clearTimeout(strainTimer);
      if (sadTimer) window.clearTimeout(sadTimer);
    };
  }, []);

  return (
    <section
      aria-label={`${sectionName} not found`}
      className={
        isPhone
          ? 'relative flex min-h-[calc(100dvh-7.5rem)] w-full items-center justify-center px-4 py-8'
          : 'relative flex min-h-[calc(100vh-5rem)] w-full items-center justify-center px-6 py-16'
      }
    >
      <div
        className={`mx-auto flex max-w-2xl flex-col items-center sm:flex-row sm:items-center sm:gap-12 ${
          isPhone ? 'gap-6' : 'gap-10'
        }`}
      >
        {/* Left: Red logo with cute sad face attempting to jump every 4 seconds and failing */}
        <div className="relative flex shrink-0 flex-col items-center bg-transparent">
          <motion.div
            key={attemptKey}
            initial={false}
            animate={
              attemptKey > 0
                ? {
                    // Crouch with effort -> tiny pathetic failed hop (-14px) -> flop back onto same spot
                    y: [0, 8, 9, -14, -10, 5, 0],
                    x: [0, -2, 2, -2, 1, 0, 0],
                    rotate: [0, -3, 3, -7, 4, -2, 0],
                    scaleX: [1, 1.13, 1.15, 0.94, 0.98, 1.1, 1],
                    scaleY: [1, 0.86, 0.84, 1.08, 1.01, 0.9, 1],
                  }
                : { y: 0, x: 0, rotate: 0, scaleX: 1, scaleY: 1 }
            }
            transition={{
              duration: 1.35,
              times: [0, 0.18, 0.34, 0.56, 0.72, 0.88, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 bg-transparent"
          >
            <FrostLogo
              size={isPhone ? 124 : 152}
              face={face}
              blinking={blinking && face === 'sad'}
              glowIntensity="normal"
            />
          </motion.div>
        </div>

        {/* Right: Clean Not Found typography */}
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#E85D6E]">
            <span>404</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="font-sans text-[#A69B9F]">{sectionName}</span>
          </div>

          <h1
            className="mt-2 font-[var(--font-display)] text-4xl sm:text-5xl font-semibold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Not Found
          </h1>

          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#A69B9F]">
            Nothing is here yet. Our little star keeps trying to jump up and find it for you.
          </p>

          <motion.button
            type="button"
            onClick={onReturnHome}
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#EF233C]/35 bg-[#EF233C]/12 px-4 text-sm font-medium text-[#FCECEF] whitespace-nowrap transition-colors duration-500 hover:border-[#EF233C]/65 hover:bg-[#EF233C]/22 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#FF4D60]" strokeWidth={1.9} />
            <span>Back to Home</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
