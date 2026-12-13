'use client';
import { useState } from 'react';

export default function Work() {
  const [hoveredProject, setHoveredProject] = useState(null);

  // Same order as shiningyu.com, newest first. Covers are the top of each design.
  const projects = [
    { title: 'MINDSET2LEARN', image: '/images/work/mindset2learn.webp' },
    { title: 'JOE MCDAVID', image: '/images/work/joe-mcdavid.webp' },
    { title: 'MARK’S MODPACKS', image: '/images/work/epic-legion.webp' },
    { title: 'MAPALO', image: '/images/work/mapalo.webp' },
    { title: 'GENRETRADE', image: '/images/work/genretrade.webp' },
    { title: 'INDESIGN', image: '/images/work/indesign.webp' },
    { title: 'ACURA', image: '/images/work/acura.webp' },
    { title: 'JOSHUA EDWARDS', image: '/images/work/joshua-edwards.webp' },
    { title: 'COLLISEAM', image: '/images/work/colliseam.webp' },
  ];

  return (
    // <section className="z-20 relative bg-black w-full rounded-b-3xl lg:rounded-b-[40px]">

    <section className="flex relative z-20 bg-black flex-col pt-10 lg:pt-0 pb-[10rem] md:pb-[11rem] xl:pb-[12rem] 2xl:mb-[pb-4rem] rounded-b-3xl lg:rounded-b-[40px]">
      <div className="flex flex-grow px-4 xs:px-8 lg:flex-row flex-col w-full lg:justify-between lg:items-end items-start">
        <h1 className="relative leading-none select-none font-display tracking-tight lg:mt-10 text-[18vw] lg:text-[14vw]">
          WORK
        </h1>

        <h2 className="lg:mb-[1.5%] text-end xl:text-3xl lg:whitespace-nowrap lg:text-2xl text-lg sm:text-2xl lg:w-[unset] w-full font-display flex flex-col gap-1 lg:gap-3">
          <span>
            Explore how we’ve illuminated
            <br />
            the digital presence of
            <br />
            businesses <i className="text-primary font-thin tracking-tight">worldwide.</i>
          </span>
        </h2>
      </div>

      <div className="relative flex flex-col lg:flex-row flex-grow mt-[3rem] md:mt-[5rem] lg:mt-[10rem]">
        <div className="flex flex-col gap-4 px-24 md:pl-[15rem] xl:pl-[25rem] w-full">
          {projects.map((project, i) => (
            <div
              key={i}
              className="relative group"
              onMouseEnter={() => setHoveredProject(project)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              <h3 className="text-left tracking-wider font-display text-[#E2E2DA] opacity-50 group-hover:opacity-100 cursor-pointer whitespace-nowrap text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl">
                {project.title}
              </h3>
              <img
                src={project.image}
                alt={project.title}
                className={`absolute ml-[10vw] lg:ml-[15vw] top-1/2 -translate-y-1/2 w-[min(32rem,40vw)] h-auto transition-opacity duration-500 border border-[#E2E2DA] border-opacity-15 hidden md:block ${
                  hoveredProject?.title === project.title ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
