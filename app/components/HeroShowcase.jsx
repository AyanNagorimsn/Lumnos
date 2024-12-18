"use client";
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
    <div style={{ marginTop: `${gap}px` }} className="bg-white/5 flex-grow mx-8 rounded-3xl"></div>
  );
};

export default HeroShowcase;
