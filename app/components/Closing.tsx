'use client';

import Marble from '../../public/images/marble.webp';
import Image from 'next/image';

import { FaArrowRight  } from "react-icons/fa";


const Closing = () => {
  return (
    <section className="px-4 xs:px-8 z-20 relative bg-black w-full mt-16 md:mt-24 lg:mt-32 rounded-b-3xl lg:rounded-b-[40px]">
      <div className="flex justify-between lg:mx-auto lg:max-w-[80%]  flex-col lg:flex-row w-full lg:items-center items-start">
        <h2 className="text-primary flex flex-col gap-3 text-5xl lg:text-6xl xl:text-7xl font-coolvetica tracking-wide mb-6 lg:mb-0">
          <span>DESIGNING</span>
          <span>BRILLIANCE</span>
          <span>ILLUMINATING</span>
          <span>BRANDS</span>
        </h2>

        <div className="mx-auto sm:w-full md:w-1/2 lg:w-1/3 flex justify-center">
          <Image src={Marble} alt="Marble" className="w-full" />
        </div>
      </div>

      <div className="flex mx-auto w-full lg:max-w-[80%] mt-0 lg:mt-20">
        <div className="hidden lg:block lg:w-1/2"></div>
        <div className="w-full lg:w-1/2">
          <p className="text-[#E2E2DABB]  text-xl md:text-2xl lg:text-32xl xl:text-4xl mt-16">
            Our team of visionary designers and strategists works collaboratively to transform ideas
            into engaging digital realities. We value creativity, functionality, and innovation in
            every project we undertake.
          </p>
           

          <button className="my-12 flex items-center gap-1 md:gap-4 lg:my-20 xl:my-30 2xl:my-40 font-coolvetica text-[4vw] lg:text-[3.4vw] tracking-wide">
            LEARN MORE <FaArrowRight  className='inline-block size-5 md:size-8 lg:size-10'/>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Closing;
