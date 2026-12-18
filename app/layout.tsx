import type { Metadata } from 'next';
import localFont from 'next/font/local';

import './globals.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Cursor from './components/Cursor';
import StudioHost from './components/hero/StudioHost';
import { ReactLenis } from './components/react-lenis';
import ScrollReset from './components/ScrollReset';
import PageTransition from './components/PageTransition';

// Fonts are files in the project (variable fonts, latin), not fetched from Google Fonts at build
// time: that download failed on GitHub's build machine and broke the deploy.
const inter = localFont({
  src: './fonts/inter-latin.woff2',
  weight: '100 900',
  variable: '--font-inter'
});

// Display typeface for titles (Medium 500 to Black 900)
const montserrat = localFont({
  src: './fonts/montserrat-latin.woff2',
  weight: '500 900',
  variable: '--font-display'
});

const libreItalic = localFont({
  src: './fonts/librebaskervilleitalic.ttf',
  variable: '--font-serif'
});

const description =
  'Lumnos is a design studio for bold brands: UI/UX, branding, 3D and web development, crafted in black and gold.';

export const metadata: Metadata = {
  // where the site lives, so link previews get a full address for the image
  metadataBase: new URL('https://epiclegionstudio.github.io'),
  title: 'Lumnos · Design Studio',
  description,
  openGraph: { title: 'Lumnos · Design Studio', description, type: 'website', siteName: 'Lumnos' },
  twitter: { card: 'summary_large_image', title: 'Lumnos · Design Studio', description },
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // browser extensions (Grammarly and the like) add attributes to <html> and <body> before React
    // loads; suppressHydrationWarning ignores those, and only those, one level deep
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`dark no-scrollbar relative ${libreItalic.variable} ${montserrat.variable} ${inter.variable} overflow-x-hidden font-sans antialiased`}
      >
        {/* smooth scrolling for every page (it drives the window's own scroll, so fixed and
            sticky things and scroll listeners all still work) */}
        <ReactLenis root />
        <ScrollReset />
        <PageTransition />
        <Navbar />
        {/* the page, and the hero's 3D room laid over it, in one layer the page change can move
            (the footer stays out: its reveal pins it to the screen, which a moving layer breaks) */}
        <div id="page">
          {children}
          {/* the hero's 3D room, built once and kept across page changes */}
          <StudioHost />
        </div>

        <Footer />
        <Cursor />
      </body>
    </html>
  );
}
