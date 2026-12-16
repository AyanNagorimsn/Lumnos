'use client';
import { useEffect, useState } from 'react';
import { asset } from '@/app/lib/asset';
import RiseLines, { Rise } from '../components/RiseLines';

// Same order as shiningyu.com, newest first. Covers are the top of each design.
const projects = [
  { title: 'MINDSET2LEARN', image: asset('/images/work/mindset2learn.webp') },
  { title: 'JOE MCDAVID', image: asset('/images/work/joe-mcdavid.webp') },
  { title: 'MARK’S MODPACKS', image: asset('/images/work/epic-legion.webp') },
  { title: 'MAPALO', image: asset('/images/work/mapalo.webp') },
  { title: 'GENRETRADE', image: asset('/images/work/genretrade.webp') },
  { title: 'INDESIGN', image: asset('/images/work/indesign.webp') },
  { title: 'ACURA', image: asset('/images/work/acura.webp') },
  { title: 'JOSHUA EDWARDS', image: asset('/images/work/joshua-edwards.webp') },
  { title: 'COLLISEAM', image: asset('/images/work/colliseam.webp') },
];

export default function Work() {
  // The picture on the right stays put; hovering a project swaps it (and it keeps the last one)
  const [active, setActive] = useState(0);

  // Scrolling moves the list under a still cursor, which the browser doesn't count as hovering:
  // after each scroll, look at what's under the cursor and pick that project.
  useEffect(() => {
    let x = -1;
    let y = -1;
    let raf = 0;
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
    };
    const onScroll = () => {
      if (x < 0) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const row = document.elementFromPoint(x, y)?.closest('[data-project]');
        if (row) setActive(Number(row.getAttribute('data-project')));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section className="flex relative z-20 bg-black flex-col pt-10 lg:pt-0 pb-[10rem] md:pb-[11rem] xl:pb-[12rem] rounded-b-3xl lg:rounded-b-[40px]">
      <div className="flex flex-grow px-4 xs:px-8 lg:flex-row flex-col w-full lg:justify-between lg:items-end items-start">
        <Rise duration={1500}>
          <h1 className="relative leading-none select-none font-display tracking-tight lg:mt-10 text-[18vw] lg:text-[14vw]">
            WORK
          </h1>
        </Rise>

        <RiseLines
          delay={350}
          className="lg:mb-[1.5%] text-end xl:text-3xl lg:whitespace-nowrap lg:text-2xl text-lg sm:text-2xl lg:w-[unset] w-full font-display font-medium"
          lines={[
            'Explore how we’ve illuminated',
            'the digital presence of',
            <>
              businesses <i className="text-primary font-thin tracking-tight">worldwide.</i>
            </>,
          ]}
        />
      </div>

      <div className="relative flex flex-col md:flex-row gap-12 px-4 xs:px-8 mt-[3rem] md:mt-[5rem] lg:mt-[10rem]">
        {/* the list */}
        <RiseLines
          as="div"
          stagger={70}
          duration={1100}
          className="flex flex-col md:w-1/2 md:pl-[6vw] lg:pl-[10vw]"
          lines={projects.map((project, i) => (
            // Each row's padding fills its half of the space between projects, so there's no dead
            // gap: wherever the cursor is in the list, it's on a project
            <h3
              key={project.title}
              data-project={i}
              onMouseEnter={() => setActive(i)}
              onMouseMove={() => active !== i && setActive(i)}
              className={`py-2.5 md:py-3.5 lg:py-[1.125rem] text-left tracking-wider font-display font-semibold whitespace-nowrap cursor-pointer text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl transition-colors duration-300 ${
                active === i ? 'text-[#F3F1EA]' : 'text-[#F3F1EA]/45 hover:text-[#F3F1EA]'
              }`}
            >
              {project.title}
            </h3>
          ))}
        />

        {/* the picture: fixed on the right, switches instantly to the project you're on. 16:9, a
            widescreen, so it shows each site's hero and stops where the hero does */}
        <div className="hidden md:block md:w-1/2">
          <div className="sticky top-[22vh] w-full max-w-[42rem] ml-auto aspect-video overflow-hidden border border-[#F3F1EA]/15">
            {projects.map((project, i) => (
              <img
                key={project.title}
                src={project.image}
                alt={project.title}
                className={`absolute inset-0 w-full h-full object-cover object-top ${
                  active === i ? 'visible' : 'invisible'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
