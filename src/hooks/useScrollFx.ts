import { useLayoutEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, MOTION_OK } from '@/lib/gsap';

/**
 * One place for the page's scroll language. Markup opts in with:
 *   data-words     words rise out of their masks (see SplitText)
 *   data-reveal    fades up, staggered with its neighbours
 *   data-clip      image unclips while the [data-settle] layer inside it settles
 *   data-parallax  drifts by the given percentage while on screen
 */
export const useScrollFx = (root: RefObject<HTMLElement>) => {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia(el);

    mm.add(MOTION_OK, () => {
      gsap.utils.toArray<HTMLElement>('[data-words]').forEach((heading) => {
        gsap.from(heading.querySelectorAll('.mask > span'), {
          yPercent: 115,
          duration: 1,
          ease: 'power4.out',
          stagger: 0.07,
          scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
        });
      });

      const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      gsap.set(reveals, { y: 28, opacity: 0 });
      ScrollTrigger.batch(reveals, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' }),
      });

      gsap.utils.toArray<HTMLElement>('[data-clip]').forEach((frame) => {
        const timeline = gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 82%', once: true } });
        timeline.fromTo(
          frame,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut' }
        );
        const picture = frame.querySelector('[data-settle]');
        if (picture) timeline.from(picture, { scale: 1.25, duration: 1.5, ease: 'power3.out' }, 0.1);
      });
    });

    mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((layer) => {
        const amount = Number(layer.dataset.parallax);
        gsap.fromTo(
          layer,
          { yPercent: amount },
          { yPercent: -amount, ease: 'none', scrollTrigger: { trigger: layer, scrub: true } }
        );
      });
    });

    // Lazy panels and accordions change the page height, which moves every trigger below them.
    let timer = 0;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(el);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      mm.revert();
    };
  }, [root]);
};
