import { useLayoutEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { SplitText } from './SplitText';
import { projects } from '@/data/projects';
import { gsap, MOTION_OK } from '@/lib/gsap';

const work = {
  title: 'Data Science Intern',
  organization: 'The Entrepreneurship Network',
  period: 'Mar 2026 – Jun 2026',
  description: 'Built an end-to-end ML pipeline on 10,000+ real-world data points with Python, Pandas and NumPy.',
  highlights: [
    'Ran EDA and feature engineering on messy real-world data',
    'Built predictive models that improved prediction accuracy by 18% over the baseline',
  ],
};

const education = {
  title: 'B.Tech, Mining Engineering',
  organization: 'IIT ISM Dhanbad',
  period: '2024 - 2028',
  description:
    'Undergraduate student with strong focus on Machine Learning, Data Structures & Algorithms, and full-stack development alongside core academics.',
};

const records = projects.flatMap((p) => (p.record ? [{ id: p.id, title: p.title, ...p.record }] : []));

const Highlights = ({ items }: { items: string[] }) => (
  <ul className="mt-5 space-y-3">
    {items.map((item) => (
      <li key={item} className="flex gap-4 text-lg">
        <span aria-hidden="true" className="mt-2 h-4 w-0.5 shrink-0 bg-primary" />
        {item}
      </li>
    ))}
  </ul>
);

const Entry = ({ period, children }: { period: string; children: React.ReactNode }) => (
  <div className="relative grid gap-x-8 gap-y-3 pl-8 md:grid-cols-[13rem_1fr] md:pl-14" data-reveal>
    <span aria-hidden="true" className="absolute left-[-5px] top-2 h-[11px] w-[11px] rotate-45 rounded-[2px] bg-accent" />
    <p className="text-lg text-muted-foreground md:pt-2">{period}</p>
    <div>{children}</div>
  </div>
);

export const Experience = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const track = useRef<HTMLDivElement>(null);

  // The line is drawn by scrolling, like a pen on a chart recorder.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(track);
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        '.trace',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: track.current, start: 'top 70%', end: 'bottom 60%', scrub: true } }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="experience" className="py-20 md:py-28">
      <div className="wrap">
        <h2 className="section-title max-w-[12ch]" data-words>
          <SplitText>Experience & Education</SplitText>
        </h2>
        <p className="lead mt-6" data-reveal>
          My professional journey and academic background
        </p>

        <div ref={track} className="relative mt-16 space-y-20 border-l md:mt-24 md:space-y-28">
          <span aria-hidden="true" className="trace absolute -left-px top-0 h-full w-0.5 origin-top bg-accent !m-0" />

          <Entry period={work.period}>
            <h3 className="display text-[clamp(1.9rem,4vw,3.6rem)]">{work.title}</h3>
            <p className="mt-2 text-xl text-primary">{work.organization}</p>
            <p className="lead mt-5 max-w-[56ch]">{work.description}</p>
            <Highlights items={work.highlights} />
          </Entry>

          <Entry period="2026">
            <h3 className="display text-[clamp(1.9rem,4vw,3.6rem)]">Project work</h3>
            <Accordion type="single" collapsible className="mt-6 border-t">
              {records.map((record) => (
                <AccordionItem key={record.id} value={record.id}>
                  <AccordionTrigger className="gap-6 py-5 text-left hover:no-underline [&>svg]:h-5 [&>svg]:w-5">
                    <span>
                      <span className="block text-xl font-semibold tracking-tight md:text-2xl">{record.title}</span>
                      <span className="mt-1 block text-base font-normal text-muted-foreground">{record.organization}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-7 text-base">
                    <p className="max-w-[62ch] text-lg text-muted-foreground">{record.description}</p>
                    <Highlights items={record.highlights} />
                    <button onClick={() => onOpen(record.id)} className="link mt-4 text-base">
                      Read the case study <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Entry>

          <Entry period={education.period}>
            <h3 className="display text-[clamp(1.9rem,4vw,3.6rem)]">{education.title}</h3>
            <p className="mt-2 text-xl text-primary">{education.organization}</p>
            <p className="lead mt-5 max-w-[56ch]">{education.description}</p>
          </Entry>
        </div>
      </div>
    </section>
  );
};
