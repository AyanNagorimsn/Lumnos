import PageHeader from '../components/PageHeader';

export const metadata = { title: 'Contact · Lumnos' };

export default function Contact() {
  return (
    // black runs on past the screen's bottom, so the footer only shows once you scroll down to it
    <section className="flex relative z-20 bg-black flex-col min-h-[150svh] pt-10 lg:pt-0 rounded-b-3xl lg:rounded-b-[40px]">
      <PageHeader
        word="CONTACT"
        lines={[
          'Have a project in mind?',
          'Tell us about it, and',
          <>
            let’s make it <i key="c" className="type-accent">shine.</i>
          </>,
        ]}
      />
    </section>
  );
}
