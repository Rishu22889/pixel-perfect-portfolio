import { ArrowUp, Heart } from 'lucide-react';

export const Footer = () => (
  <footer className="border-t">
    <div className="wrap flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
      <p className="text-muted-foreground">
        © 2024 Risu Raj. Made with <Heart size={15} className="inline fill-destructive text-destructive" aria-label="love" />{' '}
        and lots of coffee.
      </p>
      <a href="#home" className="link group">
        Back to top
        <ArrowUp size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-1" />
      </a>
    </div>
  </footer>
);
