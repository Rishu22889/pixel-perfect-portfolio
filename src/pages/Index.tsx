import { useCallback, useRef, useState } from 'react';
import { LazyMotion } from 'motion/react';
import { Navbar } from '@/components/Navbar';
import { ScrollProgress } from '@/components/ScrollProgress';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Projects } from '@/components/Projects';
import { CaseStudy } from '@/components/CaseStudy';
import { Lab } from '@/components/Lab';
import { Skills } from '@/components/Skills';
import { Experience } from '@/components/Experience';
import { Achievements } from '@/components/Achievements';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';
import { PageLoader } from '@/components/PageLoader';
import { Cursor } from '@/components/Cursor';
import { useScrollFx } from '@/hooks/useScrollFx';

// The animation engine arrives after first paint. Until then m.* elements render as plain HTML.
const loadFeatures = () => import('@/lib/motion-features').then((mod) => mod.default);

const Index = () => {
  const main = useRef<HTMLElement>(null);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const opener = useRef<Element | null>(null);
  const open = useCallback((id: string) => {
    opener.current = document.activeElement;
    setOpenProject(id);
  }, []);
  useScrollFx(main);

  return (
    <LazyMotion features={loadFeatures} strict>
      <a
        href="#about"
        className="fixed left-4 top-4 z-[90] -translate-y-24 rounded bg-primary px-4 py-3 font-semibold text-primary-foreground focus:translate-y-0"
      >
        Skip to content
      </a>
      <PageLoader />
      <div className="backdrop grid-lines" style={{ '--line': 'var(--grid-line)' } as React.CSSProperties} aria-hidden="true" />
      <div className="noise" aria-hidden="true" />
      <ScrollProgress />
      <Cursor />
      <Navbar onOpen={open} />
      <main ref={main}>
        <Hero onOpen={open} />
        <About />
        <Projects onOpen={open} />
        <Lab onOpen={open} />
        <Skills onOpen={open} />
        <Experience onOpen={open} />
        <Achievements />
        <Contact />
      </main>
      <Footer />
      <CaseStudy id={openProject} onChange={setOpenProject} opener={opener} />
    </LazyMotion>
  );
};

export default Index;
