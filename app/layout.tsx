import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#060507',
};

export const metadata: Metadata = {
  title: 'Frost',
  description: 'Frost — Dark red-glow web studio with interactive mascot and HTML hosting.',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: '/icon.svg',
  },
  openGraph: {
    title: 'Frost',
    description: 'Frost — Dark red-glow web studio with interactive mascot and HTML hosting.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Frost',
    description: 'Frost — Dark red-glow web studio with interactive mascot and HTML hosting.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Outfit:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-dvh bg-[#060507] text-[#F5F2F3] antialiased selection:bg-[#EF233C]/30 selection:text-white overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
