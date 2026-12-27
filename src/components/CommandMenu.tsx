import { ArrowDown, ArrowRight, Box, Github, Linkedin, Mail, SunMoon } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { projects } from '@/data/projects';

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: { id: string; label: string }[];
  onProject: (id: string) => void;
  onTheme: () => void;
}

/** Plain substring search. The default fuzzy match lists projects that never mention the word. */
const match = (value: string, search: string, keywords: string[] = []) =>
  [value, ...keywords].join(' ').toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0;

const visit = (href: string) => window.open(href, '_blank', 'noopener,noreferrer');

const CommandMenu = ({ open, onOpenChange, sections, onProject, onTheme }: CommandMenuProps) => {
  const run = (action: () => void) => () => {
    onOpenChange(false);
    // Let the dialog release scroll and focus before the page moves.
    setTimeout(action, 60);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0">
        <DialogTitle className="sr-only">Search the portfolio</DialogTitle>
        <DialogDescription className="sr-only">Jump to a section, open a project or run an action.</DialogDescription>
        <Command filter={match} className="[&_[cmdk-group-heading]]:text-sm [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <CommandInput placeholder="Search sections, projects, skills…" className="text-base" />
          <CommandList className="max-h-[min(26rem,60svh)]">
            <CommandEmpty>Nothing matches. Try “speech”, “RAG” or “resume”.</CommandEmpty>
            <CommandGroup heading="Go to">
              {sections.map(({ id, label }) => (
                <CommandItem key={id} value={label} onSelect={run(() => (window.location.hash = id))} className="gap-3 text-base">
                  <ArrowRight aria-hidden="true" /> {label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Projects">
              {projects.map((p) => (
                <CommandItem key={p.id} value={p.name} keywords={[p.title, ...p.tech]} onSelect={run(() => onProject(p.id))} className="gap-3 text-base">
                  <Box aria-hidden="true" /> {p.name}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Actions">
              <CommandItem
                value="Download resume CV"
                onSelect={run(() => {
                  const link = document.createElement('a');
                  link.href = '/Risu_Raj_Resume.pdf';
                  link.download = '';
                  link.click();
                })}
                className="gap-3 text-base"
              >
                <ArrowDown aria-hidden="true" /> Download resume
              </CommandItem>
              <CommandItem value="Send an email contact" onSelect={run(() => (window.location.href = 'mailto:rk1258106@gmail.com'))} className="gap-3 text-base">
                <Mail aria-hidden="true" /> Send an email
              </CommandItem>
              <CommandItem value="Open GitHub" onSelect={run(() => visit('https://github.com/Rishu22889'))} className="gap-3 text-base">
                <Github aria-hidden="true" /> Open GitHub
              </CommandItem>
              <CommandItem value="Open LinkedIn" onSelect={run(() => visit('https://www.linkedin.com/in/risuraj/'))} className="gap-3 text-base">
                <Linkedin aria-hidden="true" /> Open LinkedIn
              </CommandItem>
              <CommandItem value="Switch theme light dark" onSelect={run(onTheme)} className="gap-3 text-base">
                <SunMoon aria-hidden="true" /> Switch theme
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default CommandMenu;
