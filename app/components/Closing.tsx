"use client"

import React from 'react';
import Marble from '../../public/images/marble.webp';
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Image from 'next/image';

const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 1 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const Closing = () => {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });

    return (
        <motion.section
            ref={ref}
            className="px-4 py-8 md:py-12 lg:py-16 w-full mt-10 md:mt-16 lg:mt-20"
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            variants={sectionVariants}
        >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
                <motion.h2
                    className="text-primary text-4xl md:text-5xl lg:text-6xl font-bold font-coolvetica tracking-widest mb-6 lg:mb-0"
                    variants={itemVariants}
                >
                    DESIGNING BRILLIANCE, ILLUMINATING BRANDS
                </motion.h2>
                <div className="flex flex-col items-start lg:items-end lg:ml-8">
                    <Image src={Marble} alt="Marble" className="w-full sm:w-3/4 md:w-1/2 lg:w-auto mb-4 lg:mb-0 self-center" />
                    <p className="text-gray-400 text-base md:text-lg lg:text-xl mt-4 lg:mt-6">
                        Our team of visionary designers and strategists works collaboratively to transform ideas into engaging digital realities. We value creativity, functionality, and innovation in every project we undertake.
                    </p>
                    <button className="mt-6 lg:mt-8 text-white text-base md:text-lg lg:text-xl font-bold tracking-wide self-start">
                        LEARN MORE -&gt;
                    </button>
                </div>
            </div>
        </motion.section>
    );
};

export default Closing;