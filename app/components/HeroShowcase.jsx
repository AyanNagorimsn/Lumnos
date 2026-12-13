"use client";
import Image from "next/image";

import showcaseImage from "@/public/images/heroShowcaseImage.svg";
import coinImage from "@/public/images/img.svg";
import { useEffect, useState } from "react";

const HeroShowcase = () => {
  const [gap, setGap] = useState(100);

  useEffect(() => {
    resizeGap();

    window.addEventListener("resize", resizeGap);

    return () => {
      window.removeEventListener("resize", resizeGap);
    };
  }, []);

  function resizeGap() {
    let navbar = document.querySelector(".navbar");
    setGap(navbar.offsetHeight);
  }

  return (
    <div
      style={{ marginTop: `${gap}px` }}
      className="select-none pointer-events-none mx-4 sm:mx-8 rounded-3xl"
    >
      {/* Desktop: the designed card with its cut-out corners and text */}
      <Image
        className="hidden lg:block w-full h-auto"
        src={showcaseImage}
        alt="Lumnos showcase"
        priority
      />

      {/* Phones & tablets: a CSS card that stretches to any width */}
      <div className="lg:hidden relative flex items-center justify-center w-full aspect-[361/460] sm:aspect-[16/10] max-h-[52svh] sm:max-h-[60svh] rounded-2xl border border-[#E2E2DA]/25 bg-gradient-to-r from-[#151515] to-[#333333] overflow-hidden">
        <Image
          className="h-[60%] max-w-[62%] w-auto aspect-square object-contain"
          src={coinImage}
          alt="Lumnos showcase"
          priority
        />
      </div>
    </div>
  );
};

export default HeroShowcase;
