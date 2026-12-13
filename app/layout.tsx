import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Inter, Montserrat } from 'next/font/google';

import './globals.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter'
});

// Display typeface for titles
const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-display'
});

const libreItalic = localFont({
  src: './fonts/librebaskervilleitalic.ttf',
  variable: '--font-serif'
});

export const metadata: Metadata = {
  title: 'Lumnos',
  description: 'The ultimate web design studio.',
  icons: {
    icon: '/favicon.ico',
  },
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
        <Navbar />
        {children}

        <Footer />
      </body>
    </html>
  );
}
