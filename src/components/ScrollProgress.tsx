import { useScroll } from 'motion/react';
import * as m from 'motion/react-m';

export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  return (
    <m.div
      aria-hidden="true"
      className="spectral fixed inset-x-0 top-0 z-[60] h-0.5 origin-left"
      style={{ scaleX: scrollYProgress }}
    />
  );
};
