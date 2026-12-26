import { ArrowUpRight, Github } from 'lucide-react';
import type { ProjectLink } from '@/data/projects';

export const ProjectLinks = ({ links, project }: { links: ProjectLink[]; project: string }) => (
  <>
    {links.map((link) => {
      const Icon = link.kind === 'code' ? Github : ArrowUpRight;
      return (
        <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="link">
          <Icon size={17} aria-hidden="true" />
          {link.label}
          <span className="sr-only">, {project} (opens in a new tab)</span>
        </a>
      );
    })}
  </>
);
