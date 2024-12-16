"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { Menu } from "lucide-react";

export default function Navbar() {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    const pages = [
        {
            name: "home",
            link: "/"
        },
        {
            name: "about",
            link: "/about",
        },
        {
            name: "work",
            link: "/work",
        },
        {
            name: "contact",
            link: "/contact",
        },
    ];

    return (
        <nav className="w-full lg:p-8 p-4 mix-blend-difference flex flex-row justify-between fixed top-0 z-10">
            <div className="hidden md:flex flex-row gap-14">
                {pages.map((v, index) => (
                    <Fragment key={index}>
                        <Link
                            href={v.link}
                            className={`uppercase font-bold transition-opacity duration-500 text-2xl ${
                                hoveredIndex !== null && hoveredIndex !== index
                                    ? "opacity-50"
                                    : "opacity-100"
                            }`}
                            onMouseEnter={() => setHoveredIndex(index)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            {v.name}
                        </Link>
                    </Fragment>
                ))}
            </div>

            <div className="md:hidden">
                <Menu
                    onClick={() => setMenuOpen(!menuOpen)}
                    className={`cursor-pointer transition-transform duration-300 ${menuOpen ? "rotate-90" : ""}`}
                />
                <div
                    className={`absolute top-16 left-0 w-full bg-black p-4 transition-all duration-300 ${
                        menuOpen
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 -translate-y-2 pointer-events-none"
                    }`}
                >
                    {pages.map((v, index) => (
                        <Link
                            key={index}
                            href={v.link}
                            className={`block uppercase font-bold py-2 text-xl text-white transition-transform duration-300 ${
                                menuOpen ? "translate-x-0" : "-translate-x-4"
                            }`}
                            style={{ transitionDelay: `${index * 100}ms` }}
                            onClick={() => setMenuOpen(false)}
                        >
                            {v.name}
                        </Link>
                    ))}
                </div>
            </div>

            <h1 className="font-coolvetica text-4xl">LUMNOS™</h1>
        </nav>
    );
}
