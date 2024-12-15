import Image from "next/image";
import LumnosHeading from "./components/LumnosHeading";
import Navbar from "./components/Navbar";
import TextReveal from "./components/TextReveal";
import Slider from "./components/Slider";

export default function Home() {
  return (
    <>
      <header className="h-screen ">
        <Navbar />

        <div className="flex items-end justify-between mx-4 mt-40 mb-8">
          <LumnosHeading />
          <p className="text-right text-2xl font-bold">
            Dream Big, We'll <br />
            <i className="text-primary font-thin text-3xl">Design It.</i>
          </p>
        </div>
      </header>

      <div className="h-screen">
        <TextReveal
          message={
            "‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ ‎ At Lumnos, design isn’t just about looks—it’s about creating experiences that resonate and results that matter. Let’s illuminate your brand’s potential together."
          }
        />
      </div>
    </>
  );
}
