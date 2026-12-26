import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Pipeline } from '../Pipeline';
import { projects } from '@/data/projects';
import { cn } from '@/lib/utils';

const systems = projects.filter((p) => p.stages);

/** Every pipeline on the page, side by side for comparison. */
const SystemsLab = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const [id, setId] = useState(systems[0].id);
  const system = systems.find((p) => p.id === id)!;

  return (
    <div>
      <div role="group" aria-label="Choose a system" className="flex flex-wrap gap-2">
        {systems.map((p) => (
          <button
            key={p.id}
            aria-pressed={p.id === id}
            onClick={() => setId(p.id)}
            className={cn(
              'min-h-11 rounded border px-3.5 font-medium transition-colors',
              p.id === id
                ? 'border-foreground bg-foreground text-background'
                : 'border-input text-muted-foreground hover:border-foreground hover:text-foreground'
            )}
          >
            {p.name}
          </button>
        ))}
      </div>

      <h3 className="display mt-10 text-[clamp(1.9rem,4.4vw,4rem)] md:mt-14">{system.name}</h3>
      <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">{system.summary}</p>
      <div className="mt-10 md:mt-14">
        <Pipeline key={id} stages={system.stages!} />
      </div>
      <button onClick={() => onOpen(id)} className="link">
        Read the case study <ArrowRight size={17} aria-hidden="true" />
      </button>
    </div>
  );
};

export default SystemsLab;
