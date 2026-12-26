import { useEffect, useState } from 'react';

/** The section crossing the middle of the viewport. Also written to <html data-section> for the backdrop. */
export const useActiveSection = (sectionIds: readonly string[]) => {
  const [activeSection, setActiveSection] = useState(sectionIds[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (entry) setActiveSection(entry.target.id);
      },
      // A one-pixel band, so sections taller than the screen still register.
      { rootMargin: '-50% 0px -50% 0px' }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionIds]);

  useEffect(() => {
    document.documentElement.dataset.section = activeSection;
  }, [activeSection]);

  return activeSection;
};
