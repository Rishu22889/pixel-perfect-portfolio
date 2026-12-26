/** Text cut into masked words. Give the parent data-words to have them rise in on scroll. */
export const SplitText = ({ children }: { children: string }) => (
  <>
    {children.split(' ').map((word, i) => (
      <span key={i}>
        {i > 0 && ' '}
        <span className="mask">
          <span>{word}</span>
        </span>
      </span>
    ))}
  </>
);
