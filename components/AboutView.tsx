'use client';

import { motion } from 'motion/react';
import { Code2, SquareTerminal, Users } from 'lucide-react';

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

const CREATORS = [
  {
    id: 'seitaro',
    heading: 'About Seitaro',
    meta: 'Cargo Life · Developer Tools · Vibe Coding Club',
    icon: Code2,
    paragraphs: [
      'I’m am a developer who enjoys building technology and experimenting with AI. I started an open world 3D game with AI NPC and AI animal features using AI coding and it’s called “Cargo Life” and currently working on the game to make it better with Mark.',
      'I enjoy exploring new ideas and developing tools that make coding more accessible and fun.',
      'Together, we started Vibe Coding Club to help other students discover the fun of creating with AI!',
    ],
  },
  {
    id: 'mark',
    heading: 'About Mark',
    meta: '3D Racing · Game Development · Vibe Coding Club',
    icon: SquareTerminal,
    paragraphs: [
      'Mark is a developer who enjoys building games, exploring creative ideas, and experimenting with AI. He is working on a 3D racing game inspired by the style of Poly, focusing on creating an enjoyable gaming experience.',
      'He enjoys experimenting with game development, designing new features, and bringing creative ideas to life through coding.',
      'Together with Seitaro, he started Vibe Coding Club to help other students discover the fun of creating with AI!',
    ],
  },
] as const;

export default function AboutView() {
  return (
    <section
      aria-label="About Seitaro and Mark"
      className="mx-auto w-full max-w-5xl px-3.5 sm:px-8 py-7 sm:py-16"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: SMOOTH_EASE }}
        className="mb-7 sm:mb-10 border-b border-white/[0.08] pb-5 sm:pb-7"
      >
        <div className="flex items-center gap-2 text-xs text-[#E85D6E]">
          <Users className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          <span>About</span>
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="text-[#9E9397]">Vibe Coding Club</span>
        </div>

        <h1
          className="mt-2 font-[var(--font-display)] text-2xl sm:text-4xl font-semibold tracking-tight text-white"
          style={{ textWrap: 'balance' }}
        >
          Seitaro &amp; Mark
        </h1>
      </motion.div>

      {/* Two-Column Editorial Cards */}
      <div className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-2 items-stretch">
        {CREATORS.map((person, index) => {
          const Icon = person.icon;
          return (
            <motion.article
              key={person.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.1 + index * 0.14,
                ease: SMOOTH_EASE,
              }}
              whileHover={{ y: -3 }}
              className="flex flex-col rounded-2xl border border-[#EF233C]/22 bg-[#0F0B0D]/90 p-5 sm:p-8 shadow-[0_18px_50px_-24px_rgba(239,35,60,0.42)] transition-colors duration-500 hover:border-[#EF233C]/42"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#EF233C]/30 bg-[#EF233C]/12 text-[#FF4D60] shadow-[0_0_24px_-6px_rgba(239,35,60,0.6)]">
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </div>

                <div className="min-w-0">
                  <h2 className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-white">
                    {person.heading}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#9E9397]">{person.meta}</p>
                </div>
              </div>

              <div className="mt-6 flex-1 space-y-4 border-t border-white/[0.07] pt-6 text-[15px] leading-relaxed text-[#D8CFD2]">
                {person.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
