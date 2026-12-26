import { useEffect, useRef, useState } from 'react';
import { useMotionValue, useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { MOTION_OK } from '@/lib/gsap';

const LIGHT = 520;

/**
 * Two layers that trail the real cursor, which stays visible:
 * a patch of lit grid behind the page, and a label over anything marked data-cursor.
 */
export const Cursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const light = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(-200), { stiffness: 500, damping: 40, mass: 0.5 });
  const y = useSpring(useMotionValue(-200), { stiffness: 500, damping: 40, mass: 0.5 });

  useEffect(() => {
    const query = window.matchMedia(`(hover: hover) and (pointer: fine) and ${MOTION_OK}`);
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const left = e.clientX - LIGHT / 2;
      const top = e.clientY - LIGHT / 2;
      // The window moves and its grid moves back, so the lines stay put and only the light travels.
      if (light.current) light.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      if (grid.current) grid.current.style.transform = `translate3d(${-left}px, ${-top}px, 0)`;
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-cursor]') : null;
      setLabel(target?.dataset.cursor ?? '');
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={light}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 -z-[1] overflow-hidden"
        style={{
          width: LIGHT,
          height: LIGHT,
          transform: 'translate3d(-999px, -999px, 0)',
          maskImage: 'radial-gradient(closest-side, #000, transparent)',
          WebkitMaskImage: 'radial-gradient(closest-side, #000, transparent)',
        }}
      >
        <div
          ref={grid}
          className="grid-lines h-screen w-screen"
          style={{ '--line': 'var(--grid-lit)' } as React.CSSProperties}
        />
      </div>

      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[80]"
        style={{ x, y }}
      >
        <m.span
          className="absolute left-4 top-4 whitespace-nowrap rounded bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground"
          initial={false}
          animate={{ opacity: label ? 1 : 0, scale: label ? 1 : 0.6 }}
          transition={{ duration: 0.18 }}
          style={{ originX: 0, originY: 0 }}
        >
          {label || 'Open'}
        </m.span>
      </m.div>
    </>
  );
};
