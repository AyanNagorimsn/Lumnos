import Navbar from "./components/Navbar";

export default function Home() {
  return (
    <>
      <header>
        <Navbar />

        <div className="flex items-end justify-between mx-8 mt-40 mb-8 text-primary">
          <h1 className="text-[200px] leading-[0] relative">
            LUMNOS<span className="text-3xl inline-block -translate-y-[110px]">TM</span>
          </h1>
          <p className="text-right text-xl">
            Dream Big, We'll <br /> <i className="text-primary">Design It.</i>
          </p>
        </div>
      </header>
    </>
  );
}
