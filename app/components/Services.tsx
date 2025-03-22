import Shard from '../../public/images/shard.webp';
import Image from 'next/image';

export default function ServicesSection() {
  const services = [
    {
      id: "01",
      title: "Web Design & Development",
      description:
        "We specialize in designing and building responsive, user-focused websites that reflect your brand and captivate your audience.",
    },
    {
      id: "02",
      title: "Branding & Identity",
      description:
        "We help businesses craft a bold and cohesive identity that tells their story and leaves a lasting impression.",
    },
    {
      id: "03",
      title: "UX/UI Design",
      description:
        "We design intuitive interfaces and user experiences that keep your audience coming back for more.",
    },
  ];
  
  


  return (
    <section className="px-4 xs:px-8 py-8 md:py-12 lg:py-16 w-full mt-10 md:mt-16 lg:mt-20">
      <h2 className="hidden lg:block text-primary text-4xl md:text-5xl lg:text-6xl xl:text-8xl font-bold font-coolvetica tracking-widest">
        CRAFTING BOLD DIGITAL <br /> <span className='mt-8 inline-block'>EXPERIENCES</span>
      </h2>
      {/* Mobile heading */}
      <h2 className="block lg:hidden text-primary text-4xl md:text-5xl lg:text-6xl xl:text-8xl font-bold font-coolvetica tracking-widest">
        CRAFTING BOLD DIGITAL EXPERIENCES
      </h2>

      <p className="text-[#E2E2DA] text-xl md:text-2xl lg:text-3xl xl:text-4xl text-right my-24 md:my-40 sm:max-w-[70%] lg:max-w-[55%] ml-auto font-semibold">
        From concept to creation, we deliver
        innovative design solutions tailored to elevate
        your brand and engage your audience.
      </p>

      <section className='flex items-end'>
        <div className='w-full lg:w-3/4'>
          {services.map((service, index) => (
            <div
              key={service.id}
              className={`flex gap-4 sm:gap-20 lg:gap-40 ${
                index !== 0 ? "mt-20" : ""
              }`}
            >
              <div className="max-w-12 text-3xl md:text-4xl lg:text-5xl xl:text-6xl italic text-primary font-serif">
                {service.id}
              </div>
              <div>
                <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl xl:whitespace-nowrap font-medium mb-4 md:mb-6 lg:mb-8 text-[#E2E2DA]">
                  {service.title}
                </h3>
                <p className="font-medium max-w-full lg:max-w-[82%] text-lg md:text-xl lg:text-2xl xl:text-3xl mb-4 md:mb-6 lg:mb-8 text-[#E2E2DABB]">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <Image
          src={Shard}
          alt={'Shard 3d image'}
          className="w-1/5 self-center lg:self-end hidden lg:block"
        />
      </section>
    </section>
  );
}
