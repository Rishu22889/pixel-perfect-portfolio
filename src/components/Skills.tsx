import { useCallback, useEffect, useRef, useState } from 'react';
import { SplitText } from './SplitText';
import { projects } from '@/data/projects';
import { cn } from '@/lib/utils';

/** `used` lists only projects whose own write-up names the skill. */
const skillCategories = [
  {
    title: 'Machine Learning & Deep Learning',
    skills: [
      { name: 'PyTorch', used: ['sarvavaani', 'vlm', 'object', 'amazon', 'brain', 'driver'] },
      { name: 'Hugging Face Transformers & PEFT', used: ['sarvavaani', 'vlm'] },
      { name: 'Scikit-learn, Pandas, NumPy', used: ['warranty', 'placement', 'spam', 'scratch', 'anomaly'] },
      { name: 'Distributed Training (DDP, FP16)', used: ['vlm'] },
      { name: 'Evaluation & Ablations (Bootstrap CIs)', used: ['sarvavaani', 'vlm'] },
    ],
  },
  {
    title: 'LLMs, Speech & Vision',
    skills: [
      { name: 'Vision-Language Models (Qwen2.5-VL)', used: ['vlm', 'receipt'] },
      { name: 'Speech Recognition & Speech Translation', used: ['sarvavaani'] },
      { name: 'LoRA & Full Fine-Tuning', used: ['sarvavaani', 'vlm', 'object'] },
      { name: 'RL Fine-Tuning (GRPO)', used: ['sarvavaani'] },
      { name: 'RAG & Vector Search (FAISS)', used: ['grid07', 'mospi'] },
      { name: 'LLM-as-Judge Evaluation', used: [] },
    ],
  },
  {
    title: 'Backend, Infra & Deployment',
    skills: [
      { name: 'FastAPI / Flask', used: ['receipt', 'warranty', 'grid07', 'mospi', 'driver', 'agenthire', 'placement'] },
      { name: 'Docker & Containers', used: ['sarvavaani', 'grid07', 'mospi'] },
      { name: 'Linux & Slurm GPU Clusters', used: ['sarvavaani'] },
      { name: 'WebSocket Streaming Servers', used: ['sarvavaani'] },
      {
        name: 'Git & GitHub',
        used: projects.filter((p) => p.links.some((l) => l.url.includes('github.com'))).map((p) => p.id),
      },
    ],
  },
];

const skills = skillCategories.flatMap((c) => c.skills);

type Focus = { kind: 'skill' | 'project'; id: string };

const isLinked = (focus: Focus, skill: string, project: string) =>
  focus.kind === 'skill' ? focus.id === skill : focus.id === project;

export const Skills = ({ onOpen }: { onOpen: (id: string) => void }) => {
  const [focus, setFocus] = useState<Focus>({ kind: 'skill', id: 'PyTorch' });
  const loom = useRef<HTMLDivElement>(null);
  const [threads, setThreads] = useState<{ skill: string; project: string; d: string }[]>([]);

  const measure = useCallback(() => {
    const root = loom.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const find = (key: string) => root.querySelector<HTMLElement>(`[data-knot="${CSS.escape(key)}"]`)?.getBoundingClientRect();
    const column = root.querySelector('[data-column]')!.getBoundingClientRect();
    setThreads(
      skills.flatMap(({ name, used }) =>
        used.flatMap((project) => {
          const a = find(name);
          const b = find(project);
          if (!a?.width || !b?.width) return [];
          const x0 = a.right - box.left + 12;
          // Run level to the edge of the column first, so no thread crosses another skill.
          const x1 = Math.max(x0, column.right - box.left);
          const x2 = b.left - box.left - 12;
          const y1 = a.top + a.height / 2 - box.top;
          const y2 = b.top + b.height / 2 - box.top;
          const bend = (x2 - x1) * 0.5;
          return [{ skill: name, project, d: `M${x0} ${y1} H${x1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}` }];
        })
      )
    );
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(measure);
    if (loom.current) observer.observe(loom.current);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [measure]);

  const skillOn = (name: string, used: string[]) =>
    focus.kind === 'skill' ? focus.id === name : used.includes(focus.id);
  const projectOn = (id: string) =>
    focus.kind === 'project' ? focus.id === id : !!skills.find((s) => s.name === focus.id)?.used.includes(id);

  return (
    <section id="skills" className="py-20 md:py-28">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <h2 className="section-title lg:col-span-8" data-words>
            <SplitText>Technical Skills</SplitText>
          </h2>
          <p className="lead lg:col-span-4" data-reveal>
            A practical toolkit for training, evaluating and deploying ML systems. Pick a skill to see where it was used.
          </p>
        </div>

        <div ref={loom} className="relative mt-14 md:mt-20 lg:grid lg:grid-cols-[auto_1fr_auto] lg:gap-x-10">
          <svg className="loom pointer-events-none absolute inset-0 hidden h-full w-full lg:block" aria-hidden="true">
            {[false, true].map((on) =>
              threads
                .filter((t) => isLinked(focus, t.skill, t.project) === on)
                .map((t) => <path key={`${t.skill}-${t.project}-${on}`} d={t.d} pathLength={1} data-on={on} />)
            )}
          </svg>

          <div data-column className="space-y-10">
            {skillCategories.map((category) => (
              <div key={category.title}>
                <h3 className="mb-2 text-lg font-medium text-muted-foreground">{category.title}</h3>
                <ul>
                  {category.skills.map(({ name, used }) => {
                    const selected = focus.kind === 'skill' && focus.id === name;
                    return (
                      <li key={name} className="max-lg:border-b">
                        <button
                          data-knot={name}
                          aria-pressed={selected}
                          onClick={() => setFocus({ kind: 'skill', id: name })}
                          onFocus={(e) => e.target.matches(':focus-visible') && setFocus({ kind: 'skill', id: name })}
                          onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus({ kind: 'skill', id: name })}
                          className={cn(
                            'min-h-11 py-1.5 text-left text-xl font-semibold tracking-tight transition-colors duration-200 max-lg:w-full max-lg:py-3 xl:text-2xl',
                            skillOn(name, used) ? 'text-foreground' : 'text-foreground/55'
                          )}
                        >
                          {name}
                        </button>
                        {/* Phones have no room for threads, so the projects open in place. */}
                        {selected && (
                          <ul className="flex flex-wrap gap-2 pb-5 lg:hidden">
                            {used.map((id) => (
                              <li key={id}>
                                <button
                                  onClick={() => onOpen(id)}
                                  className="min-h-11 rounded border border-input px-3.5 text-base font-medium"
                                >
                                  {projects.find((p) => p.id === id)!.name}
                                </button>
                              </li>
                            ))}
                            {!used.length && (
                              <li className="text-muted-foreground">Not tied to one of the projects on this page.</li>
                            )}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div aria-hidden="true" />

          <div className="hidden flex-col lg:flex">
            <h3 className="mb-2 text-lg font-medium text-muted-foreground">Projects</h3>
            <ul className="flex flex-1 flex-col justify-between">
              {projects.map((project) => (
                <li key={project.id}>
                  <button
                    data-knot={project.id}
                    onClick={() => onOpen(project.id)}
                    onFocus={(e) => e.target.matches(':focus-visible') && setFocus({ kind: 'project', id: project.id })}
                    onPointerEnter={() => setFocus({ kind: 'project', id: project.id })}
                    aria-label={`Open the ${project.name} case study`}
                    data-cursor="Open case study"
                    className={cn(
                      'min-h-9 text-left text-lg font-medium transition-colors duration-200',
                      projectOn(project.id) ? 'text-primary' : 'text-foreground/55'
                    )}
                  >
                    {project.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
