'use client';

import { useSyncExternalStore } from 'react';

export type DeviceCategory = 'phone' | 'tablet' | 'desktop';

function detectDeviceCategory(): DeviceCategory {
  if (typeof window === 'undefined') return 'desktop';

  const width = window.innerWidth;
  const height = window.innerHeight;
  const minDim = Math.min(width, height);
  const ua = navigator.userAgent || '';

  // Detect iPad explicitly (including iPadOS 13+ Safari which reports Macintosh + touch)
  const isIPad =
    /iPad/i.test(ua) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);

  if (isIPad) {
    return 'tablet';
  }

  // Detect phones by narrow viewport width or mobile phone UA (excluding tablets)
  const isPhoneUA =
    /iPhone|iPod|Windows Phone/i.test(ua) ||
    (/Android/i.test(ua) && /Mobile/i.test(ua));

  if (width < 640 || (isPhoneUA && minDim < 600)) {
    return 'phone';
  }

  if (width < 1024) {
    return 'tablet';
  }

  return 'desktop';
}

function subscribeToViewport(callback: () => void): () => void {
  window.addEventListener('resize', callback);
  window.addEventListener('orientationchange', callback);
  return () => {
    window.removeEventListener('resize', callback);
    window.removeEventListener('orientationchange', callback);
  };
}

function getServerDeviceSnapshot(): DeviceCategory {
  return 'desktop';
}

export function useDeviceType(): DeviceCategory {
  return useSyncExternalStore(
    subscribeToViewport,
    detectDeviceCategory,
    getServerDeviceSnapshot
  );
}
