"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import cardFrame from "@/public/images/heroCardFrame.svg";

// The 3D studio loads in the browser only, after first paint
const HeroStudio = dynamic(() => import("./hero/HeroStudio"), { ssr: false });

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

const HeroShowcase = () => {
  const [gap, setGap] = useState(100);
  const isDesktop = useIsDesktop();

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
      {/* Desktop: the room seen through the notched card; border + text drawn on top */}
      <div className="hidden lg:block relative w-full aspect-[1845/476]">
        <div className="hero-window-mask absolute inset-0 bg-[#0b0a09]">
          {isDesktop && <HeroStudio frame="card" />}
        </div>
        <Image className="absolute inset-0 w-full h-full" src={cardFrame} alt="" priority />
      </div>

      {/* Phones & tablets: the room in a rounded card */}
      <div className="lg:hidden relative w-full aspect-[361/460] sm:aspect-[16/10] max-h-[52svh] sm:max-h-[60svh] rounded-2xl bg-[#0b0a09] overflow-hidden">
        {isDesktop === false && <HeroStudio frame="rounded" />}
      </div>
    </div>
  );
};

export default HeroShowcase;
