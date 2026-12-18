'use client';

/*
 * The contact page's brief: one sentence with blanks to fill in, set in the headline type. Every
 * blank ends its line, so the guide arrow can sit in the open space to its right and point back
 * at it. The arrow starts on the first blank, moves on as each is filled, and ends on the send
 * button; click a later blank and it follows you there.
 *
 * Lumnos is a portfolio piece, not a real studio, so sending goes nowhere: the arrow flies off
 * and a thank-you line appears. Nothing is stored or sent.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const ContactArrow = dynamic(() => import('./ContactArrow'), { ssr: false });

const SERVICES = ['UI / UX', 'Branding', '3D & Motion', 'Web', 'SEO'];
const BUDGETS = ['Under $10k', '$10–25k', '$25–50k', '$50k+'];
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

type Guide = { el: HTMLElement | null; charge: number; len: number; flyAt: number; nudgeAt: number };

function Blank({
  value,
  onChange,
  placeholder,
  label,
  type = 'text',
  inputRef,
  onFocus,
  autoComplete,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
  type?: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  autoComplete?: string;
}) {
  // a hidden copy of the words sizes the blank exactly; the input lies over it
  return (
    <span className="inline-grid max-w-full align-baseline">
      <span aria-hidden className="invisible whitespace-pre overflow-hidden col-start-1 row-start-1 pr-[0.08em]">
        {value || placeholder}
      </span>
      <input
        ref={inputRef}
        type={type}
        value={value}
        aria-label={label}
        placeholder={placeholder}
        autoComplete={autoComplete}
        spellCheck={false}
        size={1} // no built-in width: the hidden copy sets it
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        className="col-start-1 row-start-1 w-full min-w-0 bg-transparent text-[#F3F1EA] placeholder:text-[#F3F1EA]/25 border-b-[0.06em] border-[#F3F1EA]/30 focus:border-primary outline-none rounded-none transition-colors duration-300 p-0"
      />
    </span>
  );
}

function Chip({ on, children, onClick, onFocus }: { on: boolean; children: React.ReactNode; onClick: () => void; onFocus: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      onFocus={onFocus}
      className={`inline-flex items-center align-middle mr-[0.35em] my-[0.12em] rounded-full border px-[1.1em] py-[0.65em] type-label text-[max(0.34em,0.72rem)] leading-none transition-colors duration-300 ${
        on ? 'bg-primary border-primary text-black' : 'border-[#F3F1EA]/30 text-[#F3F1EA]/80 hover:border-primary hover:text-primary'
      }`}
    >
      {children}
    </button>
  );
}

export default function ContactBrief() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [services, setServices] = useState<string[]>([]);
  const [project, setProject] = useState('');
  const [budget, setBudget] = useState('');
  const [email, setEmail] = useState('');
  const [focus, setFocus] = useState<number | null>(null);
  const [sent, setSent] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const servicesRef = useRef<HTMLSpanElement>(null);
  const projectRef = useRef<HTMLInputElement>(null);
  const budgetRef = useRef<HTMLSpanElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const sentenceRef = useRef<HTMLDivElement>(null);
  const targets = [nameRef, companyRef, servicesRef, projectRef, budgetRef, emailRef, sendRef];

  const filled = [!!name.trim(), !!company.trim(), services.length > 0, !!project.trim(), !!budget, isEmail(email)];
  const firstOpen = filled.indexOf(false);
  // the blank you're on if it still needs filling, else the first open one, else the button
  const current = focus !== null && focus < filled.length && !filled[focus] ? focus : firstOpen < 0 ? 6 : firstOpen;

  const guide = useMemo<Guide>(() => ({ el: null, charge: 0, len: 80, flyAt: 0, nudgeAt: 0 }), []);
  useEffect(() => {
    guide.el = targets[current].current;
    guide.charge = filled.filter(Boolean).length / filled.length;
  });

  // the arrow is sized from the sentence's type
  useEffect(() => {
    const el = sentenceRef.current;
    if (!el) return;
    const fit = () => (guide.len = parseFloat(getComputedStyle(el).fontSize) * (innerWidth < 1024 ? 1.5 : 2.1));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [guide]);

  const toggle = (s: string) => setServices((v) => (v.includes(s) ? v.filter((x) => x !== s) : [...v, s]));

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (firstOpen >= 0) {
      // something's missing: take them (and the arrow) to it
      const t = targets[firstOpen].current;
      (t instanceof HTMLInputElement ? t : (t?.querySelector('button') as HTMLElement | null))?.focus();
      setFocus(firstOpen);
      guide.nudgeAt = performance.now();
      return;
    }
    guide.flyAt = performance.now();
    setSent(true);
  };

  const at = (i: number) => () => setFocus(i);

  return (
    <form onSubmit={send} noValidate className="relative w-full px-4 xs:px-8 mt-[14vh] lg:mt-[20vh]">
      <ContactArrow guide={guide} />
      <div
        ref={sentenceRef}
        className="relative type-headline text-[#F3F1EA] text-[clamp(1.6rem,6.4vw,2.4rem)] md:text-[clamp(2rem,4.6vw,3rem)] lg:text-[clamp(2.5rem,3.3vw,4rem)] 3xl:text-[3.1vw] !leading-[1.5] pr-[2em] lg:pr-0"
      >
        <p>
          Hi, I’m{' '}
          <Blank label="Your name" placeholder="your name" value={name} onChange={setName} inputRef={nameRef} onFocus={at(0)} autoComplete="name" />
        </p>
        <p>
          from{' '}
          <span className="whitespace-nowrap"><Blank label="Company" placeholder="company" value={company} onChange={setCompany} inputRef={companyRef} onFocus={at(1)} autoComplete="organization" />.</span>
        </p>
        <p>
          We need help with{' '}
          <span ref={servicesRef} role="group" aria-label="Services">
            {SERVICES.map((s) => (
              <Chip key={s} on={services.includes(s)} onClick={() => { toggle(s); setFocus(2); }} onFocus={at(2)}>
                {s}
              </Chip>
            ))}
          </span>
        </p>
        <p>
          for{' '}
          <span className="whitespace-nowrap"><Blank label="The project" placeholder="what you’re making" value={project} onChange={setProject} inputRef={projectRef} onFocus={at(3)} />,</span>
        </p>
        <p>
          on a budget of{' '}
          <span ref={budgetRef} role="radiogroup" aria-label="Budget">
            {BUDGETS.map((b) => (
              <Chip key={b} on={budget === b} onClick={() => { setBudget(b); setFocus(4); }} onFocus={at(4)}>
                {b}
              </Chip>
            ))}
          </span>
        </p>
        <p>
          Reach me at{' '}
          <span className="whitespace-nowrap"><Blank label="Email" type="email" placeholder="you@company.com" value={email} onChange={setEmail} inputRef={emailRef} onFocus={at(5)} autoComplete="email" />.</span>
        </p>
      </div>

      <div className="mt-12 lg:mt-16 flex flex-col items-start gap-6">
        <button
          ref={sendRef}
          type="submit"
          onFocus={at(6)}
          className="inline-flex items-center gap-3 rounded-full border border-primary px-6 py-3 lg:px-8 lg:py-4 type-label text-primary text-sm lg:text-base transition-colors duration-300 hover:bg-primary hover:text-black"
        >
          SEND THE BRIEF <span aria-hidden>→</span>
        </button>
        <p aria-live="polite" className="type-body text-sm lg:text-base max-w-xl min-h-[3em]">
          {sent ? (
            <>
              Thanks, {name.trim().split(/\s+/)[0]}. Your brief is with us, and we’ll be in touch{' '}
              <i className="type-accent">soon.</i>
            </>
          ) : null}
        </p>
      </div>
    </form>
  );
}
