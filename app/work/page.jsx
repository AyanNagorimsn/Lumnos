'use client';
import { useEffect, useState } from 'react';
import { asset } from '@/app/lib/asset';
import RiseLines from '../components/RiseLines';
import PageHeader from '../components/PageHeader';

// Same order as shiningyu.com, newest first. Covers are 16:9 shots of each site's hero (wide/),
// so the widescreen frame shows the whole hero instead of cutting a 4:3 shot.
const projects = [
  { title: 'MINDSET2LEARN', image: asset('/images/work/wide/mindset2learn.webp') },
  { title: 'LOREN PIERCE', image: asset('/images/work/wide/loren-pierce.webp') },
  { title: 'MARK’S MODPACKS', image: asset('/images/work/wide/epic-legion.webp') },
  { title: 'MAPALO', image: asset('/images/work/wide/mapalo.webp') },
  { title: 'GENRETRADE', image: asset('/images/work/wide/genretrade.webp') },
  { title: 'INDESIGN', image: asset('/images/work/wide/indesign.webp') },
  { title: 'ACURA', image: asset('/images/work/wide/acura.webp') },
  { title: 'JOSHUA EDWARDS', image: asset('/images/work/wide/joshua-edwards.webp') },
  { title: 'COLLISEAM', image: asset('/images/work/wide/colliseam.webp') },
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
    <section className="flex relative z-20 bg-black flex-col pb-[18rem] md:pb-[55vh] rounded-b-[calc(var(--foot-p,1)*1.5rem)] lg:rounded-b-[calc(var(--foot-p,1)*40px)]">
      <PageHeader
        word="WORK"
        lines={[
          'Explore how we’ve illuminated',
          'the digital presence of',
          <>
            businesses <i className="type-accent">worldwide.</i>
          </>,
        ]}
      />

      <div className="relative flex flex-col lg:flex-row gap-12 px-4 xs:px-8 mt-[3rem] md:mt-[5rem] lg:mt-[10rem]">
        {/* the list */}
        <RiseLines
          as="div"
          stagger={70}
          duration={1100}
          className="flex flex-col lg:w-1/2 lg:pl-[10vw]"
          lines={projects.map((project, i) => (
            // Each row's padding fills its half of the space between projects, so there's no dead
            // gap: wherever the cursor is in the list, it's on a project. Phones can't hover, so
            // there (and on tablets) each project shows its cover under its name instead.
            <div key={project.title}>
              <h3
                data-project={i}
                onMouseEnter={() => setActive(i)}
                onMouseMove={() => active !== i && setActive(i)}
                className={`py-2.5 md:py-3.5 lg:py-[1.125rem] text-left type-title whitespace-nowrap cursor-pointer text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl 3xl:text-5xl transition-colors duration-300 max-lg:!text-[#F3F1EA] ${
                  active === i ? 'text-[#F3F1EA]' : 'text-[#F3F1EA]/45 hover:text-[#F3F1EA]'
                }`}
              >
                {project.title}
              </h3>
              <img
                src={project.image}
                alt=""
                loading="lazy"
                className="lg:hidden w-full md:w-[80%] aspect-video object-cover object-top border border-[#F3F1EA]/15 mt-1 mb-10"
              />
            </div>
          ))}
        />

        {/* the picture: fixed on the right, switches instantly to the project you're on. 16:9, a
            widescreen, so it shows each site's hero and stops where the hero does */}
        <div className="hidden lg:block lg:w-1/2">
          <div className="sticky top-[22vh] w-full max-w-[42rem] 3xl:max-w-[64rem] ml-auto aspect-video overflow-hidden border border-[#F3F1EA]/15">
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
