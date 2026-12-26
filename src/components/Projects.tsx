import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useMotionValue, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { DotFigure } from './DotFigure';
import { ProjectImage } from './ProjectImage';
import { ProjectLinks } from './ProjectLinks';
import { SplitText } from './SplitText';
import { StreamFigure } from './StreamFigure';
import { projectById, projects, type Project } from '@/data/projects';
import { gsap, MOTION_OK } from '@/lib/gsap';
import { DURATION } from '@/lib/speech';
import { cn } from '@/lib/utils';

interface OpenProps {
  onOpen: (id: string) => void;
}

const pick = (...ids: string[]) => ids.map((id) => projectById(id)!);

const lead = projectById('sarvavaani')!;
const scenes = pick('object', 'vlm', 'receipt', 'warranty');
const gallery = pick('amazon', 'grid07', 'brain', 'mospi', 'agenthire');
const others = projects.filter((p) => !p.featured);

const chapters = [
  {
    title: 'Hear',
    text: 'A streaming model hears Hindi, including Hindi-English code-mixing, and speaks English while the Hindi is still arriving.',
  },
  {
    title: 'Teach',
    text: 'BharatBoli, a 200-hour Hindi dataset from 17 licensed sources, and 16K training pairs timed word by word after the aligned Hindi.',
  },
  {
    title: 'Train',
    text: 'The 3.1B-parameter Hibiki-Zero model, fully fine-tuned on H100 GPUs, then GRPO with BLEU and latency rewards.',
  },
  {
    title: 'Measure',
    text: 'Latency 4.42 s to 3.05 s. Intent accuracy 54.4% to 66.5%. Entity accuracy 67.3% to 71.9%.',
  },
];

const CaseButton = ({ project, onOpen }: OpenProps & { project: Project }) => (
  <button onClick={() => onOpen(project.id)} className="link">
    Read the case study
    <ArrowRight size={17} aria-hidden="true" />
    <span className="sr-only">for {project.name}</span>
  </button>
);

/** The flagship project. Scrolling is the playhead: Hindi arrives, English follows. */
const Lead = ({ onOpen }: OpenProps) => {
  const track = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(DURATION);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const play = (start: string, end: string) =>
      gsap.fromTo(
        {},
        {},
        {
          scrollTrigger: {
            trigger: track.current,
            start,
            end,
            onUpdate: ({ progress }) => setTime(Math.round(progress * DURATION * 20) / 20),
            onRefresh: ({ progress }) => setTime(Math.round(progress * DURATION * 20) / 20),
          },
        }
      );
    mm.add(`${MOTION_OK} and (min-width: 768px) and (min-height: 700px)`, () => void play('top top', 'bottom bottom'));
    mm.add(`${MOTION_OK} and (max-width: 767px), ${MOTION_OK} and (max-height: 699px)`, () => void play('top 60%', 'bottom 90%'));
    return () => mm.revert();
  }, []);

  const chapter = Math.min(chapters.length - 1, Math.floor((time / DURATION) * chapters.length));

  return (
    <div ref={track} className="relative tall:h-[260vh]">
      <article className="wrap flex flex-col justify-center py-12 tall:sticky tall:top-0 tall:h-screen tall:pt-20">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h3 className="display text-[clamp(2.6rem,7.5vw,7rem)]">{lead.name}</h3>
          <p className="max-w-[44ch] text-lg text-muted-foreground lg:pb-2">
            Real-time Hindi-to-English speech translation, built for Inter IIT Tech Meet 15.0 (High Prep, Sarvam AI).{' '}
            <strong className="font-semibold text-foreground">Silver medal, 2nd of 23 IITs.</strong>
          </p>
        </div>

        <div className="mt-8 md:mt-10">
          <StreamFigure time={time} />
        </div>

        <ol className="mt-10 grid gap-x-8 gap-y-7 md:grid-cols-4">
          {chapters.map((c, i) => (
            <li
              key={c.title}
              className={cn('border-t-2 pt-4 transition-colors duration-500', i <= chapter ? 'border-accent' : 'border-border')}
            >
              <h4 className="text-xl font-semibold tracking-tight">{c.title}</h4>
              <p className="mt-1.5 text-[0.98rem] leading-snug text-muted-foreground">{c.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-4">
          <CaseButton project={lead} onOpen={onOpen} />
        </div>
      </article>
    </div>
  );
};

const Stats = ({ project, className }: { project: Project; className?: string }) => (
  <dl className={className}>
    {project.stats?.map((stat) => (
      <div key={stat.label} className="flex flex-col-reverse justify-end">
        <dt className="mt-1 max-w-[26ch] leading-snug text-muted-foreground">{stat.label}</dt>
        <dd className="text-4xl font-bold tracking-tight md:text-5xl" style={{ fontStretch: '110%' }}>
          {stat.value}
        </dd>
      </div>
    ))}
  </dl>
);

const Tech = ({ tech }: { tech: string[] }) => <p className="text-muted-foreground">{tech.join(', ')}</p>;

const PreviewButton = ({
  project,
  onOpen,
  sizes,
  className,
  imageClass = 'h-full w-full object-cover object-top',
}: OpenProps & { project: Project; sizes: string; className?: string; imageClass?: string }) => (
  <button
    onClick={() => onOpen(project.id)}
    data-cursor="Open case study"
    aria-label={`Open the ${project.name} case study`}
    className={cn('group/shot relative block w-full overflow-hidden bg-card text-left', className)}
    data-clip
  >
    {/* Two layers: GSAP scales the outer one on entry, CSS scales the picture on hover. */}
    <span data-settle className="block h-full w-full">
      <ProjectImage
        image={project.image!}
        sizes={sizes}
        className={cn('transition-transform duration-700 ease-out group-hover/shot:scale-[1.03]', imageClass)}
      />
    </span>
  </button>
);

/** Full-bleed picture first. The before/after photos carry this one. */
const WideScene = ({ project, onOpen }: OpenProps & { project: Project }) => (
  <article>
    <PreviewButton
      project={project}
      onOpen={onOpen}
      sizes="100vw"
      className="aspect-[16/9] md:aspect-[2.7/1]"
      imageClass="h-full w-full object-cover object-bottom"
    />
    <div className="wrap mt-8 grid gap-8 md:mt-12 lg:grid-cols-12">
      <div className="lg:col-span-7" data-reveal>
        <h3 className="display text-[clamp(2.2rem,5.4vw,5rem)]">{project.name}</h3>
        <p className="lead mt-5 max-w-[46ch]">{project.summary}</p>
        <div className="mt-5 space-y-3">
          <Tech tech={project.tech} />
          <div className="flex flex-wrap gap-x-8">
            <CaseButton project={project} onOpen={onOpen} />
            <ProjectLinks links={project.links} project={project.name} />
          </div>
        </div>
      </div>
      <Stats project={project} className="grid gap-7 sm:grid-cols-3 lg:col-span-4 lg:col-start-9 lg:grid-cols-1" />
    </div>
  </article>
);

/** Picture runs off one edge of the screen, words and evidence sit on the other side. */
const SideScene = ({ project, flip, onOpen }: OpenProps & { project: Project; flip: boolean }) => (
  <article className={cn('grid items-center gap-10 lg:grid-cols-2 lg:gap-20', flip && 'lg:[&>*:first-child]:order-2')}>
    <PreviewButton
      project={project}
      onOpen={onOpen}
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="aspect-[16/10] lg:aspect-[5/4]"
      imageClass={cn(
        'h-full w-full object-cover object-top',
        { vlm: 'lg:object-[18%_0]', receipt: 'lg:object-[88%_0]', warranty: 'lg:object-[52%_0]' }[project.id]
      )}
    />
    <div className={cn('px-5 sm:px-8', flip ? 'lg:pl-12 lg:pr-0 2xl:pl-[max(3rem,calc((100vw-1480px)/2+3rem))]' : 'lg:pl-0 lg:pr-12')}>
      <div data-reveal>
        <h3 className="display text-[clamp(2.2rem,4.4vw,4.2rem)]">{project.name}</h3>
        <p className="lead mt-5 max-w-[44ch]">{project.summary}</p>
      </div>
      {project.dots && (
        <div className="mt-9 border-t pt-7" data-reveal>
          <DotFigure {...project.dots} />
        </div>
      )}
      <div className="mt-8 space-y-3" data-reveal>
        <Tech tech={project.tech} />
        <div className="flex flex-wrap gap-x-8">
          <CaseButton project={project} onOpen={onOpen} />
          <ProjectLinks links={project.links} project={project.name} />
        </div>
      </div>
    </div>
  </article>
);

const GalleryItem = ({ project, className, drift, onOpen }: OpenProps & { project: Project; className: string; drift: number }) => (
  <article className={className}>
    <div data-parallax={drift}>
      <PreviewButton project={project} onOpen={onOpen} sizes="(min-width: 768px) 55vw, 100vw" className="aspect-[16/10]" />
      <h3 className="mt-5 text-3xl font-semibold tracking-tight md:text-4xl">{project.name}</h3>
      <p className="mt-2 max-w-[44ch] text-lg text-muted-foreground">{project.summary}</p>
      <div className="mt-2 flex flex-wrap gap-x-7">
        <ProjectLinks links={project.links} project={project.name} />
      </div>
    </div>
  </article>
);

/** Rows with a preview that trails the mouse. */
const Index = ({ onOpen }: OpenProps) => {
  const [hovered, setHovered] = useState<Project | null>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 180, damping: 24 });
  const y = useSpring(useMotionValue(0), { stiffness: 180, damping: 24 });

  // Fetch the two previews ahead of the first hover.
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    others.forEach((p) => p.image && (new Image().src = `/projects/${p.image.file}-800.webp`));
  }, []);

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        x.set(Math.min(e.clientX - box.left + 40, box.width - 400));
        y.set(e.clientY - box.top - 130);
      }}
      onPointerLeave={() => setHovered(null)}
    >
      <ul className="border-t">
        {others.map((project) => (
          <li key={project.id} className="border-b" data-reveal>
            <button
              onClick={() => onOpen(project.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(project)}
              className="group grid w-full gap-x-8 gap-y-1 py-6 text-left md:grid-cols-12 md:items-baseline md:py-7"
            >
              <span className="stretchy text-2xl font-semibold tracking-tight md:col-span-6 md:text-4xl">{project.name}</span>
              <span className="text-muted-foreground md:col-span-5">{project.tech.join(', ')}</span>
              <ArrowRight
                aria-hidden="true"
                className="hidden justify-self-end text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 md:block"
              />
            </button>
          </li>
        ))}
      </ul>
      <m.div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 hidden w-[360px] overflow-hidden shadow-2xl md:block"
        style={{ x, y }}
        initial={false}
        animate={{ clipPath: hovered?.image ? 'inset(0% 0% 0% 0%)' : 'inset(50% 0% 50% 0%)' }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {others.map(
          (p) =>
            p.image && (
              <img
                key={p.id}
                src={`/projects/${p.image.file}-800.webp`}
                alt=""
                loading="lazy"
                className={hovered?.id === p.id ? 'block w-full' : 'hidden'}
              />
            )
        )}
      </m.div>
    </div>
  );
};

export const Projects = ({ onOpen }: OpenProps) => (
  <section id="projects" className="overflow-x-clip pb-20 pt-10 md:pb-28">
    <div className="wrap">
      <h2 className="section-title" data-words>
        <SplitText>Featured Projects</SplitText>
      </h2>
      <p className="lead mt-5 max-w-[40ch]" data-reveal>
        A selection of projects that showcase my skills and passion
      </p>
    </div>

    <Lead onOpen={onOpen} />

    <div className="mt-20 space-y-28 md:mt-32 md:space-y-40">
      {scenes.map((project, i) =>
        i === 0 ? (
          <WideScene key={project.id} project={project} onOpen={onOpen} />
        ) : (
          <SideScene key={project.id} project={project} flip={i % 2 === 0} onOpen={onOpen} />
        )
      )}
    </div>

    <div className="wrap mt-28 grid gap-x-8 gap-y-16 md:mt-44 md:grid-cols-12 md:gap-y-24">
      {gallery.map((project, i) => (
        <GalleryItem
          key={project.id}
          project={project}
          onOpen={onOpen}
          drift={[0, 6, 0, 6, 0][i]}
          className={
            [
              'md:col-span-7',
              'md:col-span-5 md:mt-40',
              'md:col-span-5',
              'md:col-span-7 md:mt-24',
              'md:col-span-8 md:col-start-3',
            ][i]
          }
        />
      ))}
    </div>

    <div className="wrap mt-28 md:mt-32">
      <h3 className="mb-8 text-3xl font-semibold tracking-tight md:text-4xl">Other Noteworthy Projects</h3>
      <Index onOpen={onOpen} />
    </div>
  </section>
);
