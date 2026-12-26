import { useEffect, useRef, type RefObject } from 'react';

type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number, seconds: number) => void;

/** Sizes a canvas to its box and calls `draw` each frame, but only while it is on screen. */
export function useCanvas(ref: RefObject<HTMLCanvasElement>, draw: Draw) {
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let frame = 0;
    let previous = 0;
    const loop = (now: number) => {
      const seconds = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
      previous = now;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      latest.current(ctx, width, height, seconds);
      frame = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
