import { useRef } from 'react';
import { useInView } from 'motion/react';
import type { Project } from '@/data/projects';

/** One mark per real thing: claims, frauds or slices of a model. */
export const DotFigure = ({ total, lit, caption }: NonNullable<Project['dots']>) => {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const dense = total > 100;

  return (
    <figure ref={ref}>
      <div className={dense ? 'flex flex-wrap gap-[3px]' : 'flex max-w-md flex-wrap gap-1.5'} aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`${dense ? 'h-2 w-2' : 'h-4 w-4'} rounded-[2px] transition-colors duration-500 ${
              seen && i < lit ? 'bg-accent' : 'bg-foreground/15'
            }`}
            style={{ transitionDelay: `${i * 18}ms` }}
          />
        ))}
      </div>
      <figcaption className="mt-4 max-w-[46ch] text-muted-foreground">{caption}</figcaption>
    </figure>
  );
};
