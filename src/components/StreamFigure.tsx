import { useMemo, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { DURATION, hindi, meanWait, schedule, type Order } from '@/lib/speech';
import { cn } from '@/lib/utils';

const orders: { id: Order; label: string }[] = [
  { id: 'natural', label: 'Natural order' },
  { id: 'monotonic', label: 'Monotonic order' },
];

/**
 * Why streaming translation is hard: Hindi puts the verb last, English needs it second.
 * Time runs across on wide screens and down on phones. `time` is the playhead, in seconds.
 */
export const StreamFigure = ({ time }: { time: number }) => {
  const [order, setOrder] = useState<Order>('natural');
  const [focus, setFocus] = useState<number | null>(null);
  const down = useIsMobile();
  const english = useMemo(() => schedule(order), [order]);
  const pct = (seconds: number) => (seconds / DURATION) * 100;
  const place = (start: number, end: number): React.CSSProperties =>
    down
      ? { top: `${pct(start)}%`, height: `${pct(end - start)}%` }
      : { left: `${pct(start)}%`, width: `${pct(end - start)}%` };

  const chunk = (on: boolean, dim: boolean) =>
    cn(
      'absolute flex items-center whitespace-nowrap border-l-2 pl-2 font-semibold transition-[color,opacity,border-color] duration-300 max-md:w-full',
      'text-lg md:h-full md:text-[clamp(0.85rem,1.65vw,1.6rem)]',
      on ? 'border-accent text-foreground' : 'border-input text-muted-foreground/60',
      dim && 'opacity-25'
    );

  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div role="group" aria-label="English word order" className="flex rounded border border-input p-1">
          {orders.map(({ id, label }) => (
            <button
              key={id}
              aria-pressed={order === id}
              onClick={() => setOrder(id)}
              className={cn(
                'min-h-10 rounded-[2px] px-3 text-[0.95rem] font-semibold transition-colors sm:px-4',
                order === id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-muted-foreground" aria-live="polite">
          Each phrase waits{' '}
          <span className="font-mono text-foreground">{meanWait(order).toFixed(1)} s</span> on average
        </p>
      </div>

      <div className="relative mt-6 grid h-[30rem] grid-cols-[1fr_3.5rem_1fr] md:h-auto md:grid-cols-1 md:grid-rows-[4rem_7rem_4rem]">
        <div className="relative" lang="hi">
          {hindi.map((c, i) => (
            <span
              key={c.text}
              onPointerEnter={() => setFocus(i)}
              onPointerLeave={() => setFocus(null)}
              className={chunk(time >= c.start, focus !== null && focus !== i)}
              style={place(c.start, c.end)}
            >
              {c.text}
            </span>
          ))}
        </div>

        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="h-full w-full overflow-visible">
          {english.map((c) => {
            const a = pct((hindi[c.from].start + hindi[c.from].end) / 2);
            const b = pct(c.start);
            const spoken = time >= c.start;
            const path = down ? `M0 ${a} C50 ${a} 50 ${b} 100 ${b}` : `M${a} 0 C${a} 50 ${b} 50 ${b} 100`;
            return (
              <path
                key={c.text}
                d={path}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeWidth={focus === c.from ? 2.5 : 1.5}
                className={cn(
                  'transition-[stroke,opacity] duration-300',
                  spoken || focus === c.from ? 'stroke-primary' : 'stroke-input',
                  focus !== null && focus !== c.from && 'opacity-20'
                )}
              />
            );
          })}
        </svg>

        <div className="relative">
          {english.map((c) => (
            <span
              key={c.text}
              onPointerEnter={() => setFocus(c.from)}
              onPointerLeave={() => setFocus(null)}
              className={chunk(time >= c.start, focus !== null && focus !== c.from)}
              style={place(c.start, c.end)}
            >
              {c.text}
            </span>
          ))}
        </div>

        <span
          aria-hidden="true"
          className="absolute bg-accent max-md:inset-x-0 max-md:h-px md:inset-y-0 md:w-px"
          style={down ? { top: `${pct(time)}%` } : { left: `${pct(time)}%` }}
        />
      </div>

      <figcaption className="mt-5 max-w-[68ch] text-[0.95rem] text-muted-foreground">
        Hindi saves the verb for the end and English wants it second, so natural English has to wait. The sentence and
        its timing are an illustration, not model output.
      </figcaption>
    </figure>
  );
};
