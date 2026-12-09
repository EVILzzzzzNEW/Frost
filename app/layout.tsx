import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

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
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${outfit.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#060507] text-[#F5F2F3] antialiased selection:bg-[#EF233C]/30 selection:text-white overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
