"use client";
import Image from "next/image";

import showcaseImage from "@/public/images/heroShowcaseImage.svg";
import showcaseImageMobile from "@/public/images/heroShowcaseMobile.svg";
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
      className="select-none pointer-events-none mx-8 rounded-3xl"
    >
      <Image className="hidden lg:block" src={showcaseImage} alt="showcase Imaage" />
      <Image className="block lg:hidden" src={showcaseImageMobile} alt="showcase Imaage" />
    </div>
  );
};

export default HeroShowcase;
