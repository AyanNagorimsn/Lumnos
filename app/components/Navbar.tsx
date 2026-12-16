'use client';

import Link from 'next/link';
import { Fragment, useState, useEffect, useRef } from 'react';
import { FaBehance, FaDiscord } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';

export default function Navbar() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hideNavbar, setHideNavbar] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  // Publish the navbar's height as --nav-h so pinned content can sit just below it
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () =>
      document.documentElement.style.setProperty('--nav-h', `${nav.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const footer = document.querySelector('footer');

    if (!footer) return; // Safeguard if footer is not present

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHideNavbar(entry.isIntersecting);
      },
      {
        threshold: 0.5 // Trigger when 50% of the footer is visible
      }
    );

    observer.observe(footer);

    return () => observer.disconnect(); // Cleanup observer on unmount
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const pages = [
    { name: 'home', link: '/' },
    // no About or Contact pages yet: About goes to the studio blurb on the home page, Contact to
    // the footer with the email and phone
    { name: 'about', link: '/#about' },
    { name: 'work', link: '/work' },
    { name: 'contact', link: '#contact' }
  ];

  return (
    <>
      {/* Navbar */}
      <nav
        ref={navRef}
        className={`w-full navbar items-center py-3 lg:py-6 px-4 sm:px-8 mix-blend-difference flex flex-row justify-between fixed top-0 z-50 transition-transform duration-500 ${
          hideNavbar ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        {/* Desktop Navigation */}
        <div className="hidden md:flex flex-row gap-12">
          {pages.map((v, index) => (
            <Fragment key={index}>
              <Link
                href={v.link}
                className={`uppercase font-semibold transition-opacity duration-500 lg:text-lg 2xl:text-xl 3xl:text-2xl ${
                  hoveredIndex !== null && hoveredIndex !== index ? 'opacity-50' : 'opacity-100'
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
          <h2
            onClick={() => setMenuOpen(!menuOpen)}
            className="cursor-pointer text-xl transition-transform duration-300"
          >
            {menuOpen ? 'CLOSE' : 'MENU'}
          </h2>
        </div>

        {/* Logo */}
        <h1 className="font-display text-2xl lg:text-3xl 2xl:text-4xl 3xl:text-5xl">
          LUMNOS<span className="tm">TM</span>
        </h1>
      </nav>

      {/* Full-Screen Mobile Menu */}
      <div
        className={`fixed top-0 left-0 w-full h-full bg-black p-8 transition-all duration-300 z-40 ${
          menuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex flex-col h-full justify-between">
          <div className="flex flex-col gap-8 justify-center flex-grow">
            {pages.map((v, index) => (
              <Link
                key={index}
                href={v.link}
                className={`block uppercase font-display font-normal text-7xl text-[#F3F1EA] transition-opacity duration-300 ${
                  hoveredIndex !== null && hoveredIndex !== index ? 'opacity-50' : 'opacity-100'
                }`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setMenuOpen(false)}
              >
                {v.name}
              </Link>
            ))}
          </div>
          <div className="flex justify-start gap-3">
            <a href="#" className="bg-[#E5B026] bg-opacity-25 rounded-full p-4">
              <FaBehance className="text-[#E5B026] opacity-100 w-6 h-6" />
            </a>
            <a href="#" className="bg-[#E5B026] bg-opacity-25 rounded-full p-4">
              <FaDiscord className="text-[#E5B026] opacity-100 w-6 h-6" />
            </a>
            <a href="#" className="bg-[#E5B026] bg-opacity-25 rounded-full p-4">
              <FaXTwitter className="text-[#E5B026] opacity-100 w-6 h-6" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
