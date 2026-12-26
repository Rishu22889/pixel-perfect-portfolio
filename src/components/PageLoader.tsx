const levels = [5, 14, 9, 22, 12, 18, 7, 24, 15, 8, 19, 11, 6];

/** A CSS-only curtain. It never blocks input and lifts on its own. */
export const PageLoader = () => (
  <div className="loader screen" aria-hidden="true">
    <div className="flex items-center gap-1.5">
      {levels.map((level, i) => (
        <span key={i} style={{ '--i': i, '--h': level / 16 } as React.CSSProperties} />
      ))}
    </div>
  </div>
);
