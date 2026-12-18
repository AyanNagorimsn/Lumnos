import PageHeader from '../components/PageHeader';
import ContactBrief from '../components/contact/ContactBrief';

export const metadata = { title: 'Contact · Lumnos' };

export default function Contact() {
  return (
    // the brief, then black on past it, so the footer only shows once you've scrolled beyond the button
    <section className="flex relative z-20 bg-black flex-col pb-[42vh] lg:pb-[50vh] rounded-b-[calc(var(--foot-p,1)*1.5rem)] lg:rounded-b-[calc(var(--foot-p,1)*40px)]">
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
      <ContactBrief />
    </section>
  );
}
