import LumnosHeading from "./components/LumnosHeading";
import Navbar from "./components/Navbar";
import Slider from "./components/Slider";

export default function Home() {
  return (
    <>
      <header>
        <Navbar />

        <div className="flex items-end justify-between mx-4 mt-40 mb-8">
          <LumnosHeading />
          <p className="text-right text-2xl font-bold">
            Dream Big, We'll <br />
            <i className="text-primary font-thin text-3xl font-serif">Design It.</i>
          </p>
        </div>

        <Slider />
      </header>

      <div className="h-screen"></div>
    </>
  );
}
