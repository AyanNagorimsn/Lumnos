"use client";

import Link from "next/link";
import { Fragment, useState, useEffect } from "react";
import { Menu } from "lucide-react";
import { useInView } from "framer-motion";

export default function Navbar() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hideNavbar, setHideNavbar] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");

    if (!footer) return; // Safeguard if footer is not present

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHideNavbar(entry.isIntersecting);
      },
      {
        threshold: 0.5, // Trigger when 50% of the footer is visible
      }
    );

    observer.observe(footer);

    return () => observer.disconnect(); // Cleanup observer on unmount
  }, []);

  const pages = [
    { name: "home", link: "/" },
    { name: "about", link: "/about" },
    { name: "work", link: "/work" },
    { name: "contact", link: "/contact" },
  ];

  return (
    <>
      {/* Navbar */}
      <nav
        className={`w-full navbar items-center lg:py-6 px-8 mix-blend-difference flex flex-row justify-between fixed top-0 z-50 transition-transform duration-500 ${
          hideNavbar ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        {/* Desktop Navigation */}
        <div className="hidden md:flex flex-row gap-14">
          {pages.map((v, index) => (
            <Fragment key={index}>
              <Link
                href={v.link}
                className={`uppercase font-semibold transition-opacity duration-500 lg:text-lg 2xl:text-xl 3xl:text-2xl ${
                  hoveredIndex !== null && hoveredIndex !== index ? "opacity-50" : "opacity-100"
                }`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {v.name}
              </Link>
            </Fragment>
          ))}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Menu
            onClick={() => setMenuOpen(!menuOpen)}
            className={`cursor-pointer transition-transform duration-300 ${
              menuOpen ? "rotate-90" : ""
            }`}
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

        {/* Logo */}
        <h1 className="font-coolvetica lg:text-3xl 2xl:4xl 3xl:text-5xl">LUMNOS™</h1>
      </nav>
    </>
  );
}
