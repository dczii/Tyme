import type { Metadata, Viewport } from 'next';
import { Geist, Inter, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { TymeProvider } from './providers';
import { THEME_BOOT_SCRIPT, THEME_COLORS } from '@/lib/theme';
import { SITE_URL, structuredData } from '@/lib/seo';
import './globals.css';

// Self-hosted via next/font (no render-blocking Google Fonts <link>/@import).
// Geist drives display/headings; Inter the body; JetBrains Mono numerals + labels.
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Keyword-first + benefit + brand, ≤60 chars (Google truncates ~60). Description
  // is ≤155 chars and closes on a call to action (#30). The fuller phrasing lives in
  // the OG/Twitter cards and JSON-LD below, so search snippets stay tight.
  title: 'Time Tracking & Time Logs — Free | Tyme',
  description:
    'Track your time on a visual weekly calendar, filter reports by project and tag, and export a clean PDF or CSV time log. Free for anyone who tracks time — start now.',
  applicationName: 'Tyme',
  authors: [{ name: 'Tyme' }],
  keywords: [
    'time tracking',
    'time tracking app',
    'time tracker',
    'time log',
    'time log app',
    'timesheet app',
    'work hours tracker',
    'daily time log',
    'billable hours',
    'weekly time log',
    'PDF time reports',
    'Clockify alternative',
  ],
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type: 'website',
    siteName: 'Tyme',
    title: 'Tyme - Time Tracking App & Time Log Generator',
    description:
      'Track your time on a visual weekly calendar, filter reports by project, tag and date, and export a branded PDF or CSV time log. Free time tracking for anyone who tracks their time.',
    url: '/',
    locale: 'en_US',
    images: [{ url: '/og-image.png', alt: 'Tyme time tracking app logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tyme - Time Tracking App & Time Log Generator',
    description:
      'Free time tracking for anyone who tracks their time. Visual weekly calendar, filterable reports, and branded PDF & CSV time logs.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [{ url: '/favicon.svg?v=1', type: 'image/svg+xml' }],
    shortcut: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: THEME_COLORS.dark,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Must run before first paint, or a light-theme user sees a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="bg-canvas text-slate-200 font-sans antialiased">
        <TymeProvider>{children}</TymeProvider>
        <Analytics />
        {structuredData.map((schema, index) => (
          <script
            key={index}
            type="application/ld+json"
            // Escape "<" so no value in the schema can ever close the script
            // tag and inject markup (standard JSON-LD hardening).
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
          />
        ))}
      </body>
    </html>
  );
}
