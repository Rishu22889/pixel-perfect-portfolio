import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

/**
 * A curved wall of panels. It is a native scroller underneath, so touch, trackpad and keyboard work as usual.
 * The 3D is applied from the scroll position, and a mouse can also drag it.
 */
export const Carousel3D = ({ label, children }: { label: string; children: ReactNode }) => {
  const scroller = useRef<HTMLUListElement>(null);
  const still = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const items = Children.toArray(children);
  const drag = useRef({ on: false, moved: 0, x: 0 });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const bend = () => {
      frame = 0;
      const middle = el.scrollLeft + el.clientWidth / 2;
      let nearest = 0;
      let best = Infinity;
      ([...el.children] as HTMLElement[]).forEach((item, i) => {
        const offset = (item.offsetLeft + item.offsetWidth / 2 - middle) / item.offsetWidth;
        if (Math.abs(offset) < best) {
          best = Math.abs(offset);
          nearest = i;
        }
        // The scroller snaps to the untouched outer box, so only the panel inside it is bent.
        const panel = item.firstElementChild as HTMLElement;
        const turn = Math.max(-1.4, Math.min(1.4, offset));
        panel.style.transform = still
          ? ''
          : `perspective(1500px) translateX(${turn * -9}%) translateZ(${Math.abs(turn) * -190}px) rotateY(${turn * -32}deg)`;
        panel.style.opacity = String(1 - Math.min(1, Math.abs(offset)) * 0.55);
      });
      setCurrent(nearest);
    };
    const queue = () => (frame ||= requestAnimationFrame(bend));
    bend();
    el.addEventListener('scroll', queue, { passive: true });
    const observer = new ResizeObserver(queue);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', queue);
      observer.disconnect();
    };
  }, [still]);

  const go = (index: number) => {
    const el = scroller.current;
    const item = el?.children[Math.max(0, Math.min(items.length - 1, index))] as HTMLElement | undefined;
    if (el && item)
      el.scrollTo({
        left: item.offsetLeft + item.offsetWidth / 2 - el.clientWidth / 2,
        behavior: still ? 'auto' : 'smooth',
      });
  };

  const release = () => {
    if (!drag.current.on) return;
    drag.current.on = false;
    const el = scroller.current!;
    el.style.scrollSnapType = '';
    if (drag.current.moved > 6) go(current);
  };

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={scroller}
        className="no-scrollbar relative flex cursor-grab snap-x snap-mandatory overflow-x-auto py-6 active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || e.button !== 0) return;
          drag.current = { on: true, moved: 0, x: e.clientX };
        }}
        onPointerMove={(e) => {
          if (!drag.current.on) return;
          if (!e.buttons) return release();
          const step = e.clientX - drag.current.x;
          drag.current.x = e.clientX;
          drag.current.moved += Math.abs(step);
          e.currentTarget.style.scrollSnapType = 'none';
          e.currentTarget.scrollLeft -= step * 1.4;
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          // Letting go after a drag must not open the panel under the mouse.
          if (drag.current.moved > 6) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = 0;
          }
        }}
      >
        {items.map((item, i) => (
          <li
            key={i}
            className="w-[82vw] shrink-0 snap-center px-2 first:ml-[9vw] last:mr-[9vw] md:w-[56vw] md:px-5 md:first:ml-[22vw] md:last:mr-[22vw] 2xl:w-[900px] 2xl:first:ml-[calc(50vw-450px)] 2xl:last:mr-[calc(50vw-450px)]"
          >
            <div>{item}</div>
          </li>
        ))}
      </ul>
      <div className="wrap mt-2 flex items-center justify-between">
        <p className="font-mono text-muted-foreground" aria-live="polite">
          <span className="sr-only">Project </span>
          {current + 1} / {items.length}
        </p>
        <div className="flex gap-2">
          <button onClick={() => go(current - 1)} disabled={current === 0} className="icon-btn border-input disabled:opacity-30" aria-label="Previous project">
            <ArrowLeft size={20} />
          </button>
          <button
            onClick={() => go(current + 1)}
            disabled={current === items.length - 1}
            className="icon-btn border-input disabled:opacity-30"
            aria-label="Next project"
          >
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
