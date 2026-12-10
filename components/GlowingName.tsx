'use client';

import type { ReactNode } from 'react';
import {
  ACCOUNT_BANNERS,
  NAME_COLORS,
  type BannerId,
  type NameColorId,
} from '@/lib/frost-catalog';

interface GlowingNameProps {
  name: string;
  colorId?: NameColorId;
  className?: string;
}

export function GlowingName({
  name,
  colorId = 'normal',
  className = '',
}: GlowingNameProps) {
  const def = NAME_COLORS.find((c) => c.id === colorId) ?? NAME_COLORS[0];
  return <span className={`${def.className} ${className}`}>{name}</span>;
}

interface AccountBannerBgProps {
  bannerId?: BannerId;
  className?: string;
  children?: ReactNode;
}

export function AccountBannerBg({
  bannerId = 'none',
  className = '',
  children,
}: AccountBannerBgProps) {
  const def = ACCOUNT_BANNERS.find((b) => b.id === bannerId) ?? ACCOUNT_BANNERS[0];
  return (
    <div className={`relative overflow-hidden ${def.className} ${className}`}>
      {bannerId !== 'none' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.14),transparent_55%)]"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
