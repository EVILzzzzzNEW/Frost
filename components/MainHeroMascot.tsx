'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import {
  Check,
  Flame,
  Plus,
  Shirt,
  ShoppingBag,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react';
import FrostLogo, { type MascotFace } from './FrostLogo';
import FoodIcon from './FoodIcons';
import ClosetModal from './ClosetModal';
import {
  FOOD_CATALOG,
  getTodayDateKey,
  type FoodId,
  type FoodItemDef,
} from '@/lib/frost-catalog';
import { buyFoodItem, feedFrostPet, type FrostUser } from '@/lib/frost-db';

interface MainHeroMascotProps {
  user?: FrostUser | null;
  isPhone?: boolean;
  onOpenStore?: () => void;
}

type TrickType =
  | 'jumpSpin'
  | 'tornadoDizzy'
  | 'wiggleDance'
  | 'squishStretch'
  | 'backflip'
  | 'curiousPeek'
  | 'doubleHopWink'
  | 'heartLove'
  | 'cozySleep'
  | 'starrySparkle'
  | 'coolVibe'
  | 'friendlyWave';

const TRICK_ROTATION: TrickType[] = [
  'jumpSpin',
  'heartLove',
  'wiggleDance',
  'starrySparkle',
  'squishStretch',
  'coolVibe',
  'tornadoDizzy',
  'friendlyWave',
  'doubleHopWink',
  'cozySleep',
  'backflip',
  'curiousPeek',
];

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

interface EatBurstEffect {
  id: number;
  food: FoodItemDef;
}

interface DragState {
  food: FoodItemDef;
  x: number;
  y: number;
  overFrost: boolean;
}

const PARTICLE_VECTORS = [
  { dx: -76, dy: -62, rot: -25 },
  { dx: 74, dy: -58, rot: 28 },
  { dx: -92, dy: 8, rot: -40 },
  { dx: 92, dy: 12, rot: 35 },
  { dx: -52, dy: -94, rot: -15 },
  { dx: 54, dy: -92, rot: 20 },
  { dx: -64, dy: 64, rot: -30 },
  { dx: 66, dy: 60, rot: 32 },
];

export default function MainHeroMascot({
  user = null,
  isPhone = false,
  onOpenStore,
}: MainHeroMascotProps) {
  const [face, setFace] = useState<MascotFace>('happy');
  const [waving, setWaving] = useState(false);
  const [look, setLook] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  // Pet Shop, Closet & Drag-to-Feed State
  const [shopOpen, setShopOpen] = useState(false);
  const [closetOpen, setClosetOpen] = useState(false);
  const [buyingId, setBuyingId] = useState<FoodId | null>(null);
  const [shopToast, setShopToast] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [eatBurst, setEatBurst] = useState<EatBurstEffect | null>(null);
  const [petCaption, setPetCaption] = useState<string | null>(null);

  const frostTargetRef = useRef<HTMLDivElement | null>(null);
  const controls = useAnimationControls();
  const trickIndexRef = useRef(0);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const dragStateRef = useRef<DragState | null>(null);

  useEffect(() => {
    dragStateRef.current = dragState;
  }, [dragState]);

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
      if (!mountedRef.current || dragStateRef.current) return;
      clearScheduled();
      runIdRef.current += 1;
      const myRun = runIdRef.current;
      busyRef.current = true;
      setWaving(false);

      if (fromClick) {
        setPulseKey((k) => k + 1);
      }

      controls.stop();
      controls.set({ rotate: 0 });

      if (chosen === 'jumpSpin') {
        setFace('joy');
        setLook({ x: 0, y: -3 });

        await controls.start({
          y: [0, 14, -96, -100, 8, -10, 0],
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
          y: [0, 14, -104, -84, 10, 0],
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
      } else if (chosen === 'heartLove') {
        setFace('heartEyes');
        setLook({ x: 0, y: -2 });

        await controls.start({
          y: [0, -24, 0, -18, 0],
          scale: [1, 1.1, 0.96, 1.08, 1],
          rotate: [0, -6, 6, -4, 0],
          transition: { duration: 2.0, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'cozySleep') {
        setFace('sleepy');
        setLook({ x: 0, y: 3 });

        await controls.start({
          y: [0, 8, 2, 10, 0],
          rotate: [0, -5, -8, -4, 0],
          scaleY: [1, 0.95, 1.02, 0.94, 1],
          scaleX: [1, 1.04, 0.99, 1.05, 1],
          transition: { duration: 2.5, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'starrySparkle') {
        setFace('sparkle');
        setLook({ x: 0, y: -3 });

        await controls.start({
          y: [0, -34, -22, -36, 0],
          rotate: [0, 12, -12, 8, 0],
          scale: [1, 1.12, 1.04, 1.12, 1],
          transition: { duration: 1.9, ease: SMOOTH_EASE },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'coolVibe') {
        setFace('cool');
        setLook({ x: 3, y: -1 });

        await controls.start({
          x: [0, -10, 10, 0],
          rotate: [0, -8, 6, 0],
          y: [0, -10, -4, 0],
          transition: { duration: 2.1, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      } else if (chosen === 'friendlyWave') {
        setFace('joy');
        setWaving(true);
        setLook({ x: 2, y: -2 });

        await controls.start({
          y: [0, -18, 0, -14, 0],
          rotate: [0, -7, 4, -5, 0],
          transition: { duration: 2.1, ease: 'easeInOut' },
        });

        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setWaving(false);
        setFace('happy');
        setLook({ x: 0, y: 0 });
        busyRef.current = false;
      }
    },
    [clearScheduled, controls, schedule]
  );

  // Distinct eating animation for each food item
  const playEatingAnimation = useCallback(
    async (food: FoodItemDef, fedFirstTimeToday: boolean, newStreak: number) => {
      if (!mountedRef.current) return;
      clearScheduled();
      runIdRef.current += 1;
      const myRun = runIdRef.current;
      busyRef.current = true;
      setWaving(false);
      controls.stop();
      controls.set({ rotate: 0, x: 0, y: 0, scale: 1 });

      setEatBurst({ id: Date.now(), food });
      setPetCaption(
        fedFirstTimeToday
          ? `FROST loved the ${food.name}! Streak: ${newStreak}d`
          : `FROST munched the ${food.name}!`
      );

      if (food.eatStyle === 'crunch') {
        // Glacier Berry: crisp ruby crunch + heart eyes bounce
        setFace('chewing');
        await controls.start({
          scaleX: [1, 1.2, 0.88, 1.18, 0.92, 1],
          scaleY: [1, 0.82, 1.16, 0.85, 1.1, 1],
          y: [0, 8, -14, 6, -10, 0],
          transition: { duration: 1.05, ease: SMOOTH_EASE },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('heartEyes');
        await controls.start({
          y: [0, -44, 0, -24, 0],
          rotate: [0, -8, 8, 0, 0],
          transition: { duration: 1.1, ease: SMOOTH_EASE },
        });
      } else if (food.eatStyle === 'crumbs') {
        // Snowflake Cookie: 3 happy chomps + crumb wiggle
        setFace('chewing');
        await controls.start({
          scaleX: [1, 1.24, 0.9, 1.22, 0.92, 1.18, 1],
          scaleY: [1, 0.78, 1.12, 0.8, 1.1, 0.85, 1],
          rotate: [0, -5, 5, -5, 5, 0, 0],
          transition: { duration: 1.3, ease: 'easeInOut' },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('yum');
        await controls.start({
          x: [0, -16, 16, -8, 8, 0],
          y: [0, -18, 0, -14, 0, 0],
          transition: { duration: 1.0, ease: 'easeInOut' },
        });
      } else if (food.eatStyle === 'slurp') {
        // Crimson Ramen: big steamy slurp + warm celebratory spin
        setFace('surprised');
        await controls.start({
          scaleX: [1, 0.84, 1.16, 0.92, 1],
          scaleY: [1, 1.2, 0.86, 1.1, 1],
          y: [0, -12, 8, -10, 0],
          transition: { duration: 0.95, ease: SMOOTH_EASE },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('joy');
        await controls.start({
          y: [0, -52, 0],
          rotate: [0, 360, 360],
          transition: { duration: 1.15, ease: SMOOTH_EASE },
        });
        controls.set({ rotate: 0 });
      } else if (food.eatStyle === 'brainfreeze') {
        // Frosty Sundae: chilly brain-freeze shiver then starry sparkle!
        setFace('chewing');
        await controls.start({
          scale: [1, 1.12, 0.94, 1],
          transition: { duration: 0.65, ease: 'easeInOut' },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('dizzy');
        await controls.start({
          x: [0, -10, 10, -9, 9, -6, 6, -3, 3, 0],
          rotate: [0, -6, 6, -6, 6, -4, 4, 0, 0, 0],
          transition: { duration: 0.95, ease: 'linear' },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('sparkle');
        await controls.start({
          y: [0, -40, 0],
          scale: [1, 1.14, 1],
          transition: { duration: 0.85, ease: SMOOTH_EASE },
        });
      } else if (food.eatStyle === 'flip') {
        // Ember Pizza: cheesy chomp + backflip + cool shades landing
        setFace('chewing');
        await controls.start({
          scaleX: [1, 1.22, 0.88, 1],
          scaleY: [1, 0.8, 1.15, 1],
          transition: { duration: 0.8, ease: SMOOTH_EASE },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('surprised');
        await controls.start({
          y: [0, 14, -106, 0],
          rotate: [0, 14, -360, -360],
          transition: { duration: 1.2, ease: SMOOTH_EASE },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        controls.set({ rotate: 0 });
        setFace('cool');
        await controls.start({
          y: [0, -14, 0],
          transition: { duration: 0.7, ease: SMOOTH_EASE },
        });
      } else {
        // Royal Crystal Cake: majestic floating levitation + heartEyes + sparkle burst
        setFace('heartEyes');
        await controls.start({
          y: [0, -68, -76, -62, 0],
          scale: [1, 1.18, 1.12, 1.16, 1],
          rotate: [0, -10, 10, -6, 0],
          transition: { duration: 1.9, ease: SMOOTH_EASE },
        });
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('sparkle');
        await controls.start({
          y: [0, -24, 0],
          transition: { duration: 0.75, ease: SMOOTH_EASE },
        });
      }

      if (!mountedRef.current || runIdRef.current !== myRun) return;
      schedule(() => {
        if (!mountedRef.current || runIdRef.current !== myRun) return;
        setFace('happy');
        setEatBurst(null);
        busyRef.current = false;
      }, 950);

      schedule(() => {
        if (!mountedRef.current) return;
        setPetCaption(null);
      }, 3600);
    },
    [clearScheduled, controls, schedule]
  );

  // Automatic funny tricks & emotes loop
  useEffect(() => {
    const initialDelay = window.setTimeout(() => {
      if (!busyRef.current && !dragStateRef.current) {
        const first = TRICK_ROTATION[trickIndexRef.current % TRICK_ROTATION.length];
        trickIndexRef.current += 1;
        void runTrick(first);
      }
    }, 1800);

    const interval = window.setInterval(() => {
      if (!busyRef.current && !dragStateRef.current) {
        const next = TRICK_ROTATION[trickIndexRef.current % TRICK_ROTATION.length];
        trickIndexRef.current += 1;
        void runTrick(next);
      }
    }, 4400);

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

  const checkPointerOverFrost = useCallback((clientX: number, clientY: number) => {
    const el = frostTargetRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const pad = 36;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  }, []);

  const isDraggingFood = dragState !== null;

  // Global pointer tracking for smooth mouse & touch drag-to-feed
  useEffect(() => {
    if (!isDraggingFood) return;

    const handleMove = (e: PointerEvent) => {
      const over = checkPointerOverFrost(e.clientX, e.clientY);
      setDragState((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY, overFrost: over } : null
      );
    };

    const handleUp = async (e: PointerEvent) => {
      const current = dragStateRef.current;
      setDragState(null);
      if (!current || !user) return;
      const droppedOnFrost = checkPointerOverFrost(e.clientX, e.clientY);
      if (!droppedOnFrost) return;

      try {
        const result = await feedFrostPet(user, current.food.id);
        void playEatingAnimation(
          current.food,
          result.fedFirstTimeToday,
          result.newStreak
        );
      } catch {
        setPetCaption('Could not feed FROST right now.');
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDraggingFood, checkPointerOverFrost, playEatingAnimation, user]);

  const handleMascotClick = () => {
    if (dragState) return;
    const next = TRICK_ROTATION[trickIndexRef.current % TRICK_ROTATION.length];
    trickIndexRef.current += 1;
    void runTrick(next, true);
  };

  const handleBuyFood = async (food: FoodItemDef) => {
    if (!user || buyingId) return;
    if (user.snowflakes < food.price) {
      setShopToast(`Need ${food.price - user.snowflakes} more snowflakes.`);
      window.setTimeout(() => setShopToast(null), 2400);
      return;
    }
    setBuyingId(food.id);
    try {
      await buyFoodItem(user, food.id, food.price);
      setShopToast(`Bought ${food.name}! Drag it to FROST to feed.`);
      window.setTimeout(() => setShopToast(null), 2500);
    } catch {
      setShopToast('Purchase failed. Please try again.');
      window.setTimeout(() => setShopToast(null), 2500);
    } finally {
      setBuyingId(null);
    }
  };

  const ownedFoods = useMemo(() => {
    if (!user) return [];
    return FOOD_CATALOG.map((item) => ({
      item,
      qty: Math.max(0, Math.floor(user.inventory[item.id] ?? 0)),
    })).filter((entry) => entry.qty > 0);
  }, [user]);

  const todayKey = getTodayDateKey();
  const fedToday = Boolean(user && user.lastFedDate === todayKey);

  const activeFace: MascotFace = dragState?.overFrost ? 'eager' : face;

  return (
    <section
      aria-label={user ? 'FROST pet habitat' : 'Frost mascot'}
      className={`relative flex w-full flex-col items-center justify-between overflow-hidden ${
        isPhone
          ? 'min-h-[calc(100dvh-7.5rem)] px-3 py-3'
          : 'min-h-[calc(100vh-5rem)] px-4 sm:px-8 py-6 sm:py-8'
      }`}
    >
      {/* Top Pet Bar — ONLY shown when logged in! Logged-out main page stays 100% text-free */}
      {user ? (
        <div
          className={`z-20 flex w-full max-w-3xl flex-wrap items-center justify-between border-b border-white/[0.08] ${
            isPhone ? 'gap-2 pb-3' : 'gap-3 pb-4'
          }`}
        >
          <div className="flex items-center gap-4">
            <h1 className="font-[var(--font-display)] text-xl sm:text-2xl font-bold tracking-wider text-white">
              FROST
            </h1>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm">
              <Flame
                className={`h-4 w-4 shrink-0 ${
                  fedToday
                    ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                    : 'text-[#8E8388]'
                }`}
                strokeWidth={2}
              />
              <span className="font-mono font-semibold tabular-nums text-white">
                {user.feedStreak}d
              </span>
              <span className="text-xs text-[#9E9397]">
                {fedToday ? '· Fed today' : '· Hungry today'}
              </span>
            </div>
          </div>

          <div className={`flex flex-wrap items-center ${isPhone ? 'gap-2' : 'gap-2.5 sm:gap-3'}`}>
            <div className="flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 py-1 pr-1 pl-2.5 sm:pl-3">
              <Snowflake className="h-4 w-4 shrink-0 text-sky-300" strokeWidth={2} />
              <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-white">
                {user.snowflakes.toLocaleString()}
              </span>
              {onOpenStore && (
                <button
                  type="button"
                  onClick={onOpenStore}
                  aria-label="Buy more snowflakes"
                  title="Buy snowflakes"
                  className="ml-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md bg-sky-400/25 text-sky-100 transition-colors hover:bg-sky-400 hover:text-[#04131E] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              )}
            </div>

            <motion.button
              type="button"
              onClick={() => setClosetOpen(true)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.4, ease: SMOOTH_EASE }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 sm:gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-3 sm:px-3.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:border-[#EF233C]/55 hover:bg-[#EF233C]/18"
            >
              <Shirt className="h-4 w-4 shrink-0 text-[#FF596E]" strokeWidth={2} />
              <span>Closet</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setShopOpen(true)}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.4, ease: SMOOTH_EASE }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 sm:gap-2 rounded-lg bg-[#EF233C] px-3 sm:px-3.5 text-xs sm:text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(239,35,60,0.75)] transition-colors hover:bg-[#FF2E47]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>Food Shop</span>
            </motion.button>
          </div>
        </div>
      ) : (
        <div aria-hidden="true" />
      )}

      {/* Center Interactive Mascot / Pet Stage */}
      <div className="relative flex flex-1 flex-col items-center justify-center py-6">
        {/* Pet Reaction Caption (Logged in only) */}
        <AnimatePresence>
          {user && (petCaption || dragState?.overFrost) && (
            <motion.div
              key={dragState?.overFrost ? 'drop-now' : petCaption}
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.4, ease: SMOOTH_EASE }}
              className="mb-4 rounded-xl border border-[#EF233C]/35 bg-[#191015]/95 px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-[0_10px_28px_-10px_rgba(239,35,60,0.55)]"
            >
              {dragState?.overFrost ? 'Release to feed FROST!' : petCaption}
            </motion.div>
          )}
        </AnimatePresence>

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

        {/* Drag-to-feed active drop halo */}
        <AnimatePresence>
          {dragState && (
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{
                scale: dragState.overFrost ? 1.18 : 1.0,
                opacity: dragState.overFrost ? 0.95 : 0.45,
              }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.35, ease: SMOOTH_EASE }}
              className={`pointer-events-none absolute h-64 w-64 rounded-full border-2 border-dashed ${
                dragState.overFrost
                  ? 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_55px_rgba(52,211,153,0.45)]'
                  : 'border-[#EF233C]/50 bg-[#EF233C]/5'
              }`}
            />
          )}
        </AnimatePresence>

        {/* Food-specific Eating Particle Burst */}
        <AnimatePresence>
          {eatBurst && (
            <div
              key={eatBurst.id}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              {/* Chilly icy flash ring for Frosty Sundae */}
              {eatBurst.food.eatStyle === 'brainfreeze' && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0.9 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ duration: 1.2, ease: SMOOTH_EASE }}
                  className="absolute h-52 w-52 rounded-full border-2 border-sky-300 bg-sky-400/15"
                />
              )}

              {/* Royal radiant halo for Royal Crystal Cake */}
              {eatBurst.food.eatStyle === 'royal' && (
                <motion.div
                  initial={{ scale: 0.4, opacity: 0.95 }}
                  animate={{ scale: 2.4, opacity: 0 }}
                  transition={{ duration: 1.5, ease: SMOOTH_EASE }}
                  className="absolute h-56 w-56 rounded-full border-2 border-amber-300 bg-amber-400/15"
                />
              )}

              {/* Radiating custom food particles */}
              {PARTICLE_VECTORS.map((vec, i) => {
                const particleColor =
                  eatBurst.food.eatStyle === 'crunch'
                    ? 'bg-[#FF4D6D]'
                    : eatBurst.food.eatStyle === 'crumbs'
                      ? 'bg-amber-300'
                      : eatBurst.food.eatStyle === 'slurp'
                        ? 'bg-rose-200'
                        : eatBurst.food.eatStyle === 'brainfreeze'
                          ? 'bg-sky-300'
                          : eatBurst.food.eatStyle === 'flip'
                            ? 'bg-yellow-300'
                            : 'bg-amber-200';
                return (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                    animate={{
                      x: vec.dx,
                      y: eatBurst.food.eatStyle === 'slurp' ? vec.dy - 45 : vec.dy,
                      scale: [0.4, 1.2, 0],
                      opacity: [1, 0.95, 0],
                      rotate: vec.rot,
                    }}
                    transition={{ duration: 1.15, ease: SMOOTH_EASE, delay: i * 0.03 }}
                    className={`absolute h-3 w-3 rounded-full ${particleColor} shadow-[0_0_12px_currentColor]`}
                  />
                );
              })}

              {/* Shrinking eaten food vanishing into FROST */}
              <motion.div
                initial={{ scale: 1.05, y: -12, opacity: 1 }}
                animate={{ scale: 0.15, y: 12, opacity: 0, rotate: 24 }}
                transition={{ duration: 0.5, ease: SMOOTH_EASE }}
              >
                <FoodIcon foodId={eatBurst.food.id} size={68} />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Outer continuous gentle float layer */}
        <motion.div
          ref={frostTargetRef}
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
            aria-label={user ? 'Play with your pet FROST' : 'Play with Frost mascot'}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.93 }}
            transition={{ duration: 0.5, ease: SMOOTH_EASE }}
            className="relative z-10 cursor-pointer rounded-full bg-transparent p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EF233C]/70"
          >
            <motion.div animate={controls} className="bg-transparent">
              <FrostLogo
                size={isPhone ? (user ? 148 : 176) : user ? 205 : 220}
                face={activeFace}
                lookX={look.x}
                lookY={look.y}
                blinking={blinking && activeFace === 'happy'}
                wavingHand={waving}
                cosmetics={user ? user.equippedCosmetics : undefined}
                glowIntensity="strong"
              />
            </motion.div>
          </motion.button>
        </motion.div>
      </div>

      {/* Bottom Draggable Food Inventory Tray — ONLY when logged in */}
      {user ? (
        <div className="z-20 w-full max-w-3xl rounded-2xl border border-white/10 bg-[#0F0B0D]/90 p-4 shadow-[0_14px_40px_-20px_rgba(239,35,60,0.45)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[#E5DDE0]">
              Food Inventory · Drag onto FROST to feed
            </span>
            {ownedFoods.length === 0 && (
              <button
                type="button"
                onClick={() => setShopOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#FF596E] hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Buy food in Shop</span>
              </button>
            )}
          </div>

          {ownedFoods.length === 0 ? (
            <p className="py-3 text-center text-xs text-[#8E8388]">
              Your inventory is empty. Open the Food Shop to buy treats with snowflakes!
            </p>
          ) : (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {ownedFoods.map(({ item, qty }) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setDragState({
                      food: item,
                      x: e.clientX,
                      y: e.clientY,
                      overFrost: checkPointerOverFrost(e.clientX, e.clientY),
                    });
                  }}
                  className="group relative flex shrink-0 touch-none select-none cursor-grab active:cursor-grabbing flex-col items-center rounded-xl border border-white/10 bg-[#171115] px-3.5 py-2.5 transition-all duration-300 hover:border-[#EF233C]/50 hover:bg-[#1E1419]"
                >
                  <span className="absolute top-1.5 right-2 font-mono text-[11px] font-bold tabular-nums text-[#FF6B7B]">
                    ×{qty}
                  </span>
                  <FoodIcon
                    foodId={item.id}
                    size={52}
                    className="transition-transform duration-300 group-hover:scale-108"
                  />
                  <span className="mt-1 text-xs font-medium text-[#EFE8EA]">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div aria-hidden="true" />
      )}

      {/* Floating Dragged Food Icon following pointer */}
      {dragState && (
        <div
          aria-hidden="true"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -50%) scale(1.18)',
          }}
          className="pointer-events-none fixed z-50 drop-shadow-[0_14px_24px_rgba(239,35,60,0.65)]"
        >
          <FoodIcon foodId={dragState.food.id} size={74} />
        </div>
      )}

      {/* Food Shop Modal */}
      <AnimatePresence>
        {user && shopOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="FROST Food Shop"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#EF233C]/30 bg-[#0D090C] shadow-[0_28px_80px_-18px_rgba(239,35,60,0.55)]"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-[#140D11] px-5 py-4">
                <div>
                  <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                    FROST Food Shop
                  </h2>
                  <p className="text-xs text-[#9E9397]">
                    Buy treats with snowflakes, then drag them from inventory onto FROST
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 py-1 pr-1 pl-2.5">
                    <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                    <span className="font-mono text-xs font-semibold tabular-nums text-white">
                      {user.snowflakes.toLocaleString()}
                    </span>
                    {onOpenStore && (
                      <button
                        type="button"
                        onClick={() => {
                          setShopOpen(false);
                          onOpenStore();
                        }}
                        aria-label="Buy more snowflakes"
                        title="Buy snowflakes"
                        className="ml-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded bg-sky-400/25 text-sky-100 transition-colors hover:bg-sky-400 hover:text-[#04131E]"
                      >
                        <Plus className="h-3 w-3" strokeWidth={2.6} />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShopOpen(false)}
                    aria-label="Close food shop"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/12 text-[#C9C0C3] hover:border-[#EF233C]/50 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {shopToast && (
                <div className="flex items-center gap-2 border-b border-emerald-400/25 bg-emerald-500/12 px-5 py-2.5 text-xs font-medium text-emerald-300">
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>{shopToast}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 overflow-y-auto p-5 sm:grid-cols-2">
                {FOOD_CATALOG.map((food) => {
                  const owned = Math.max(0, Math.floor(user.inventory[food.id] ?? 0));
                  const canAfford = user.snowflakes >= food.price;
                  const isBuying = buyingId === food.id;

                  return (
                    <div
                      key={food.id}
                      className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#140F13] p-4 transition-colors hover:border-[#EF233C]/35"
                    >
                      <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl border border-white/8 bg-[#0A070A]">
                        <FoodIcon foodId={food.id} size={62} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold text-white">
                            {food.name}
                          </h3>
                          {owned > 0 && (
                            <span className="font-mono text-[11px] tabular-nums text-[#B8AEB2]">
                              Owned: {owned}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#9B9095]">{food.tagline}</p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-sky-300">
                            <Snowflake className="h-3.5 w-3.5" />
                            <span>{food.price}</span>
                          </span>
                          <button
                            type="button"
                            disabled={!canAfford || isBuying}
                            onClick={() => void handleBuyFood(food)}
                            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-[#EF233C] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#FF2E47] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {isBuying ? 'Buying...' : 'Buy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Animated FROST Closet Modal */}
      <AnimatePresence>
        {user && closetOpen && (
          <ClosetModal
            user={user}
            isPhone={isPhone}
            onClose={() => setClosetOpen(false)}
            onOpenStore={
              onOpenStore
                ? () => {
                    setClosetOpen(false);
                    onOpenStore();
                  }
                : undefined
            }
          />
        )}
      </AnimatePresence>
    </section>
  );
}
