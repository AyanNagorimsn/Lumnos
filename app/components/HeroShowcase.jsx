"use client";
import Image from "next/image";

import showcaseCard from "@/public/images/heroShowcaseCard.svg";
import Shape from "./Shape";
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
      {/* Desktop: the designed card with its cut-out corners and text, 3D coin on top */}
      <div className="hidden lg:block relative">
        <Image className="w-full h-auto" src={showcaseCard} alt="Lumnos showcase" priority />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[82%] aspect-square">
          <Shape type="coin" />
        </div>
      </div>

      {/* Phones & tablets: a CSS card that stretches to any width */}
      <div className="lg:hidden relative flex items-center justify-center w-full aspect-[361/460] sm:aspect-[16/10] max-h-[52svh] sm:max-h-[60svh] rounded-2xl border border-[#E2E2DA]/25 bg-gradient-to-r from-[#151515] to-[#333333] overflow-hidden">
        <div className="h-[75%] max-w-[90%] aspect-square">
          <Shape type="coin" />
        </div>
      </div>
    </div>
  );
};

export default HeroShowcase;
