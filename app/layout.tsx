import type { Metadata } from 'next';
import localFont from 'next/font/local';

import './globals.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Cursor from './components/Cursor';
import StudioHost from './components/hero/StudioHost';
import { ReactLenis } from './components/react-lenis';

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

export const metadata: Metadata = {
  title: 'Lumnos',
  description: 'The ultimate web design studio.',
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`dark no-scrollbar relative ${libreItalic.variable} ${montserrat.variable} ${inter.variable} overflow-x-hidden font-sans antialiased`}
      >
        {/* smooth scrolling for every page (it drives the window's own scroll, so fixed and
            sticky things and scroll listeners all still work) */}
        <ReactLenis root />
        <Navbar />
        {children}

        <Footer />
        {/* the hero's 3D room, built once and kept across page changes */}
        <StudioHost />
        <Cursor />
      </body>
    </html>
  );
}
