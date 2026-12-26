import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, Github, Linkedin, Mail } from 'lucide-react';
import { AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { ErrorBoundary } from './ErrorBoundary';
import { Magnetic } from './Magnetic';
import { gsap, MOTION_OK } from '@/lib/gsap';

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

export const Hero = () => {
  const section = useRef<HTMLElement>(null);
  const morph = useRef(0);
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
        .to(morph, { current: 1, duration: 0.6, ease: 'power1.inOut' }, 0)
        .to('.hero-first', { yPercent: -45, autoAlpha: 0, duration: 0.3 }, 0.05)
        .fromTo('.hero-statement', { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.32)
        .fromTo('.hero-word', { opacity: 0.14 }, { opacity: 1, duration: 0.08, stagger: 0.022 }, 0.38)
        .to({}, { duration: 0.08 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={section}
      id="home"
      className="screen relative h-[240svh] motion-reduce:h-auto"
    >
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div aria-hidden="true" className="absolute inset-0 motion-reduce:h-svh">
          <div className="hero-fallback absolute inset-0" />
          {showScene && (
            <ErrorBoundary>
              <Suspense fallback={null}>
                <m.div
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.2 }}
                >
                  <HeroScene morph={morph} active={visible} still={still} />
                </m.div>
              </Suspense>
            </ErrorBoundary>
          )}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/60 to-transparent" />
        </div>

        <div className="hero-first wrap relative flex h-svh flex-col justify-end pb-8 pt-24 md:pb-12">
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

          <div className="mt-6 flex flex-col gap-6 md:mt-8 lg:flex-row lg:items-end lg:justify-between">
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
                <a href="#contact" className="btn-outline max-sm:w-full max-sm:px-3">
                  Contact Me
                </a>
              </Magnetic>
              <Magnetic className="max-sm:flex-1">
                <a href="/Risu_Raj_Resume.pdf" download className="btn-outline max-sm:w-full max-sm:px-3">
                  <ArrowDown size={18} aria-hidden="true" />
                  <span>
                    <span className="max-sm:sr-only">Download </span>Resume
                  </span>
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="hero-in mt-6 flex items-center justify-between md:mt-8" style={at(3)}>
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

        <div className="hero-statement wrap pointer-events-none absolute inset-0 flex items-end pb-[12svh] md:items-center md:pb-0 motion-reduce:static motion-reduce:py-20">
          <p className="display max-w-[17ch] text-[clamp(1.9rem,8.2vw,2.6rem)] !leading-[1.08] md:text-[clamp(2.4rem,4.3vw,4.4rem)]">
            {statement.split(' ').map((word, i) => (
              // The space sits outside the nowrap span, or the line could never break.
              <Fragment key={i}>
                <span className="hero-word md:whitespace-nowrap">{word}</span>{' '}
              </Fragment>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
};
