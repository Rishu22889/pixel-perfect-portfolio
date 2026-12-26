import { SplitText } from './SplitText';

const highlights = [
  {
    title: 'Strong Fundamentals',
    description: 'Solid foundations in data structures, algorithms, and core programming concepts',
  },
  {
    title: 'Model Training at Scale',
    description: 'Fine-tuning LLMs, vision-language and speech models, from LoRA to full fine-tuning and RL, on multi-GPU clusters',
  },
  {
    title: 'Data to Deployment',
    description: 'Building datasets, training pipelines and rigorous evaluations, then serving models in containers',
  },
  {
    title: 'Competitions & Teamwork',
    description: 'Inter IIT Tech Meet 15.0, hackathons and competitive programming',
  },
];

const facts = [
  { value: '3rd', label: 'Year Student' },
  { value: '10+', label: 'Projects Completed' },
  { value: '1200+', label: 'Codeforces Rating' },
];

const practice = [
  'Fine-tuning LLMs, vision-language and speech models (LoRA, full fine-tuning, RL)',
  'Training on multi-GPU clusters with PyTorch DDP and Slurm',
  'Shipping models as APIs and streaming services with Docker',
  'Strong foundations in DSA and competitive programming',
];

export const About = () => (
  <section id="about" className="py-20 md:py-28">
    <div className="wrap">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-8">
          <h2 className="section-title" data-words>
            <SplitText>About Me</SplitText>
          </h2>
          <p
            className="mt-8 max-w-[34ch] text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-[1.2] tracking-tight md:mt-12"
            data-reveal
          >
            An ML engineer in training who builds models end to end, from data to deployment
          </p>
          <p className="lead mt-8 max-w-[62ch]" data-reveal>
            I’m a B.Tech student at IIT (ISM) Dhanbad who builds machine learning systems end to end: data pipelines,
            model training, evaluation and deployment. At Inter IIT Tech Meet 15.0 (High Prep, Sarvam AI) I worked on
            SarvaVaani, a real-time Hindi-to-English speech-to-speech translator, from a 200-hour Hindi dataset to a
            3.1B-parameter streaming model fine-tuned with SFT and GRPO reinforcement learning. I care about
            reproducibility, honest evaluation and measurable impact.
          </p>
        </div>

        <figure className="max-w-sm lg:col-span-4 lg:mt-24 lg:max-w-none">
          {/* The photo has a white studio background. Multiplying it into the tile colours the backdrop, not the person. */}
          <div className="overflow-hidden bg-[linear-gradient(160deg,hsl(224_100%_84%),hsl(189_80%_86%)_55%,hsl(254_90%_88%))]" data-clip>
            <img
              data-settle
              src="/profile.webp"
              alt="Risu Raj in a dark suit, arms folded, smiling"
              width={515}
              height={484}
              loading="lazy"
              className="w-full mix-blend-multiply"
            />
          </div>
          <figcaption className="mt-4 text-lg font-medium">Always learning. Always building.</figcaption>
        </figure>
      </div>

      <dl className="mt-16 grid grid-cols-3 border-y md:mt-24" data-reveal>
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col-reverse justify-end border-l px-3 py-6 first:border-l-0 first:pl-0 md:px-8 md:py-10">
            <dt className="mt-2 text-sm leading-tight text-muted-foreground md:text-lg">{fact.label}</dt>
            <dd className="display text-[clamp(1.7rem,7vw,5.5rem)]">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-16 grid gap-x-8 gap-y-14 md:mt-24 lg:grid-cols-12">
        <ul className="space-y-4 text-lg lg:col-span-4">
          {practice.map((item) => (
            <li key={item} className="flex gap-4" data-reveal>
              <span aria-hidden="true" className="mt-2 h-4 w-0.5 shrink-0 bg-primary" />
              {item}
            </li>
          ))}
        </ul>
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {highlights.map((item) => (
            <div key={item.title} data-reveal>
              <h3 className="text-2xl font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-3 max-w-[40ch] text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);
