"use client";

import { useEffect, useRef, useState } from "react";

const RecentWorks = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  // Use state for container height
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    resizeText();

    window.addEventListener("resize", resizeText);

    return () => {
      window.removeEventListener("resize", resizeText);
    };
  }, []);

  const resizeText = () => {
    const container = containerRef.current;
    const text = textRef.current;

    if (!container || !text) {
      return;
    }

    const containerWidth = container.offsetWidth;
    let min = 1;
    let max = 2500;

    while (min <= max) {
      const mid = Math.floor((min + max) / 2);
      text.style.fontSize = mid + "px";

      if (text.offsetWidth <= containerWidth) {
        min = mid + 1;
      } else {
        max = mid - 1;
      }
    }

    text.style.fontSize = max + "px";

    // Update state with the new container height
    setContainerHeight(text.offsetHeight);
  };

  return (
    <section className="mx-4 xs:mx-8">
      <div
        style={{ height: `${containerHeight}px` }}
        className="mt-24 w-full mx-auto relative overflow-x-hidden no-scrollbar"
        ref={containerRef}
      >
        <span
          className="absolute tracking-wide text-[10vw] select-none z-20 pointer-events-auto leading-none top-0 left-0 font-coolvetica text-center whitespace-nowrap text-primary"
          ref={textRef}
        >
          RECENT WORKS
        </span>
      </div>

      <div className="bg-white/5 h-[100vh] mt-8 lg:mt-32 rounded-3xl"></div>
    </section>
  );
};

export default RecentWorks;
