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
      className="px-8 z-20 relative bg-black md:py-12 lg:py-16 w-full mt-10 md:mt-16 lg:mt-20 rounded-b-[40px]"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={sectionVariants}
    >
      <div className="flex justify-between max-w-[80%] mx-auto lg:items-center items-start">
        <motion.h2
          className="text-primary flex flex-col gap-3 text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-coolvetica tracking-wide mb-6 lg:mb-0"
          variants={itemVariants}
        >
          <span>DESIGNING</span>
          <span>BRILLIANCE</span>
          <span>ILLUMINATING</span>
          <span>BRANDS</span>
        </motion.h2>

        <div className="w-1/2 flex justify-center">
          <Image
            src={Marble}
            alt="Marble"
            className="w-full sm:w-3/4 md:w-1/2 lg:w-auto mb-4 lg:mb-0 self-center"
          />
        </div>
      </div>

      <div className="flex mx-auto max-w-[80%] mt-20">
        <div className="w-1/2"></div>
        <div className="w-1/2">
          <p className="text-text opacity-75 text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl mt-12">
            Our team of visionary designers and strategists works collaboratively to transform ideas
            into engaging digital realities. We value creativity, functionality, and innovation in
            every project we undertake.
          </p>
          <button className="my-12 lg:my-20 xl:my-30 2xl:my-40 font-coolvetica text-[3.4vw] tracking-wide">
            LEARN MORE -&gt;
          </button>
        </div>
      </div>
    </motion.section>
  );
};

export default Closing;
