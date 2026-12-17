import PageHeader from '../components/PageHeader';

export const metadata = { title: 'About · Lumnos' };

export default function About() {
  return (
    // black runs on past the screen's bottom, so the footer only shows once you scroll down to it
    <section className="flex relative z-20 bg-black flex-col min-h-[150svh] pt-10 lg:pt-0 rounded-b-3xl lg:rounded-b-[40px]">
      <PageHeader
        word="ABOUT"
        lines={[
          'A studio of designers and',
          'developers who believe every',
          <>
            brand deserves its <i key="a" className="type-accent">spotlight.</i>
          </>,
        ]}
      />
    </section>
  );
}
