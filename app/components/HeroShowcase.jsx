"use client";
import { useEffect, useState } from "react";


// The 3D studio itself lives in the root layout (StudioHost) so it's built once per visit;
// here we only mark where it appears.
import { StudioSlot } from "./hero/StudioHost";
import Shutters from "./hero/Shutters";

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
      <div className="hidden lg:block relative w-full aspect-[1845/476] [container-type:inline-size]">
        <div className="hero-window-mask absolute inset-0 bg-[#0b0a09]">
          {isDesktop && <StudioSlot frame="card" className="absolute inset-0" />}
        </div>
        {/* the loading screen: shutters over the window until the room is ready (its own
            window-shaped layer, above the room and below the card frame) */}
        <div className="hero-window-mask absolute inset-0 z-[1]">
          <Shutters />
        </div>
        {/* The card's two lines, in the notches the window leaves (the card is 1845 × 476 units, see
            heroCardMask.svg: bottom-left notch 0–202 × 399–476, bottom-right 1276–1845 × 336–476).
            Each is centred top to bottom in its notch with the same 26-unit margin on both sides,
            and sized to the card (cqw) so it keeps its place at any width. Above the studio, which
            is laid over this card from the layout. */}
        <div className="absolute inset-0 z-[2] text-[#F3F1EA]">
          <div className="absolute left-0 w-[10.95%] top-[83.85%] bottom-0 flex items-center px-[1.41cqw]">
            <p className="type-label leading-none whitespace-nowrap text-[1.22cqw]">LET’S WORK</p>
          </div>
          <div className="absolute left-[69.16%] right-0 top-[70.67%] bottom-0 flex items-center px-[1.41cqw]">
            <p className="type-body text-[#F3F1EA]/85 text-[1.06cqw] leading-[1.55]">
              At Lumnos, we craft creative, modern, and impactful design solutions that elevate your
              brand and transform your vision into reality.
            </p>
          </div>
        </div>
      </div>

      {/* Phones & tablets: the room in a rounded card */}
      <div className="lg:hidden relative w-full aspect-[361/460] sm:aspect-[16/10] max-h-[52svh] sm:max-h-[60svh] rounded-2xl bg-[#0b0a09] overflow-hidden">
        {isDesktop === false && <StudioSlot frame="rounded" className="absolute inset-0" />}
        <Shutters />
      </div>
    </div>
  );
};

export default HeroShowcase;
