import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { Stage } from '@/data/projects';
import { cn } from '@/lib/utils';

/** A system, one stage at a time. Runs left to right on wide screens and top to bottom on phones. */
export const Pipeline = ({ stages }: { stages: Stage[] }) => {
  const [active, setActive] = useState(0);

  return (
    <div>
      <ol className="flex flex-col md:flex-row">
        {stages.map((stage, i) => {
          const reached = i <= active;
          return (
            <li key={stage.name} className="relative flex-1">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1/2 left-[7px] top-[-50%] w-px bg-input md:bottom-auto md:left-[calc(-100%+16px)] md:right-full md:top-[7px] md:h-px md:w-auto"
                >
                  <span
                    className={cn(
                      'absolute inset-0 origin-top bg-accent transition-transform duration-500 md:origin-left',
                      reached ? 'scale-100' : 'scale-y-0 md:scale-x-0 md:scale-y-100'
                    )}
                  />
                </span>
              )}
              <button
                onClick={() => setActive(i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                onFocus={() => setActive(i)}
                aria-current={i === active ? 'step' : undefined}
                className="group flex min-h-12 w-full items-center gap-4 text-left md:flex-col md:items-start md:gap-4 md:pb-3"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'relative z-[1] h-[15px] w-[15px] shrink-0 rounded-[3px] border transition-all duration-300',
                    i === active ? 'rotate-45 border-accent bg-accent' : reached ? 'border-accent bg-background' : 'border-input bg-background'
                  )}
                />
                <span
                  className={cn(
                    'text-lg font-semibold tracking-tight transition-colors md:text-[clamp(1rem,1.4vw,1.35rem)]',
                    i === active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
                  )}
                >
                  {stage.name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 min-h-[9.5rem] border-t pt-5 md:mt-6 md:min-h-[7.5rem] md:pt-7" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="max-w-[52ch] text-xl font-medium leading-snug md:text-2xl"
          >
            {stages[active].detail}
          </m.p>
        </AnimatePresence>
      </div>
    </div>
  );
};
