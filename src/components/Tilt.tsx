import type { PointerEvent, ReactNode } from 'react';
import { useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';

const spring = { stiffness: 170, damping: 20, mass: 0.6 };

/** Turns a flat screenshot into a panel that leans toward the mouse and catches the light. */
export const Tilt = ({ children, className }: { children: ReactNode; className?: string }) => {
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const near = useSpring(useMotionValue(0), spring);
  const rotateX = useTransform(y, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-9, 9]);
  const glareX = useTransform(x, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(y, [-0.5, 0.5], ['0%', '100%']);
  const glare = useMotionTemplate`radial-gradient(38rem circle at ${glareX} ${glareY}, hsl(210 100% 85% / 0.2), transparent 60%)`;

  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left) / box.width - 0.5);
    y.set((e.clientY - box.top) / box.height - 0.5);
    near.set(1);
  };

  const rest = () => {
    x.set(0);
    y.set(0);
    near.set(0);
  };

  return (
    <div onPointerMove={lean} onPointerLeave={rest} className={className} style={{ perspective: 1400 }}>
      <m.div className="relative h-full" style={{ rotateX, rotateY }}>
        {children}
        <m.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glare, opacity: near }} />
      </m.div>
    </div>
  );
};
