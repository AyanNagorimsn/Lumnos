"use client"
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Separator } from "./ui/separator";
import Shard from '../../public/images/shard.webp';
import Image from 'next/image';

const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 1 } },
};

const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.5 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function ServicesSection() {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });

    return (
        <motion.section
            ref={ref}
            className="px-4 py-8 md:py-12 lg:py-16 w-full mt-10 md:mt-16 lg:mt-20"
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            variants={sectionVariants}
        >
            <div className="max-w-7xl mx-auto">
                <motion.h2
                    className="text-primary text-4xl md:text-5xl lg:text-6xl font-bold font-coolvetica tracking-widest"
                    variants={itemVariants}
                >
                    CRAFTING BOLD DIGITAL EXPERIENCES
                </motion.h2>
                <motion.p
                    className="text-white text-lg md:text-xl lg:text-2xl text-right mt-6 md:mt-10 max-w-full md:max-w-[60%] ml-auto"
                    variants={itemVariants}
                >
                    From concept to creation, we deliver innovative design solutions tailored to elevate your brand and
                    engage your audience.
                </motion.p>
                <Separator className="lg:my-8 my-6"/>
                <motion.div className="" variants={staggerContainer}>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-[100px,1fr] lg:grid-cols-[150px,1fr] xl:gap-[200px] lg:gap-[150px] gap-4"
                        variants={itemVariants}
                    >
                        <div className="text-4xl md:text-5xl lg:text-6xl font-bold">01</div>
                        <div>
                            <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-[50px] xl:whitespace-nowrap font-semibold mb-4 md:mb-6 lg:mb-8">
                                Web Design & Development
                            </h3>
                            <p className="font-medium text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 lg:mb-8 text-gray-400">
                                We specialize in designing and building responsive, user-focused websites that reflect
                                your brand and captivate your audience.
                            </p>
                        </div>
                    </motion.div>
                    <Separator className="lg:my-8 my-6"/>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-[100px,1fr] lg:grid-cols-[150px,1fr] xl:gap-[200px] lg:gap-[150px] gap-4"
                        variants={itemVariants}
                    >
                        <div className="text-4xl md:text-5xl lg:text-6xl font-bold">02</div>
                        <div>
                            <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-[50px] xl:whitespace-nowrap font-semibold mb-4 md:mb-6 lg:mb-8">
                                Branding & Identity
                            </h3>
                            <p className="font-medium text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 lg:mb-8 text-gray-400">
                                We help businesses craft a bold and cohesive identity that tells their story and leaves
                                a lasting impression.
                            </p>
                        </div>
                    </motion.div>
                    <Separator className="lg:my-8 my-6"/>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-[100px,1fr] lg:grid-cols-[150px,1fr] xl:gap-[200px] lg:gap-[150px] gap-4"
                        variants={itemVariants}
                    >
                        <div className="text-4xl md:text-5xl lg:text-6xl font-bold pr-4">03</div>
                        <div className="flex flex-col lg:flex-row items-start lg:items-center lg:gap-4">
                            <div>
                                <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-[50px] xl:whitespace-nowrap font-semibold mb-4 md:mb-6 lg:mb-8">
                                    UX/UI Design
                                </h3>
                                <p className="font-medium text-base md:text-lg lg:text-xl xl:text-2xl mb-4 md:mb-6 lg:mb-8 text-gray-400">
                                    We design intuitive interfaces and user experiences that keep your audience coming
                                    back
                                    for more.
                                </p>
                            </div>
                            <Image src={Shard} alt="Shard"
                                   className="w-full lg:w-auto mb-4 lg:mb-0 self-center lg:self-start hidden lg:block"/>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </motion.section>
    );
}