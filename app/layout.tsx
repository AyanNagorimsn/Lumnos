import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Inter } from 'next/font/google';

import './globals.css';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter'
});

const coolvetica = localFont({
  src: './fonts/coolvetica.ttf',
  variable: '--font-coolvetica'
});

const libreItalic = localFont({
  src: './fonts/librebaskervilleitalic.ttf',
  variable: '--font-serif'
});

const montserrat = localFont({
  src: './fonts/montserrat.ttf',
  variable: '--font-montserrat'
});

export const metadata: Metadata = {
  title: 'Lumnos',
  description: 'The ultimate web design studio.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`dark no-scrollbar relative ${libreItalic.variable} ${coolvetica.variable} ${inter.variable} ${montserrat.variable} overflow-x-hidden font-sans antialiased`}
      >
        <Navbar />
        {children}

        <Footer />
      </body>
    </html>
  );
}
