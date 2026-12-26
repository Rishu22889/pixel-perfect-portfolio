import type { PointerEvent, ReactNode } from 'react';
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import * as m from 'motion/react-m';

const spring = { stiffness: 220, damping: 16, mass: 0.4 };

/** Leans its child toward a mouse. Touch and reduced motion leave it still. */
export const Magnetic = ({ children, className }: { children: ReactNode; className?: string }) => {
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left - box.width / 2) * 0.22);
    y.set((e.clientY - box.top - box.height / 2) * 0.3);
  };

  const rest = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div onPointerMove={lean} onPointerLeave={rest} className={className}>
      <m.div style={{ x, y }}>{children}</m.div>
    </div>
  );
};
