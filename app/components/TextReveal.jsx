"use client";

import { useRef } from "react";
import { useScroll, motion, useTransform, useSpring } from "framer-motion";

const TextReveal = ({ message }) => {
  const paraRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: paraRef,
    offset: ["start end", "start start"],
  });

  let words = message.toUpperCase().split(" ");

  return (
    <section
      ref={paraRef}
      className="font-futura flex h-[70vh] lg:h-screen items-center font-semibold justify-center text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl 3xl:text-6xl 4xl:text-7xl"
    >
      <div className="relative">
        <p className="z-2 mx-auto flex w-full px-4 lg:px-0 lg:w-[75vw] flex-wrap">
          {words.map((word, i) => {
            let start = i / words.length;
            let end = start + 1 / words.length;

            return (
              <Word key={i} range={[start, end]} progress={scrollYProgress}>
                {word}
              </Word>
            );
          })}
        </p>
        <p className="absolute left-0 top-0  mx-auto flex w-full px-4 lg:px-0 lg:w-[75vw] flex-wrap">
          {words.map((word, i) => {
            return <Word key={i}>{word}</Word>;
          })}
        </p>
      </div>
    </section>
  );
};

const Word = ({ children, progress, range }) => {
  let opacity;
  if (range) {
    const opacityTransform = useTransform(progress, range, [0, 1]);
    opacity = useSpring(opacityTransform, {
      stiffness: 100,
      damping: 10,
    });
  }

  return (
    <motion.span
      style={
        range ? { opacity: opacity, color: "rgb(226, 226, 216)", zIndex: 2 } : { opacity: ".2" }
      }
      className="mr-3 mt-2"
    >
      {children === "TOGETHER." ? <i className="text-primary">{children}</i> : children}
    </motion.span>
  );
};

export default TextReveal;
