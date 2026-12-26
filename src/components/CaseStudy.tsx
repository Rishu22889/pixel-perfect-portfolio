import { Fragment, useRef, type RefObject } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { DotFigure } from './DotFigure';
import { Pipeline } from './Pipeline';
import { ProjectImage } from './ProjectImage';
import { ProjectLinks } from './ProjectLinks';
import { projects, projectById } from '@/data/projects';

interface CaseStudyProps {
  id: string | null;
  onChange: (id: string | null) => void;
  /** Gets keyboard focus back when the sheet closes. */
  opener: RefObject<Element>;
}

const at = (i: number) => ({ '--i': i }) as React.CSSProperties;

export const CaseStudy = ({ id, onChange, opener }: CaseStudyProps) => {
  // Hold the last project so the sheet still has content while it closes.
  const last = useRef(projects[0]);
  if (id) last.current = projectById(id) ?? last.current;
  const project = last.current;
  const index = projects.indexOf(project);
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  return (
    <Dialog.Root open={!!id} onOpenChange={(open) => !open && onChange(null)}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
          }}
          className="sheet fixed inset-0 z-[70] flex flex-col bg-background text-foreground focus:outline-none"
        >
          <div className="wrap flex h-16 shrink-0 items-center justify-between border-b md:h-20">
            <div className="flex gap-1">
              <button onClick={() => onChange(previous.id)} className="icon-btn" aria-label={`Previous: ${previous.name}`}>
                <ArrowLeft size={20} />
              </button>
              <button onClick={() => onChange(next.id)} className="icon-btn" aria-label={`Next: ${next.name}`}>
                <ArrowRight size={20} />
              </button>
            </div>
            <Dialog.Close className="icon-btn w-auto gap-2 px-3 font-semibold">
              Close <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>

          {/* Keyed so each project starts at the top. */}
          <article key={project.id} className="flex-1 overflow-y-auto overscroll-contain" tabIndex={-1}>
            <div className="wrap py-10 md:py-16">
              <Dialog.Title className="sheet-item display max-w-[20ch] text-[clamp(2.1rem,5.6vw,5.2rem)]">
                {project.title.split(' ').map((word, i) => (
                  <Fragment key={i}>
                    <span className="md:whitespace-nowrap">{word}</span>{' '}
                  </Fragment>
                ))}
              </Dialog.Title>

              <div className="sheet-item mt-5 flex flex-wrap items-center gap-x-8" style={at(1)}>
                <ProjectLinks links={project.links} project={project.name} />
              </div>

              {project.image && (
                <div className="sheet-item mt-8 overflow-hidden border bg-card md:mt-12" style={at(2)}>
                  <ProjectImage image={project.image} sizes="(min-width: 1480px) 1400px, 100vw" className="h-auto w-full" />
                </div>
              )}

              {project.stats && (
                <dl className="mt-10 grid gap-8 border-y py-8 sm:grid-cols-3 md:mt-14 md:py-10">
                  {project.stats.map((stat) => (
                    <div key={stat.label} className="flex flex-col-reverse justify-end">
                      <dt className="mt-1 max-w-[30ch] text-muted-foreground">{stat.label}</dt>
                      <dd className="display text-[clamp(2.2rem,4.4vw,4rem)]">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <h3 className="text-2xl font-semibold tracking-tight">About This Project</h3>
                  <p className="mt-4 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">{project.description}</p>
                </div>
                <div className="lg:col-span-4 lg:col-start-9">
                  <h3 className="text-2xl font-semibold tracking-tight">Technologies Used</h3>
                  <ul className="mt-4">
                    {project.tech.map((tech) => (
                      <li key={tech} className="border-b py-2 text-lg first:border-t">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {project.stages && (
                <div className="mt-16 md:mt-24">
                  <h3 className="mb-8 text-2xl font-semibold tracking-tight">How it works</h3>
                  <Pipeline stages={project.stages} />
                </div>
              )}

              {(project.record || project.dots) && (
                <div className="mt-16 grid gap-12 md:mt-20 lg:grid-cols-12">
                  {project.record && (
                    <div className="lg:col-span-7">
                      <h3 className="text-2xl font-semibold tracking-tight">Highlights</h3>
                      <ul className="mt-4 space-y-3 text-lg text-muted-foreground">
                        {project.record.highlights.map((item) => (
                          <li key={item} className="flex gap-4">
                            <span aria-hidden="true" className="mt-2 h-4 w-0.5 shrink-0 bg-primary" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {project.dots && (
                    <div className={project.record ? 'lg:col-span-4 lg:col-start-9' : 'lg:col-span-7'}>
                      <DotFigure {...project.dots} />
                    </div>
                  )}
                </div>
              )}

              <button onClick={() => onChange(next.id)} className="group mt-20 block w-full border-t pt-8 text-left md:mt-28">
                <span className="text-muted-foreground">Next project</span>
                <span className="display stretchy mt-1 block text-[clamp(2rem,5vw,4.5rem)]">{next.name}</span>
              </button>
            </div>
          </article>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
