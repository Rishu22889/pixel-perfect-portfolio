import { lazy, Suspense, useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import * as m from 'motion/react-m';
import { ErrorBoundary } from './ErrorBoundary';
import { useActiveSection } from '@/hooks/useActiveSection';
import { cn } from '@/lib/utils';

const CommandMenu = lazy(() => import('./CommandMenu'));

const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Lab' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

const sectionIds = navLinks.map((link) => link.id);

export const Navbar = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const activeSection = useActiveSection(sectionIds);
  const overHero = activeSection === 'home';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // The menu's code is fetched the first time it is opened.
  useEffect(() => {
    if (searching) setSearched(true);
  }, [searching]);

  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      setSearching((open) => !open);
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('light', !isDark);
  }, [isDark]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => desktop.matches && setIsOpen(false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  const searchButton = (
    <button onClick={() => setSearching(true)} className="icon-btn lg:w-auto lg:gap-2 lg:px-3" aria-label="Search" aria-keyshortcuts="Meta+K Control+K">
      <Search size={18} />
      <kbd className="hidden font-mono text-xs lg:inline">⌘K</kbd>
    </button>
  );

  const themeButton = (
    <button
      onClick={() => setIsDark(!isDark)}
      className="icon-btn"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,color] duration-300',
        overHero && 'screen !bg-transparent',
        isScrolled && !overHero ? 'border-border bg-background/90 backdrop-blur-md' : 'border-transparent'
      )}
    >
      <nav
        aria-label="Main"
        className={cn(
          'wrap flex items-center justify-between transition-[height] duration-300',
          isScrolled ? 'h-14' : 'h-20'
        )}
      >
        <a href="#home" className="text-xl font-bold tracking-tight" style={{ fontStretch: '118%' }}>
          Risu Raj
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.slice(1).map((link) => {
            const active = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'relative flex h-11 items-center px-3 text-[0.95rem] font-medium transition-colors duration-200 hover:text-foreground',
                  active ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {link.label}
                {active && (
                  <m.span
                    layoutId="nav-indicator"
                    className="absolute inset-x-3 bottom-1.5 h-0.5 bg-primary"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
          <span className="ml-2 flex">
            {searchButton}
            {themeButton}
          </span>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          {searchButton}
          {themeButton}
          <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
            <Dialog.Trigger className="icon-btn text-foreground" aria-label="Open menu">
              <Menu size={24} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content
                aria-describedby={undefined}
                className="sheet screen fixed inset-0 z-[70] flex flex-col overflow-y-auto px-5 pb-8 sm:px-8"
                style={{ '--from': '0 0 100% 0' } as React.CSSProperties}
                // The link already moved the page. Returning focus to the button would scroll it back.
                onCloseAutoFocus={(e) => e.preventDefault()}
              >
                <div className="flex h-20 shrink-0 items-center justify-between">
                  <Dialog.Title className="text-xl font-bold tracking-tight">Menu</Dialog.Title>
                  <Dialog.Close className="icon-btn text-foreground" aria-label="Close menu">
                    <X size={24} />
                  </Dialog.Close>
                </div>
                <ul className="my-auto">
                  {navLinks.map((link, i) => (
                    <li key={link.id} className="sheet-item" style={{ '--i': i } as React.CSSProperties}>
                      <a
                        href={`#${link.id}`}
                        onClick={() => setIsOpen(false)}
                        aria-current={activeSection === link.id ? 'true' : undefined}
                        className={cn(
                          'display block py-2 text-[min(11vw,8svh)]',
                          activeSection === link.id ? 'text-primary' : 'text-foreground'
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </nav>
      {searched && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <CommandMenu
              open={searching}
              onOpenChange={setSearching}
              sections={navLinks}
              onProject={onOpen}
              onTheme={() => setIsDark((dark) => !dark)}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </header>
  );
};
