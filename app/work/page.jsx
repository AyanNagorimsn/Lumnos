'use client';
import { useState } from 'react';

export default function Work() {
  const [hoveredProject, setHoveredProject] = useState(null);

  const projects = [
    {
      title: 'FELINE',
      image: '/images/feline.webp'
    },
    {
      title: 'NEXUS',
      image: '/images/nexus.webp'
    },
    {
      title: 'ACURA',
      image: '/images/acura.webp'
    },
    {
      title: 'INDESIGN',
      image: '/images/indesign.webp'
    },
    {
      title: 'JOSHUA EDWARDS',
      image: '/images/joshuaedwards.webp'
    },
    {
      title: 'DOGADVISOR',
      image: '/images/dogadvisor.webp'
    },
    {
      title: 'GENRETRADE',
      image: '/images/genretrade.webp'
    }
  ];

  return (
    <div className="h-screen flex flex-col pt-10 lg:pt-0 mb-[4rem] xl:mb-[10rem] 2xl:mb-[12rem]">
      <div className="flex flex-grow px-8 lg:flex-row flex-col w-full lg:justify-between lg:items-end items-start lg:mt-[-15%] xl:mt-[-10%] 2xl:mt-0">
        <h1 className="relative leading-none select-none font-coolvetica lg:mt-0 mt-4 text-[18vw]">
          WORK
        </h1>

        <h2 className="lg:mb-[1.5%] text-end xl:text-3xl whitespace-nowrap lg:text-2xl text-2xl lg:w-[unset] w-full font-coolvetica flex flex-col gap-1 lg:gap-3">
          <span>
            Explore how we’ve illuminated
            <br />
            the digital presence of
            <br />
            businesses <i className="text-primary font-thin tracking-tight">worldwide.</i>
          </span>
        </h2>
      </div>

      <div className="relative flex flex-col lg:flex-row flex-grow lg:mt-[10rem]">
        <div className="flex flex-col gap-4 px-24 w-full">
          {projects.map((project, i) => (
            <div
              key={i}
              className="relative group"
              onMouseEnter={() => setHoveredProject(project)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              <h3 className="text-left tracking-widest font-coolvetica font-bold text-[#E2E2DA] opacity-50 group-hover:opacity-100 cursor-pointer whitespace-nowrap text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl">
                {project.title}
              </h3>
              {hoveredProject?.title === project.title && (
                <img
                  src={project.image}
                  alt={project.title}
                  className="absolute ml-[25vw] lg:ml-[30vw] top-1/2 transform -translate-y-1/2 scale-[0.4] fade-in-out border border-[#E2E2DA] border-opacity-15 hidden md:block"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
