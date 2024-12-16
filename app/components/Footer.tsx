"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function Footer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  // Use state for container height
  const [hoveredIndex, setHoveredIndex] = useState<null | number>(null);
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    resizeText();

    window.addEventListener("resize", resizeText);

    return () => {
      window.removeEventListener("resize", resizeText);
    };
  }, []);

  const resizeText = () => {
    const container = containerRef.current;
    const text = textRef.current;

    if (!container || !text) {
      return;
    }

    const containerWidth = container.offsetWidth;
    let min = 1;
    let max = 2500;

    while (min <= max) {
      const mid = Math.floor((min + max) / 2);
      text.style.fontSize = mid + "px";

      if (text.offsetWidth <= containerWidth) {
        min = mid + 1;
      } else {
        max = mid - 1;
      }
    }

    text.style.fontSize = max + "px";

    // Update state with the new container height
    setContainerHeight(text.offsetHeight);
  };

  const pages = [
    { name: "Home", link: "/home" },
    { name: "about", link: "/about" },
    { name: "work", link: "/work" },
    { name: "contact", link: "/contact" },
  ];

  return (
    <footer className="w-full -mt-12 text-black tracking-widest p-8 pt-24 bg-footerBg pb-0">
      <div className="w-full flex flex-col lg:flex-row justify-between">
        <h1 className="font-coolvetica text-4xl lg:text-6xl">
          LET’S ILLUMINATE <i className="pr-2 inline-block scale-y-[0.9] origin-bottom">YOUR</i>{" "}
          IDEAS
        </h1>

        <div className="flex flex-col gap-1 mt-2">
          <h1 className="font-medium tracking-widest mb-3 text-xl font-coolvetica">CONTACTS</h1>
          <a href="mailto:someone@gmail.com" className="uppercase text-lg font-semibold opacity-75">
            someone@gmail.com
          </a>
          <p className="text-lg font-semibold opacity-75">+87 98 1123 497</p>
        </div>
        <div className="flex flex-col gap-1 mt-2">
          <h1 className="font-medium tracking-widest mb-3 text-xl font-coolvetica pr-7">SOCIALS</h1>
          <a href="#" className="uppercase text-lg font-semibold opacity-75">
            BEHANCE
          </a>
          <a href="#" className="uppercase text-lg font-semibold opacity-75">
            DISCORD
          </a>
          <a href="#" className="uppercase text-lg font-semibold opacity-75">
            X
          </a>
        </div>
      </div>

      <div className="mt-5 lg:mt-24  flex flex-col lg:flex-row justify-between gap-2">
        <div className="space-x-10 z-30">
          {pages.map((v, index) => (
            <Link
              key={index}
              href={v.link}
              className={`uppercase font-bold transition-opacity duration-500 text-xl ${
                hoveredIndex !== null && hoveredIndex !== index ? "opacity-50" : "opacity-100"
              }`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {v.name}
            </Link>
          ))}
        </div>
        <h1 className="font-medium opacity-75 font-coolvetica text-3xl tracking-wider">LUMNOS™</h1>
      </div>

      <div>
        <div
          style={{ height: `${containerHeight}px` }}
          className="-mt-12 w-full relative overflow-x-hidden no-scrollbar"
          ref={containerRef}
        >
          <span
            className="absolute tracking-wide select-none z-20 pointer-events-auto leading-none top-0 left-0 font-coolvetica  whitespace-nowrap text-center font-bold uppercase"
            ref={textRef}
          >
            LET’S TALK
          </span>
        </div>

        <div className="flex justify-between opacity-75 text-xl font-coolvetica border-t border-black/15 py-4">
          <button onClick={() => {}}>PRIVACY POLICY</button>
          <span>COPYRIGHT &copy; ACO 2024</span>
          <div className="flex gap-1">
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              BACK TO TOP
            </button>
            <svg
              data-name="1-Arrow Up"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              className="w-6 h-4 self-center"
            >
              <path
                strokeWidth={1}
                stroke="black"
                d="m26.71 10.29-10-10a1 1 0 0 0-1.41 0l-10 10 1.41 1.41L15 3.41V32h2V3.41l8.29 8.29z"
              />
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}
