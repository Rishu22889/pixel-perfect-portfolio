import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react';
import { AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { ErrorBoundary } from './ErrorBoundary';
import { Magnetic } from './Magnetic';
import { projects } from '@/data/projects';
import { surfaces } from '@/lib/activations';
import { gsap, MOTION_OK } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const HeroScene = lazy(() => import('./HeroScene'));

const roles = [
  'an IITian building ML systems',
  'an Aspiring AI/ML Engineer',
  'a Data Science Enthusiast',
  'a Competitive Programmer',
];

const statement =
  'Building AI systems that work outside a notebook: vision-language models, LLM pipelines and applied ML, measured on held-out data.';

const socials = [
  { icon: Github, label: 'GitHub', href: 'https://github.com/Rishu22889' },
  { icon: Linkedin, label: 'LinkedIn', href: 'https://www.linkedin.com/in/risuraj/' },
  { icon: Mail, label: 'Email', href: 'mailto:rk1258106@gmail.com' },
];

/** One layer of the 3D stack each, top to bottom. */
const layers = projects.filter((p) => p.id in surfaces);

const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

const Roles = () => {
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % roles.length), 2800);
    return () => clearInterval(timer);
  }, [still]);

  return (
    <>
      <span className="sr-only">I'm {roles.join(', ')}.</span>
      <span aria-hidden="true" className="flex flex-wrap gap-x-[0.3em]">
        <span className="text-muted-foreground">I'm</span>
        <span className="relative inline-flex h-[1.4em] overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={index}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="whitespace-nowrap"
            >
              {roles[index]}
            </m.span>
          </AnimatePresence>
        </span>
      </span>
    </>
  );
};

export const Hero = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const section = useRef<HTMLElement>(null);
  const apart = useRef(0);
  const surface = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const hovered = useRef(-1);
  const [lifted, setLifted] = useState(-1);
  const hover = useCallback((index: number) => {
    hovered.current = index;
    setLifted(index);
  }, []);
  const still = !!useReducedMotion();
  const visible = useInView(section);
  const [showScene, setShowScene] = useState(false);

  // Text paints first. The 3D chunk is only requested once the browser has nothing better to do.
  useEffect(() => {
    const start = () => hasWebGL() && setShowScene(true);
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 400);
    return () => clearTimeout(id);
  }, []);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(section);
    mm.add(MOTION_OK, () => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: true },
        })
        .to(apart, { current: 1, duration: 0.55, ease: 'power1.inOut' }, 0)
        .to('.hero-first', { yPercent: -45, autoAlpha: 0, duration: 0.3 }, 0.05)
        .fromTo('.hero-statement', { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.32)
        .fromTo('.hero-word', { opacity: 0.14 }, { opacity: 1, duration: 0.08, stagger: 0.022 }, 0.38)
        .fromTo('.hero-labels', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.5)
        .to({}, { duration: 0.12 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={section}
      id="home"
      className="screen relative h-[280svh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div className="absolute inset-0 motion-reduce:h-svh">
          <div aria-hidden="true" className="hero-fallback absolute inset-0" />
          {showScene && (
            <ErrorBoundary>
              <Suspense fallback={null}>
                <m.div
                  ref={surface}
                  aria-hidden="true"
                  data-cursor={lifted >= 0 ? `Open ${layers[lifted].name}` : 'Drag to spin'}
                  className={cn('absolute inset-0', lifted >= 0 ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing')}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.2 }}
                >
                  <HeroScene
                    layers={layers}
                    open={apart}
                    hovered={hovered}
                    onHover={hover}
                    onSelect={onOpen}
                    labels={labels}
                    surface={surface}
                    active={visible}
                    still={still}
                  />
                </m.div>
              </Suspense>
            </ErrorBoundary>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        <div className="hero-first wrap pointer-events-none relative flex h-svh flex-col justify-end pb-8 pt-24 md:pb-12 short:pb-6 [&_a]:pointer-events-auto">
          <p className="hero-in text-lg text-muted-foreground md:text-xl">Hello, I'm</p>
          <h1 className="hero-name -ml-[0.04em] mt-1" aria-label="Risu Raj">
            {['Risu', 'Raj'].map((word, w) => (
              <span key={word} aria-hidden="true" className="mr-[0.2em] inline-block whitespace-nowrap last:mr-0">
                {[...word].map((letter, i) => (
                  <span key={i} className="mask" style={at(w * 4 + i)}>
                    <span>{letter}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <div className="mt-6 flex flex-col gap-6 md:mt-8 lg:flex-row lg:items-end lg:justify-between short:mt-3 short:gap-3">
            <p className="hero-in text-[clamp(1.2rem,5.4vw,1.75rem)] font-medium leading-snug" style={at(1)}>
              <Roles />
            </p>

            <div className="hero-in flex flex-wrap items-center gap-3" style={at(2)}>
              <Magnetic className="max-sm:w-full">
                <a href="#projects" className="btn-primary max-sm:w-full">
                  View Projects
                </a>
              </Magnetic>
              <Magnetic className="max-sm:flex-1">
                <a href="#contact" className="btn-outline bg-background/70 max-sm:w-full max-sm:px-3">
                  Contact Me
                </a>
              </Magnetic>
              <Magnetic className="max-sm:flex-1">
                <a href="/Risu_Raj_Resume.pdf" download className="btn-outline bg-background/70 max-sm:w-full max-sm:px-3">
                  <ArrowDown size={18} aria-hidden="true" />
                  <span>
                    <span className="max-sm:sr-only">Download </span>Resume
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="hero-in mt-6 flex items-center justify-between md:mt-8 short:hidden" style={at(3)}>
            <div className="-ml-3 flex">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                  className="icon-btn"
                  aria-label={label}
                >
                  <Icon size={20} />
                </a>
              ))}
            </div>
            <a href="#about" className="flex min-h-11 items-center gap-3 text-muted-foreground hover:text-foreground">
              Scroll
              <span className="relative h-10 w-px bg-border">
                <span className="scroll-cue absolute inset-0 bg-accent" />
              </span>
            </a>
          </div>
        </div>

        <div className="hero-statement wrap pointer-events-none absolute inset-0 flex items-end pb-[10svh] landscape:items-center landscape:pb-0 motion-reduce:static motion-reduce:py-20">
          <p className="display max-w-[17ch] text-[clamp(1.9rem,8.2vw,2.6rem)] !leading-[1.08] md:text-[2.2rem] md:landscape:text-[clamp(1.6rem,calc(5.6vw_-_1.9rem),3.9rem)] short:!text-2xl">
            {statement.split(' ').map((word, i) => (
              // The space sits outside the nowrap span, or the line could never break.
              <Fragment key={i}>
                <span className="hero-word md:whitespace-nowrap">{word}</span>{' '}
              </Fragment>
            ))}
          </p>
        </div>

        {/* Callouts for the exploded view. HeroScene moves them; phones tap the layers instead. */}
        <div className={cn('hidden', showScene && !still && 'lg:landscape:block')}>
          <ul className="hero-labels pointer-events-none invisible absolute inset-0">
            {layers.map((layer, i) => (
              <li key={layer.id} ref={(el) => (labels.current[i] = el)} className="absolute left-0 top-0">
                <button
                  onClick={() => onOpen(layer.id)}
                  onPointerEnter={() => hover(i)}
                  onPointerLeave={() => hover(-1)}
                  onFocus={() => hover(i)}
                  onBlur={() => hover(-1)}
                  data-cursor="Open case study"
                  className={cn(
                    'pointer-events-auto flex min-h-8 items-center gap-3 whitespace-nowrap text-[clamp(0.9rem,1.15vw,1.1rem)] font-medium transition-colors duration-200',
                    lifted === i ? 'text-accent' : 'text-foreground/75'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn('h-px bg-current transition-[width] duration-300', lifted === i ? 'w-12' : 'w-7 opacity-50')}
                  />
                  {layer.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
