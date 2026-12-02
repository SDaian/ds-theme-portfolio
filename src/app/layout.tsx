import type { Metadata } from 'next';

import { SpeedInsights } from '@vercel/speed-insights/next';
import { ThemeProvider } from 'next-themes';
import { Geist } from 'next/font/google';

import './globals.css';

import { AnalyticsWrapper } from '@/components/Analytics';
import Footer from '@/components/Footer';
import { MotionProvider } from '@/components/MotionProvider';
import Navbar from '@/components/Navbar';
import { SITE_NAME, SITE_URL } from '@/lib/site-metadata';

// The only metadataBase in the app. Routes set their own canonical via
// pageMetadata(); putting the base here keeps every URL on one convention.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: 'Personal portfolio and blog of Daian Scuarissi, a passionate software engineer.',
};

// No weight list: Geist loads as one variable font, so every weight the site
// uses (400 to 800, including medium and semibold) renders as designed.
const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning lang='en'>
      <body className={`${geist.variable} antialiased transition-colors duration-300`}>
        {/* First focusable element on every page, off-screen until focused. */}
        <a
          className='sr-only z-50 rounded-md bg-brand px-4 py-2 font-semibold text-brand-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4'
          href='#main-content'
        >
          Skip to content
        </a>
        <ThemeProvider
          disableTransitionOnChange
          enableSystem
          attribute='class'
          defaultTheme='light'
        >
          <MotionProvider>
            <Navbar />
            <main id='main-content'>{children}</main>
            <AnalyticsWrapper />
            <Footer />
          </MotionProvider>
        </ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
