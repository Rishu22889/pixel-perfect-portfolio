import { lazy, Suspense, useRef, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { useInView } from 'motion/react';
import * as m from 'motion/react-m';
import { ErrorBoundary } from './ErrorBoundary';
import { SplitText } from './SplitText';
import { cn } from '@/lib/utils';

const SpeechLab = lazy(() => import('./lab/SpeechLab'));
const NetworkLab = lazy(() => import('./lab/NetworkLab'));
const SystemsLab = lazy(() => import('./lab/SystemsLab'));

const experiments = [
  { id: 'speech', label: 'See speech', View: SpeechLab },
  { id: 'network', label: 'Train a network', View: NetworkLab },
  { id: 'systems', label: 'Explore a system', View: SystemsLab },
];

export const Lab = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: '600px 0px' });
  const [tab, setTab] = useState('speech');

  return (
    <section id="lab" className="py-20 md:py-28">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <h2 className="section-title lg:col-span-7" data-words>
            <SplitText>The Lab</SplitText>
          </h2>
          <p className="lead lg:col-span-5" data-reveal>
            Three small instruments from the kind of work above. Everything here is computed live in your browser.
          </p>
        </div>
      </div>

      <div ref={ref} className="mx-auto mt-12 max-w-[1480px] md:mt-16 md:px-8 lg:px-12">
        <Tabs.Root value={tab} onValueChange={setTab} className="screen border-y md:border">
          <Tabs.List aria-label="Lab instruments" className="flex overflow-x-auto border-b">
            {experiments.map(({ id, label }) => (
              <Tabs.Trigger
                key={id}
                value={id}
                className={cn(
                  'relative min-h-14 flex-1 whitespace-nowrap px-3 text-base font-semibold transition-colors -outline-offset-4 sm:px-6 md:min-h-16 md:text-xl',
                  tab === id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {label}
                {tab === id && <m.span layoutId="lab-tab" className="absolute inset-x-0 bottom-[-1px] h-0.5 bg-accent" />}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {experiments.map(({ id, View }) => (
            <Tabs.Content key={id} value={id} className="min-h-[46rem] p-5 sm:p-8 md:min-h-[42rem] lg:p-10" tabIndex={-1}>
              {near && (
                <ErrorBoundary fallback={<p className="text-muted-foreground">This instrument did not load. Refresh the page to try again.</p>}>
                  <Suspense fallback={<p className="text-muted-foreground">Warming up…</p>}>
                    <View onOpen={onOpen} />
                  </Suspense>
                </ErrorBoundary>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </section>
  );
};
