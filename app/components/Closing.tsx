"use client";

import React, { useRef } from "react";
import Marble from "../../public/images/marble.webp";
import { motion, useInView } from "framer-motion";
import Image from "next/image";

const sectionVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const Closing = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <motion.section
      ref={ref}
      className="px-4 xs:px-8 z-20 relative bg-black w-full mt-10 md:mt-16 lg:mt-20 rounded-b-3xl lg:rounded-b-[40px]"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={sectionVariants}
    >
      <div className="flex justify-between lg:mx-auto lg:max-w-[80%]  flex-col lg:flex-row w-full lg:items-center items-start">
        <motion.h2
          className="text-primary flex flex-col gap-3 text-5xl lg:text-6xl xl:text-7xl font-coolvetica tracking-wide mb-6 lg:mb-0"
          variants={itemVariants}
        >
          <span>DESIGNING</span>
          <span>BRILLIANCE</span>
          <span>ILLUMINATING</span>
          <span>BRANDS</span>
        </motion.h2>

        <div className="mx-auto sm:w-full md:w-1/2 lg:w-1/3 flex justify-center">
          <Image src={Marble} alt="Marble" className="w-full" />
        </div>
      </div>

      <div className="flex mx-auto w-full lg:max-w-[80%] mt-0 lg:mt-20">
        <div className="hidden lg:block lg:w-1/2"></div>
        <div className="w-full lg:w-1/2">
          <p className="text-text opacity-75 text-xl lg:text-xl xl:text-2xl 2xl:text-3xl mt-12">
            Our team of visionary designers and strategists works collaboratively to transform ideas
            into engaging digital realities. We value creativity, functionality, and innovation in
            every project we undertake.
          </p>
          <button className="my-12 lg:my-20 xl:my-30 2xl:my-40 font-coolvetica text-[4vw] lg:text-[3.4vw] tracking-wide">
            LEARN MORE -&gt;
          </button>
        </div>
      </div>
    </motion.section>
  );
};

export default Closing;
