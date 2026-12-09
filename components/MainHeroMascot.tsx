'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import FrostLogo, { type MascotFace } from './FrostLogo';

type TrickType =
  | 'jumpSpin'
  | 'tornadoDizzy'
  | 'wiggleDance'
  | 'squishStretch'
  | 'backflip'
  | 'curiousPeek'
  | 'doubleHopWink';

const TRICK_ROTATION: TrickType[] = [
  'jumpSpin',
  'wiggleDance',
  'squishStretch',
  'tornadoDizzy',
  'doubleHopWink',
  'backflip',
  'curiousPeek',
];

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function MainHeroMascot() {
  const [face, setFace] = useState<MascotFace>('happy');
  const [look, setLook] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const controls = useAnimationControls();
  const trickIndexRef = useRef(0);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      controls.stop();
    };
  }, [controls]);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  const runTrick = useCallback(
    async (chosen: TrickType, fromClick = false) => {
      if (!mountedRef.current) return;
      clearScheduled();
      runIdRef.current += 1;
      const myRun = runIdRef.current;
      busyRef.current = true;

      if (fromClick) {
        setPulseKey((k) => k + 1);
      }

      // Stop any in-flight trick and normalize rotation cleanly without remounting
      controls.stop();
      controls.set({ rotate: 0 });

      if (chosen === 'jumpSpin') {
        setFace('joy');
        setLook({ x: 0, y: -3 });

        await controls.start({
          y: [0, 14, -104, -108, 8, -10, 0],
          rotate: [0, -8, 180, 360, 360, 360, 360],
          scaleX: [1, 1.16, 0.91, 0.96, 1.14, 0.97, 1],
          scaleY: [1, 0.84, 1.12, 1.04, 0.87, 1.03, 1],
          transition: { duration: 1.75, ease: SMOOTH_EASE },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        controls.set({ rotate: 0 });
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'tornadoDizzy') {
        setFace('joy');
        setLook({ x: 0, y: 0 });

        await controls.start({
          y: [0, -26, -30, 0],
          rotate: [0, 360, 720, 720],
          scaleX: [1, 0.88, 1.1, 1],
          scaleY: [1, 1.12, 0.92, 1],
          transition: { duration: 1.25, ease: SMOOTH_EASE },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        controls.set({ rotate: 0 });
        setFace('dizzy');

        // Gentle dizzy wobble while dizzy face smoothly fades in
        await controls.start({
          rotate: [0, -8, 7, -4, 2, 0],
          x: [0, -6, 6, -3, 0, 0],
          transition: { duration: 1.15, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('tongue');

        schedule(() => {
          if (!mountedRef.current || runIdRef.current !== myRun) return;
          setFace('happy');
          busyRef.current = false;
        }, 950);
      } else if (chosen === 'wiggleDance') {
        setFace('wink');
        setLook({ x: 3, y: 0 });

        await controls.start({
          x: [0, -20, 20, -14, 14, -6, 0],
          y: [0, -16, 0, -16, 0, -8, 0],
          rotate: [0, -14, 14, -10, 10, -5, 0],
          scaleX: [1, 1.05, 0.96, 1.05, 0.96, 1.02, 1],
          scaleY: [1, 0.96, 1.04, 0.96, 1.04, 0.98, 1],
          transition: { duration: 2.0, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'squishStretch') {
        setFace('tongue');
        setLook({ x: 0, y: 2 });

        await controls.start({
          y: [0, 30, -44, 14, -10, 0],
          scaleX: [1, 1.34, 0.75, 1.18, 0.95, 1],
          scaleY: [1, 0.66, 1.3, 0.84, 1.05, 1],
          rotate: [0, 0, -5, 5, 0, 0],
          transition: { duration: 1.65, ease: SMOOTH_EASE },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('joy');
        setLook({ x: 0, y: 0 });

        schedule(() => {
          if (!mountedRef.current || runIdRef.current !== myRun) return;
          setFace('happy');
          busyRef.current = false;
        }, 750);
      } else if (chosen === 'backflip') {
        setFace('surprised');
        setLook({ x: 0, y: -4 });

        await controls.start({
          y: [0, 14, -112, -92, 10, 0],
          x: [0, 6, -14, -6, 0, 0],
          rotate: [0, 16, -190, -360, -360, -360],
          scaleX: [1, 1.13, 0.93, 0.97, 1.13, 1],
          scaleY: [1, 0.87, 1.09, 1.03, 0.88, 1],
          transition: { duration: 1.5, ease: SMOOTH_EASE },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        controls.set({ rotate: 0 });
        setFace('joy');
        setLook({ x: 0, y: 0 });

        schedule(() => {
          if (!mountedRef.current || runIdRef.current !== myRun) return;
          setFace('happy');
          busyRef.current = false;
        }, 800);
      } else if (chosen === 'curiousPeek') {
        setFace('happy');
        setLook({ x: -6, y: -2 });

        schedule(() => {
          if (!mountedRef.current || runIdRef.current !== myRun) return;
          setLook({ x: 6, y: -2 });
        }, 800);

        schedule(() => {
          if (!mountedRef.current || runIdRef.current !== myRun) return;
          setFace('wink');
          setLook({ x: 0, y: 0 });
        }, 1600);

        await controls.start({
          y: [0, -18, -22, -16, 0],
          x: [0, -16, 16, 0, 0],
          rotate: [0, -12, 12, -3, 0],
          scale: [1, 1.05, 1.05, 1.02, 1],
          transition: { duration: 2.35, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'doubleHopWink') {
        setFace('joy');
        setLook({ x: 0, y: -2 });

        schedule(() => {
          if (!mountedRef.current || runIdRef.current !== myRun) return;
          setFace('wink');
        }, 1050);

        await controls.start({
          y: [0, -54, 6, -70, 6, 0],
          rotate: [0, -12, 0, 12, 0, 0],
          scaleX: [1, 0.93, 1.12, 0.91, 1.1, 1],
          scaleY: [1, 1.09, 0.88, 1.11, 0.9, 1],
          transition: { duration: 1.85, ease: SMOOTH_EASE },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      }
    },
    [clearScheduled, controls, schedule]
  );

  // Automatic funny tricks loop
  useEffect(() => {
    const initialDelay = window.setTimeout(() => {
      if (!busyRef.current) {
        const first = TRICK_ROTATION[trickIndexRef.current % TRICK_ROTATION.length];
        trickIndexRef.current += 1;
        void runTrick(first);
      }
    }, 1800);

    const interval = window.setInterval(() => {
      if (!busyRef.current) {
        const next = TRICK_ROTATION[trickIndexRef.current % TRICK_ROTATION.length];
        trickIndexRef.current += 1;
        void runTrick(next);
      }
    }, 4500);

    return () => {
      window.clearTimeout(initialDelay);
      window.clearInterval(interval);
      clearScheduled();
    };
  }, [runTrick, clearScheduled]);

  // Natural smooth blinking loop
  useEffect(() => {
    const blinkInterval = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 160);
    }, 3400);
    return () => window.clearInterval(blinkInterval);
  }, []);

  const handleMascotClick = () => {
    const next = TRICK_ROTATION[trickIndexRef.current % TRICK_ROTATION.length];
    trickIndexRef.current += 1;
    void runTrick(next, true);
  };

  return (
    <section
      aria-label="Frost mascot"
      className="relative flex min-h-[calc(100vh-5rem)] w-full items-center justify-center overflow-hidden px-6"
    >
      {/* Interactive click burst ring */}
      {pulseKey > 0 && (
        <motion.div
          key={pulseKey}
          aria-hidden="true"
          initial={{ scale: 0.65, opacity: 0.65 }}
          animate={{ scale: 1.85, opacity: 0 }}
          transition={{ duration: 1.0, ease: SMOOTH_EASE }}
          className="pointer-events-none absolute h-56 w-56 rounded-full border border-[#EF233C]/55"
        />
      )}

      {/* Outer continuous gentle float layer — NEVER resets when faces or tricks change */}
      <motion.div
        animate={{
          y: [0, -10, 0],
          rotate: [0, 1.5, -1.5, 0],
        }}
        transition={{
          duration: 4.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative flex flex-col items-center justify-center bg-transparent"
      >
        <motion.button
          type="button"
          onClick={handleMascotClick}
          aria-label="Play with Frost mascot"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.93 }}
          transition={{ duration: 0.5, ease: SMOOTH_EASE }}
          className="relative z-10 cursor-pointer rounded-full bg-transparent p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
        >
          {/* Persistent trick motion layer — zero remount snaps when expressions change */}
          <motion.div animate={controls} className="bg-transparent">
            <FrostLogo
              size={220}
              face={face}
              lookX={look.x}
              lookY={look.y}
              blinking={blinking && face === 'happy'}
              glowIntensity="strong"
            />
          </motion.div>
        </motion.button>
      </motion.div>
    </section>
  );
}
