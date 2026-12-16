import { ReactLenis } from "./components/react-lenis";

import HeroShowcase from "./components/HeroShowcase";
import GlowTitle from "./components/GlowTitle";
import RiseLines, { Rise } from "./components/RiseLines";
import TextReveal from "./components/TextReveal";
import Services from "./components/Services";
import RecentWorks from "./components/RecentWorks";
import Closing from "./components/Closing";

export default function Home() {
  return (
    <ReactLenis root>
      <header className="min-h-[100svh] flex flex-col">
        <HeroShowcase />

        <div className="flex flex-grow px-4 sm:px-8 lg:flex-row flex-col w-full lg:justify-between lg:items-end items-start">
          <Rise duration={1500}>
            <GlowTitle className="relative leading-none select-none font-display tracking-tight lg:mt-0 mt-4 text-[18vw] lg:text-[13.5vw] 2xl:text-[15vw]">
              LUMNOS
              <span className="tm">TM</span>
            </GlowTitle>
          </Rise>

          <RiseLines
            delay={350}
            className="lg:mb-[1.5%] text-end xl:text-4xl whitespace-nowrap lg:text-3xl text-2xl sm:text-3xl lg:w-[unset] w-full font-display font-medium flex flex-col gap-1 lg:gap-3"
            lines={["Dream Big. We'll", <i key="d" className="text-primary font-thin tracking-tight">Design it.</i>]}
          />

          <p className="lg:hidden flex items-center py-6 text-base sm:text-lg md:text-xl text-white font-semibold flex-grow max-w-2xl">
            At Lumnos, we craft creative, modern, and impactful design solutions that elevate your
            brand and transform your vision into reality.
          </p>
        </div>
      </header>

      <TextReveal
        message={
          "                                          design isn’t just about looks—it’s about creating experiences that resonate and results that matter. Let’s illuminate your brand’s potential together."
        }
      />

      <Services />
      <RecentWorks />
      <Closing />
    </ReactLenis>
  );
}
