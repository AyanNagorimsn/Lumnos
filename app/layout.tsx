import type { Metadata } from "next";
import { Inter, Libre_Baskerville } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import localFont from 'next/font/local'
import Footer from "./components/Footer";
const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});
const libreBaskerville = Libre_Baskerville({
    subsets: ["latin", "latin-ext"],
    weight: ["400", "700"],

    variable: "--font-baskerville",
});

const coolvetica = localFont({
    src: './fonts/coolvetica.ttf',
    variable: '--font-coolvetica',
})


const libreItalic = localFont({
    src: './fonts/librebaskervilleitalic.ttf',
    variable: '--font-libre-italic'
})

export const metadata: Metadata = {
    title: "Lumnos",
    description: "The ultimate web design studio.",
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
        <body
            className={`dark relative ${libreItalic.variable} ${coolvetica.variable} overflow-x-hidden  ${inter.variable} ${libreBaskerville.variable} font-sans antialiased`}
        >
        <Navbar />
        {children}

        <Footer />
        </body>
        </html>
    );
}
