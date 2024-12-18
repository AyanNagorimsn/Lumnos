import { ReactLenis } from "./components/react-lenis";

import HeroShowcase from "./components/HeroShowcase";
import TextReveal from "./components/TextReveal";
import Services from "./components/Services";
import RecentWorks from "./components/RecentWorks";
import Closing from "./components/Closing";

export default function Home() {
  return (
    <ReactLenis root>
      <header className="h-screen flex flex-col">
        <HeroShowcase />

        <div className="flex px-8 lg:flex-row flex-col w-full justify-between lg:items-end items-start">
          <h1 className="relative leading-none select-none font-coolvetica text-[18vw]">
            LUMNOS
            <span className="absolute left-[98%] top-[20%] font-sans text-[3vw] font-bold">TM</span>
          </h1>

          <h2 className="mb-[1.5%] text-end xl:text-3xl whitespace-nowrap lg:text-2xl text-base font-coolvetica flex flex-col gap-3">
            <span>
              Dream Big. We'll <br />{" "}
            </span>
            <i className="text-primary font-thin tracking-tight">Design it.</i>
          </h2>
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
