import RiseLines, { Rise } from '../RiseLines';

/*
 * How the studio works, in four steps side by side (stacked on phones): the same quiet number as
 * the lines above, a title, and one line. Each rises in on its own, a beat after the last.
 */

const STEPS = [
  { title: 'Listen', text: 'We start with your goals, your audience and what makes you different.' },
  { title: 'Shape', text: 'Ideas turn into sketches, then one clear direction you can see and react to.' },
  { title: 'Build', text: 'Design and code move together, so what you approve is what ships.' },
  { title: 'Launch', text: 'We go live, measure what matters, and keep the light on after launch.' },
];

export default function Process() {
  return (
    <div className="px-4 xs:px-8 mt-[24vh] lg:mt-[30vh]">
      <RiseLines
        className="type-headline text-[#F3F1EA] text-[clamp(2rem,4.4vw,5rem)]"
        lines={[
          <>
            How we <i className="type-accent">work</i>
          </>,
        ]}
      />
      <ol className="mt-14 lg:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-14">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <Rise delay={i * 120} duration={1200}>
              <div className="border-t border-[#F3F1EA]/15 pt-6 lg:pt-8">
                <span aria-hidden className="type-label tabular-nums text-xs text-[#F3F1EA]/40">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-6 lg:mt-10 type-title text-[#F3F1EA] text-3xl lg:text-[clamp(1.75rem,2.4vw,2.75rem)]">
                  {s.title}
                </h3>
                <p className="mt-4 type-body text-sm lg:text-base max-w-[22rem]">{s.text}</p>
              </div>
            </Rise>
          </li>
        ))}
      </ol>
    </div>
  );
}
