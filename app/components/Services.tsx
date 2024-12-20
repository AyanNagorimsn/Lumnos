import Shard from '../../public/images/shard.webp';
import Image from 'next/image';

export default function ServicesSection() {
  return (
    <section className="px-4 py-8 md:py-12 lg:py-16 w-full mt-10 md:mt-16 lg:mt-20">
      <h2 className="text-primary text-4xl md:text-5xl lg:text-6xl xl:text-8xl font-bold font-coolvetica tracking-widest">
        CRAFTING BOLD DIGITAL <br /> EXPERIENCES
      </h2>

      <p className="text-[#E2E2DA] text-lg md:text-xl lg:text-2xl xl:text-3xl text-right mt-10 md:mt-14 max-w-full md:max-w-[70%] ml-auto font-semibold">
        From concept to creation, we deliver
        <br />
        innovative design solutions tailored to elevate
        <br />
        your brand and engage your audience.
      </p>

      <div className="mt-16 md:mt-20">
        <div className="grid grid-cols-1 md:grid-cols-[80px,1fr] lg:grid-cols-[120px,1fr] xl:gap-[170px] lg:gap-[120px] gap-4">
          <div className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl italic text-primary font-serif opacity-75">
            01
          </div>
          <div>
            <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl xl:whitespace-nowrap font-semibold mb-4 md:mb-6 lg:mb-8 text-[#E2E2DA]">
              Web Design & Development
            </h3>
            <p className="font-medium max-w-[70%] text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 lg:mb-8 text-[#E2E2DABF]">
              We specialize in designing and building responsive, user-focused websites that reflect
              your brand and captivate your audience.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[80px,1fr] lg:grid-cols-[120px,1fr] xl:gap-[170px] lg:gap-[120px] gap-4 mt-10">
          <div className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl italic text-primary font-serif opacity-75">
            02
          </div>
          <div>
            <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl xl:whitespace-nowrap font-semibold mb-4 md:mb-6 lg:mb-8 text-[#E2E2DA]">
              Branding & Identity
            </h3>
            <p className="font-medium max-w-[70%] text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 lg:mb-8 text-[#E2E2DABF]">
              We help businesses craft a bold and cohesive identity that tells their story and
              leaves a lasting impression.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[80px,1fr] lg:grid-cols-[120px,1fr] xl:gap-[170px] lg:gap-[120px] gap-4 mt-10">
          <div className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl pr-4 italic text-primary font-serif opacity-75">
            03
          </div>
          <div className="flex flex-col lg:flex-row items-start lg:gap-4">
            <div>
              <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl xl:whitespace-nowrap font-semibold mb-4 md:mb-6 lg:mb-8 text-[#E2E2DA]">
                UX/UI Design
              </h3>
              <p className="font-medium max-w-[70%] lg:max-w-[90%] text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 lg:mb-8 text-[#E2E2DABF]">
                We design intuitive interfaces and user experiences that keep your audience coming
                back for more.
              </p>
            </div>
            <Image
              src={Shard}
              alt="Shard"
              className="w-full lg:w-auto mb-4 lg:mb-0 self-center lg:self-start hidden lg:block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
